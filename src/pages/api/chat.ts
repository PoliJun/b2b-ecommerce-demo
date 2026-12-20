export const prerender = false;

import type { APIRoute } from "astro";
import { answerAssistant } from "../../lib/assistant";

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = (await request.json()) as {
      messages?: { role: "user" | "assistant"; content: string }[];
    };
    const messages = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
    if (!messages.length) {
      return new Response(JSON.stringify({ error: "Send a message." }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }
    const result = await answerAssistant(messages);
    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Assistant failed";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
