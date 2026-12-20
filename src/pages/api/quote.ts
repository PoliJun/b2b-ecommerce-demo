export const prerender = false;

import type { APIRoute } from "astro";
import { getSite } from "../../lib/content";
import { saveQuote, validateQuote } from "../../lib/quotes";

async function readBody(request: Request) {
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return (await request.json()) as Record<string, string>;
  }
  const form = await request.formData();
  return Object.fromEntries(form.entries()) as Record<string, string>;
}

export const POST: APIRoute = async ({ request }) => {
  const body = await readBody(request);
  const result = await validateQuote(body);
  if (!result.ok) {
    return new Response(
      JSON.stringify({ error: "Check the required fields.", errors: result.errors }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  const stored = await saveQuote(result.value);
  const { company } = await getSite();
  return new Response(
    JSON.stringify({
      id: stored.id,
      reply: `${company.contactName}, ${company.contactTitle}, will reply within ${company.replyWindow}.`,
    }),
    { status: 200, headers: { "Content-Type": "application/json" } },
  );
};
