export const prerender = false;

import type { APIRoute } from "astro";
import { clearSessionCookie } from "../../../lib/cms-auth";

export const GET: APIRoute = async () => {
  return new Response(null, {
    status: 303,
    headers: {
      Location: "/cms/login",
      "Set-Cookie": clearSessionCookie(),
    },
  });
};
