export const prerender = false;

import type { APIRoute } from "astro";
import { absoluteUrl, siteOrigin } from "../lib/seo";

export const GET: APIRoute = async ({ url }) => {
  const origin = siteOrigin(url);
  const body = `User-agent: *
Allow: /
Disallow: /cms
Disallow: /desk
Disallow: /api/
Disallow: /docs/

Sitemap: ${absoluteUrl(origin, "/sitemap.xml")}
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
