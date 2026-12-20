export const prerender = false;

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { APIRoute } from "astro";

const allowed = new Set(["image/jpeg", "image/png", "image/webp"]);

export const POST: APIRoute = async ({ request }) => {
  const form = await request.formData();
  const file = form.get("file");
  const returnTo = String(form.get("returnTo") ?? "/cms/machines");
  if (!(file instanceof File) || !allowed.has(file.type)) {
    return new Response("Upload a JPEG, PNG, or WebP photo.", { status: 400 });
  }

  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const base = file.name
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "photo";
  const filename = `${base}-${Date.now()}.${ext}`;
  const dir = path.join(process.cwd(), "public", "images");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), Buffer.from(await file.arrayBuffer()));

  const safeReturn = returnTo.startsWith("/cms/") ? returnTo : "/cms/machines";
  return new Response(null, {
    status: 303,
    headers: { Location: `${safeReturn}?photo=${encodeURIComponent(`/images/${filename}`)}` },
  });
};
