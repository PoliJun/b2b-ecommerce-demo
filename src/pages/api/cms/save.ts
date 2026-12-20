export const prerender = false;

import type { APIRoute } from "astro";
import type { Family, Machine } from "../../../data/catalog";
import {
  documentLines,
  getCatalog,
  getSite,
  lines,
  saveCatalog,
  saveSite,
  slugify,
  specLines,
  type PageContent,
} from "../../../lib/content";

function field(form: FormData, name: string) {
  return String(form.get(name) ?? "").trim();
}

function pageFrom(form: FormData, key: string): PageContent {
  return {
    title: field(form, `${key}-title`),
    lede: field(form, `${key}-lede`),
    body: String(form.get(`${key}-body`) ?? "").trim(),
  };
}

function redirect(path: string) {
  return new Response(null, { status: 303, headers: { Location: path } });
}

export const POST: APIRoute = async ({ request }) => {
  const form = await request.formData();
  const action = field(form, "action");

  if (action === "company") {
    const site = await getSite();
    site.company = {
      legalName: field(form, "legalName"),
      shortName: field(form, "shortName"),
      role: field(form, "role"),
      address: field(form, "address"),
      port: field(form, "port"),
      email: field(form, "email"),
      phone: field(form, "phone"),
      contactName: field(form, "contactName"),
      contactTitle: field(form, "contactTitle"),
      replyWindow: field(form, "replyWindow"),
      markets: lines(String(form.get("markets") ?? "")),
      incoterms: lines(String(form.get("incoterms") ?? "")),
      certificates: lines(String(form.get("certificates") ?? "")),
    };
    await saveSite(site);
    return redirect("/cms/company?saved=1");
  }

  if (action === "home") {
    const site = await getSite();
    site.home = {
      kicker: field(form, "kicker"),
      headline: field(form, "headline"),
      lede: field(form, "lede"),
    };
    await saveSite(site);
    return redirect("/cms/home?saved=1");
  }

  if (action === "pages") {
    const site = await getSite();
    site.pages = {
      about: pageFrom(form, "about"),
      shipping: pageFrom(form, "shipping"),
      afterSales: pageFrom(form, "afterSales"),
      howQuoteWorks: pageFrom(form, "howQuoteWorks"),
    };
    await saveSite(site);
    return redirect("/cms/pages?saved=1");
  }

  if (action === "family") {
    const catalog = await getCatalog();
    const originalSlug = field(form, "originalSlug");
    const family: Family = {
      slug: slugify(field(form, "slug") || field(form, "name")),
      name: field(form, "name"),
      short: field(form, "short"),
      job: field(form, "job"),
      intro: field(form, "intro"),
    };
    const index = catalog.families.findIndex((item) => item.slug === originalSlug);
    if (index >= 0) {
      catalog.families[index] = family;
      catalog.machines = catalog.machines.map((machine) =>
        machine.familySlug === originalSlug
          ? { ...machine, familySlug: family.slug, family: family.name }
          : machine,
      );
    } else {
      catalog.families.push(family);
    }
    await saveCatalog(catalog);
    return redirect("/cms/families?saved=1");
  }

  if (action === "machine") {
    const catalog = await getCatalog();
    const originalSlug = field(form, "originalSlug");
    const familySlug = field(form, "familySlug");
    const family = catalog.families.find((item) => item.slug === familySlug);
    if (!family) return redirect("/cms/machines");
    if (!field(form, "model") || !field(form, "name") || !field(form, "summary") || !field(form, "photo")) {
      return redirect(originalSlug ? `/cms/machines/${originalSlug}` : "/cms/machines/new");
    }
    const machine: Machine = {
      slug: slugify(field(form, "slug") || field(form, "model")),
      model: field(form, "model"),
      family: family.name,
      familySlug: family.slug,
      name: field(form, "name"),
      summary: field(form, "summary"),
      jobs: lines(String(form.get("jobs") ?? "")),
      photo: field(form, "photo"),
      photoAlt: field(form, "photoAlt"),
      weightClass: field(form, "weightClass"),
      specs: specLines(String(form.get("specs") ?? "")),
      standardFit: lines(String(form.get("standardFit") ?? "")),
      options: lines(String(form.get("options") ?? "")),
      documents: documentLines(String(form.get("documents") ?? "")),
    };
    const index = catalog.machines.findIndex((item) => item.slug === originalSlug);
    if (index >= 0) catalog.machines[index] = machine;
    else catalog.machines.push(machine);
    await saveCatalog(catalog);
    return redirect(`/cms/machines/${machine.slug}?saved=1`);
  }

  if (action === "delete-machine") {
    const catalog = await getCatalog();
    const slug = field(form, "slug");
    catalog.machines = catalog.machines.filter((machine) => machine.slug !== slug);
    await saveCatalog(catalog);
    return redirect("/cms/machines");
  }

  return redirect("/cms");
};
