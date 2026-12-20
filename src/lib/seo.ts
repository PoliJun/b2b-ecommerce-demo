import type { Family, Machine } from "../data/catalog";
import type { Company } from "./content";

export function siteOrigin(url: URL) {
  const configured = (process.env.SITE_URL || import.meta.env.SITE_URL || "").trim();
  if (configured) return configured.replace(/\/$/, "");
  return url.origin;
}

export function absoluteUrl(origin: string, path: string) {
  if (/^https?:\/\//i.test(path)) return path;
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}

export function canonicalPath(url: URL) {
  const path = url.pathname.replace(/\/$/, "") || "/";
  return path;
}

export function organizationJsonLd(origin: string, company: Company) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: company.legalName,
    url: origin,
    email: company.email,
    telephone: company.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: company.address,
      addressCountry: "CN",
    },
    areaServed: company.markets,
  };
}

export function websiteJsonLd(origin: string, company: Company) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: `${company.shortName} catalog`,
    url: origin,
    publisher: {
      "@type": "Organization",
      name: company.legalName,
    },
  };
}

export function breadcrumbJsonLd(origin: string, items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(origin, item.path),
    })),
  };
}

export function familyJsonLd(origin: string, family: Family, machines: Machine[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: family.name,
    itemListElement: machines.map((machine, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(origin, `/machines/${machine.familySlug}/${machine.slug}`),
      name: machine.name,
    })),
  };
}

export function productJsonLd(origin: string, company: Company, machine: Machine) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: machine.name,
    sku: machine.model,
    description: machine.summary,
    image: absoluteUrl(origin, machine.photo),
    url: absoluteUrl(origin, `/machines/${machine.familySlug}/${machine.slug}`),
    category: machine.family,
    brand: {
      "@type": "Brand",
      name: company.shortName,
    },
    manufacturer: {
      "@type": "Organization",
      name: company.legalName,
    },
    additionalProperty: machine.specs.map((spec) => ({
      "@type": "PropertyValue",
      name: spec.label,
      value: spec.value,
    })),
  };
}

export function modelDescription(machine: Machine) {
  const keySpecs = machine.specs
    .slice(0, 3)
    .map((spec) => `${spec.label} ${spec.value}`)
    .join(", ");
  return `${machine.summary} ${keySpecs}. Price on request.`;
}
