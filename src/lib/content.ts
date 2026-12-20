import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { seedFamilies, seedMachines, type Family, type Machine } from "../data/catalog";
import { company as seedCompany } from "../data/company";

export type Company = typeof seedCompany;

export type HomeContent = {
  kicker: string;
  headline: string;
  lede: string;
};

export type PageContent = {
  title: string;
  lede: string;
  body: string;
};

export type SiteContent = {
  company: Company;
  home: HomeContent;
  pages: {
    about: PageContent;
    shipping: PageContent;
    afterSales: PageContent;
    howQuoteWorks: PageContent;
  };
};

export type CatalogContent = {
  families: Family[];
  machines: Machine[];
};

const cmsDir = () => path.join(process.cwd(), "data", "cms");
const sitePath = () => path.join(cmsDir(), "site.json");
const catalogPath = () => path.join(cmsDir(), "catalog.json");

let writeChain = Promise.resolve();

function seedSite(): SiteContent {
  return {
    company: seedCompany,
    home: {
      kicker: `Export catalog · ${seedCompany.port}`,
      headline: "Wheel loaders, backhoe loaders, mini excavators, and skid steers",
      lede: `${seedCompany.legalName} builds and ships configured machines to ${seedCompany.markets.join(", ")}. Read the specification, name the options, then request a quote. There is no cart and no public price.`,
    },
    pages: {
      about: {
        title: "About the firm",
        lede: `${seedCompany.legalName} is a ${seedCompany.role.toLowerCase()} in Linyi, Shandong.`,
        body: "This website is a catalog and a quote desk. It does not take payment and it does not publish a negotiated price.",
      },
      shipping: {
        title: "Shipping and documents",
        lede: `Machines leave from ${seedCompany.port}. The Incoterm is written on the quote, not assumed.`,
        body: [
          "## Inspection",
          "You may appoint a third-party inspector before shipment. Say so on the quote request. We do not treat a yard photograph as an inspection report.",
          "",
          "## Papers a buyer should expect",
          "- Commercial invoice",
          "- Packing list",
          "- Bill of lading",
          "- Certificate of origin",
          "- Specification sheet for the shipped configuration",
          "- CE declaration of conformity when the destination requires it",
          "",
          "Destination rules differ. Name the country on the quote so the document list can be confirmed.",
        ].join("\n"),
      },
      afterSales: {
        title: "After-sales",
        lede: `${seedCompany.contactName} remains the named contact after shipment. Parts questions go to the same desk.`,
        body: [
          "## Who answers",
          `${seedCompany.contactName}, ${seedCompany.contactTitle}, ${seedCompany.email}, ${seedCompany.phone}. Reply window for a parts question is ${seedCompany.replyWindow}.`,
          "",
          "## What is stocked",
          "Filters, common seals, bucket teeth, and wear parts for the models on this catalog are held in Linyi. A part with a stable number can be quoted from that number. Send the model and the serial plate photograph.",
          "",
          "## What is not promised",
          "- A local dealer in every destination country",
          "- Same-week delivery of a part that is not in stock",
          "- Warranty cover for a machine that was modified after shipment without a written agreement",
        ].join("\n"),
      },
      howQuoteWorks: {
        title: "How a quote works",
        lede: "A quote is a written offer for a named machine, a named configuration, and a named Incoterm. It is not a list price.",
        body: [
          "## What to send",
          "- Company and country",
          "- Machine family or model, if known",
          "- Quantity",
          "- Destination port or city",
          "- Work the machine must do",
          "- A contact a person actually reads",
          "",
          "Useful extras: preferred Incoterm, delivery window, attachments, cab or engine options, photos of the job site, and whether you need inspection before shipment.",
          "",
          "## What comes back",
          `${seedCompany.contactName}, ${seedCompany.contactTitle}, replies within ${seedCompany.replyWindow}. The reply names the configuration, the Incoterm, the documents, and the price for that offer. If a specification on this site does not match the work, the reply says so.`,
          "",
          "## What this site will not do",
          "The catalog does not show a sticker price, a crossed-out price, or a countdown. The assistant on this site will not quote a price either.",
        ].join("\n"),
      },
    },
  };
}

function seedCatalog(): CatalogContent {
  return { families: seedFamilies, machines: seedMachines };
}

async function readJson<T>(file: string, seed: () => T, valid: (value: T) => boolean): Promise<T> {
  await mkdir(cmsDir(), { recursive: true });
  try {
    const value = JSON.parse(await readFile(file, "utf8")) as T;
    if (valid(value)) return value;
  } catch {
    // Seed below when the file is missing or unreadable.
  }
  const value = seed();
  await writeFile(file, JSON.stringify(value, null, 2));
  return value;
}

async function writeJson(file: string, value: unknown) {
  writeChain = writeChain.then(async () => {
    await mkdir(cmsDir(), { recursive: true });
    await writeFile(file, JSON.stringify(value, null, 2));
  });
  await writeChain;
}

export async function getSite() {
  return readJson(sitePath(), seedSite, (site) => Boolean(site?.company && site?.home && site?.pages));
}

export async function getCatalog() {
  return readJson(
    catalogPath(),
    seedCatalog,
    (catalog) => Array.isArray(catalog?.families) && Array.isArray(catalog?.machines) && catalog.machines.length > 0,
  );
}

export async function saveSite(site: SiteContent) {
  await writeJson(sitePath(), site);
}

export async function saveCatalog(catalog: CatalogContent) {
  await writeJson(catalogPath(), catalog);
}

export function lines(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export function specLines(value: string) {
  return lines(value).map((line) => {
    const [label, ...rest] = line.split("|");
    return { label: label.trim(), value: rest.join("|").trim() };
  }).filter((row) => row.label && row.value);
}

export function documentLines(value: string) {
  return lines(value).map((line) => {
    const [label, ...rest] = line.split("|");
    return { label: label.trim(), href: rest.join("|").trim() };
  }).filter((row) => row.label && row.href);
}

export function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
