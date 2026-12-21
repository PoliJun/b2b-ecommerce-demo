export const prerender = false;

import type { APIRoute } from "astro";
import { getCatalog } from "../lib/content";
import { absoluteUrl, siteOrigin } from "../lib/seo";

function urlEntry(loc: string, image?: string) {
  const imageXml = image
    ? `<image:image><image:loc>${image}</image:loc></image:image>`
    : "";
  return `<url><loc>${loc}</loc>${imageXml}</url>`;
}

export const GET: APIRoute = async ({ url }) => {
  const origin = siteOrigin(url);
  const catalog = await getCatalog();
  const pages = [
    urlEntry(absoluteUrl(origin, "/"), absoluteUrl(origin, "/images/yard-hero.jpg")),
    urlEntry(absoluteUrl(origin, "/about")),
    urlEntry(absoluteUrl(origin, "/shipping")),
    urlEntry(absoluteUrl(origin, "/after-sales")),
    urlEntry(absoluteUrl(origin, "/how-a-quote-works")),
    urlEntry(absoluteUrl(origin, "/quote")),
    urlEntry(absoluteUrl(origin, "/for-exporters")),
    urlEntry(absoluteUrl(origin, "/for-exporters/ai-reply")),
    urlEntry(absoluteUrl(origin, "/for-exporters/inbox")),
    urlEntry(absoluteUrl(origin, "/for-exporters/ads")),
    urlEntry(absoluteUrl(origin, "/for-exporters/kit"), absoluteUrl(origin, "/marketing/images/poster-night-inquiry.jpg")),
    ...catalog.families.map((family) => urlEntry(absoluteUrl(origin, `/machines/${family.slug}`))),
    ...catalog.machines.map((machine) =>
      urlEntry(
        absoluteUrl(origin, `/machines/${machine.familySlug}/${machine.slug}`),
        absoluteUrl(origin, machine.photo),
      ),
    ),
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pages.join("\n")}
</urlset>
`;

  return new Response(body, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
