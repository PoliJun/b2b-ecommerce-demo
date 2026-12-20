import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { getCatalog, getSite } from "./content";

export type QuoteRequest = {
  company: string;
  country: string;
  machine: string;
  quantity: string;
  destination: string;
  work: string;
  contact: string;
  incoterm?: string;
  deliveryWindow?: string;
  options?: string;
  inspection?: string;
  notes?: string;
};

export type StoredQuote = QuoteRequest & {
  id: string;
  receivedAt: string;
  status: "new";
  owner: string;
};

const requiredFields: (keyof QuoteRequest)[] = [
  "company",
  "country",
  "machine",
  "quantity",
  "destination",
  "work",
  "contact",
];

export const quoteRequirements = {
  required: [
    { name: "company", label: "Company" },
    { name: "country", label: "Country" },
    { name: "machine", label: "Machine family or model" },
    { name: "quantity", label: "Quantity" },
    { name: "destination", label: "Destination port or city" },
    { name: "work", label: "Work the machine must do" },
    { name: "contact", label: "Email or phone a person reads" },
  ],
  optional: [
    { name: "incoterm", label: "Preferred Incoterm" },
    { name: "deliveryWindow", label: "Target delivery window" },
    { name: "options", label: "Attachments, cab, engine, or other options" },
    { name: "inspection", label: "Inspection before shipment" },
    { name: "notes", label: "Other notes" },
  ],
  reply: "Lin Wei, Export Manager, replies within one working day.",
  price: "This site does not quote a price. The reply is a written offer for a named configuration.",
};

function quotesPath() {
  return path.join(process.cwd(), "data", "quotes.json");
}

export async function validateQuote(input: Partial<QuoteRequest>) {
  const catalog = await getCatalog();
  const machines = catalog.machines;
  const errors: Record<string, string> = {};
  const value: QuoteRequest = {
    company: String(input.company ?? "").trim(),
    country: String(input.country ?? "").trim(),
    machine: String(input.machine ?? "").trim(),
    quantity: String(input.quantity ?? "").trim(),
    destination: String(input.destination ?? "").trim(),
    work: String(input.work ?? "").trim(),
    contact: String(input.contact ?? "").trim(),
    incoterm: String(input.incoterm ?? "").trim(),
    deliveryWindow: String(input.deliveryWindow ?? "").trim(),
    options: String(input.options ?? "").trim(),
    inspection: String(input.inspection ?? "").trim(),
    notes: String(input.notes ?? "").trim(),
  };

  for (const field of requiredFields) {
    if (!value[field]) errors[field] = "Required";
  }

  const quantity = Number(value.quantity);
  if (value.quantity && (!Number.isFinite(quantity) || quantity < 1)) {
    errors.quantity = "Enter a quantity of 1 or more";
  }

  if (value.contact && !/[^\s@]+@[^\s@]+\.[^\s@]+/.test(value.contact) && value.contact.replace(/\D/g, "").length < 7) {
    errors.contact = "Enter an email or a phone number";
  }

  if (value.machine) {
    const known = machines.some(
      (machine) =>
        machine.model.toLowerCase() === value.machine.toLowerCase() ||
        machine.family.toLowerCase() === value.machine.toLowerCase() ||
        machine.slug === value.machine.toLowerCase(),
    );
    if (!known && value.machine.length < 3) {
      errors.machine = "Name a family or a model";
    }
  }

  return { ok: Object.keys(errors).length === 0, errors, value };
}

export async function readQuotes(): Promise<StoredQuote[]> {
  try {
    const raw = await readFile(quotesPath(), "utf8");
    return JSON.parse(raw) as StoredQuote[];
  } catch {
    return [];
  }
}

export async function saveQuote(input: QuoteRequest): Promise<StoredQuote> {
  await mkdir(path.dirname(quotesPath()), { recursive: true });
  const quotes = await readQuotes();
  const { company } = await getSite();
  const stamp = new Date();
  const id = `NY-Q-${stamp.toISOString().slice(0, 10).replaceAll("-", "")}-${String(quotes.length + 1).padStart(4, "0")}`;
  const stored: StoredQuote = {
    ...input,
    id,
    receivedAt: stamp.toISOString(),
    status: "new",
    owner: company.contactName,
  };
  quotes.push(stored);
  await writeFile(quotesPath(), JSON.stringify(quotes, null, 2));
  return stored;
}
