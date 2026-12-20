export const prerender = false;

import type { APIRoute } from "astro";
import { passwordMatches, sessionCookie } from "../../../lib/cms-auth";

export const POST: APIRoute = async ({ request }) => {
  const form = await request.formData();
  const password = String(form.get("password") ?? "");
  if (!passwordMatches(password)) {
    return new Response(null, {
      status: 303,
      headers: { Location: "/cms/login?error=1" },
    });
  }
  return new Response(null, {
    status: 303,
    headers: {
      Location: "/cms",
      "Set-Cookie": sessionCookie(password),
    },
  });
};
