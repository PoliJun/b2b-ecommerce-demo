import OpenAI from "openai";
import { machinePublicRecord, type Machine } from "../data/catalog";
import { getCatalog, getSite, type Company } from "./content";
import { quoteRequirements } from "./quotes";

type ChatMessage = { role: "user" | "assistant"; content: string };

function catalogBrief(machines: Machine[]) {
  return machines.map((machine) => ({
    model: machine.model,
    family: machine.family,
    weightClass: machine.weightClass,
    summary: machine.summary,
    jobs: machine.jobs,
    specs: machine.specs,
    options: machine.options,
    url: `/machines/${machine.familySlug}/${machine.slug}`,
  }));
}

function localReply(question: string, machines: Machine[], company: Company) {
  const q = question.toLowerCase();
  if (/(price|cost|how much|quote me|usd|dollar)/i.test(question)) {
    return `This catalog does not publish a price. Configuration, Incoterm, and destination change the offer. Send the quote form at /quote, or write to ${company.contactName} at ${company.email}. ${company.contactName} replies within ${company.replyWindow}.`;
  }
  if (/(quote|rfq|form|incoterm)/i.test(question)) {
    const required = quoteRequirements.required.map((field) => field.label).join(", ");
    return `A quote request needs: ${required}. Optional fields include Incoterm, delivery window, options, and inspection. ${quoteRequirements.reply}`;
  }

  const tokens = q
    .split(/[^a-z0-9.+-]+/)
    .filter((token) => token.length >= 3 && !["the", "and", "for", "with", "fits", "which", "what"].includes(token));
  const hits = machines.filter((machine) => {
    const haystack = [
      machine.model,
      machine.name,
      machine.summary,
      machine.family,
      machine.familySlug.replaceAll("-", " "),
      machine.weightClass,
      ...machine.jobs,
      ...machine.specs.map((spec) => `${spec.label} ${spec.value}`),
    ]
      .join(" ")
      .toLowerCase();
    return tokens.some((token) => haystack.includes(token));
  });
  const familyHits = machines.filter(
    (machine) =>
      q.includes(machine.family.toLowerCase()) ||
      q.includes(machine.family.toLowerCase().replace(/s$/, "")) ||
      q.includes(machine.familySlug.replaceAll("-", " ")) ||
      q.includes(machine.familySlug.replaceAll("-", " ").replace(/s$/, "")) ||
      q.includes(machine.model.toLowerCase()),
  );
  const models = (familyHits.length ? familyHits : hits).slice(0, 4);
  if (models.length) {
    return models
      .map((machine) => {
        const keySpecs = machine.specs
          .slice(0, 4)
          .map((spec) => `${spec.label}: ${spec.value}`)
          .join("; ");
        return `${machine.model} (${machine.family}, ${machine.weightClass}). ${machine.summary} ${keySpecs}. Page: /machines/${machine.familySlug}/${machine.slug}. Price on request.`;
      })
      .join("\n\n");
  }

  return `I can match a job to a catalog family and read a model specification. I cannot quote a price. Name the work, the destination, and a model if you have one. ${company.contactName} handles the written offer.`;
}

function responseText(response: {
  output_text?: string;
  output?: Array<{ type?: string; content?: Array<{ text?: string }> }>;
}) {
  if (response.output_text?.trim()) return response.output_text.trim();
  const parts: string[] = [];
  for (const item of response.output ?? []) {
    if (item.type !== "message") continue;
    for (const content of item.content ?? []) {
      if (content.text) parts.push(content.text);
    }
  }
  return parts.join("\n").trim();
}

export async function answerAssistant(messages: ChatMessage[]) {
  const last = messages.filter((message) => message.role === "user").at(-1)?.content ?? "";
  const apiKey = process.env.XAI_API_KEY;
  const site = await getSite();
  const catalog = await getCatalog();
  const company = site.company;
  const machines = catalog.machines;

  if (!apiKey) {
    return {
      reply: localReply(last, machines, company),
      source: "catalog",
    };
  }

  const client = new OpenAI({
    apiKey,
    baseURL: "https://api.x.ai/v1",
    timeout: 360000,
  });

  const response = await client.responses.create({
    model: "grok-4.7",
    reasoning: { effort: "low" },
    store: false,
    input: [
      {
        role: "system",
        content: [
          `You are the yard desk assistant for ${company.legalName}.`,
          "Help buyers match a machine to a job, read specifications, and prepare a quote request.",
          "Never quote, estimate, or invent a price. Say price on request.",
          "Never claim a configuration is fitted unless it is listed as standard fit.",
          `Point buyers to the model page and the quote form. The named person is ${company.contactName}, ${company.contactTitle}.`,
          "Keep answers short and specific. Use the catalog JSON only.",
          JSON.stringify({ company, catalog: catalogBrief(machines), quoteRequirements }),
        ].join("\n"),
      },
      ...messages.map((message) => ({
        role: message.role,
        content: message.content,
      })),
    ],
  });

  return {
    reply: responseText(response) || localReply(last, machines, company),
    source: "spacexsi",
  };
}

export async function specForModel(modelOrSlug: string) {
  const needle = modelOrSlug.trim().toLowerCase();
  const { machines } = await getCatalog();
  const machine = machines.find(
    (item) => item.model.toLowerCase() === needle || item.slug === needle,
  );
  return machine ? machinePublicRecord(machine) : null;
}
