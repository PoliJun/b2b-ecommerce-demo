export const prerender = false;

import type { APIRoute } from "astro";
import { machinePublicRecord, searchMachines } from "../../data/catalog";
import { getCatalog } from "../../lib/content";
import { quoteRequirements } from "../../lib/quotes";

export const GET: APIRoute = async ({ url }) => {
  const catalog = await getCatalog();
  const model = url.searchParams.get("model");
  if (model) {
    const machine = catalog.machines.find(
      (item) =>
        item.model.toLowerCase() === model.toLowerCase() || item.slug === model.toLowerCase(),
    );
    if (!machine) {
      return new Response(JSON.stringify({ error: "Unknown model" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }
    return new Response(JSON.stringify(machinePublicRecord(machine)), {
      headers: { "Content-Type": "application/json" },
    });
  }

  if (url.searchParams.get("requirements") === "1") {
    return new Response(JSON.stringify(quoteRequirements), {
      headers: { "Content-Type": "application/json" },
    });
  }

  const results = searchMachines(catalog.machines, {
    family: url.searchParams.get("family") ?? undefined,
    weightClass: url.searchParams.get("weightClass") ?? undefined,
    job: url.searchParams.get("job") ?? undefined,
    q: url.searchParams.get("q") ?? undefined,
  }).map(machinePublicRecord);

  return new Response(JSON.stringify({ results }), {
    headers: { "Content-Type": "application/json" },
  });
};
