export const prerender = false;

import type { APIRoute } from "astro";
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
  const result = validateQuote(body);
  if (!result.ok) {
    return new Response(
      JSON.stringify({ error: "Check the required fields.", errors: result.errors }),
      { status: 400, headers: { "Content-Type": "application/json" } },
    );
  }

  const stored = await saveQuote(result.value);
  return new Response(
    JSON.stringify({
      id: stored.id,
      reply: "Lin Wei, Export Manager, will reply within one working day.",
    }),
    { status: 200, headers: { "Content-Type": "application/json" } },
  );
};
