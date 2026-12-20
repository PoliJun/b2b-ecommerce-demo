# B2B Machinery Export Site

Advice for a small Chinese firm that exports heavy machinery, where each machine is configured for the buyer and the price is negotiated. The site is a catalog and a quote desk. It is not a shop with a cart.

This note sits next to [The invoice and the machine](../small-machinery-trading-companies/the-invoice-and-the-machine.md). That essay is about a firm that answers fast and never helps the buyer decide. The website should do the opposite: put the specification, the configuration, and the person who can answer in front of the buyer before anyone talks price.

## What the site is for

A foreign buyer arrives with a job, a destination, and a reluctance. They want to know whether this machine will do the work, what is actually fitted, who answers when a part fails, and how to start a quote. A public sticker price cannot answer those questions, because the price depends on the configuration, the Incoterm, the destination, and the negotiation.

The site succeeds when a serious buyer can:

1. Find a machine family that matches the job.
2. Read a real specification, including what can be changed.
3. Send a structured request for quotation.
4. Reach a named person who can sit with the reluctance.

Traffic that never becomes a quote is a brochure. A quote form that asks only for a name and a message is the same empty reply the essay describes.

## Do not build a cart

Shopify, WooCommerce, and similar carts assume a fixed SKU and a checkout. Customized loaders and excavators do not have that. A cart with a fake price trains the buyer to distrust the later quote. A "from" price is acceptable only when the firm can say what that figure includes, and even then it should sit next to "request a quote," not next to "buy."

Spare parts with stable part numbers are a different product. Those can take a cart later. Machines should not.

## Pages that matter

Build these before a blog, a news ticker, or a factory video wall.

| Page | Job |
|---|---|
| Home | What the firm sells, which markets it ships to, and one path to a quote |
| Machine family | One type of machine, the jobs it is for, and the models in that family |
| Model | Photos of the actual unit, a specification table, options, documents, and a quote button |
| How a quote works | What the buyer should send, what comes back, and how long a reply takes |
| Shipping and documents | Incoterms the firm actually uses, inspection, and the papers a buyer should expect |
| After-sales | Who answers, which parts are stocked, and what is not promised |
| About | Legal name, address, and whether the firm is a factory, a trader, or both |
| Quote request | The structured form, reachable from every model page |

Product pages should be HTML text. A specification that exists only as a photograph of a PDF cannot be searched, copied, or read on a phone in a yard.

## The quote form

Ask for the facts a seller needs. Keep the first screen short, and let the rest be optional.

Required:

- Company and country
- Machine family or model, if known
- Quantity
- Destination port or city
- Work the machine must do
- Contact that a person actually reads

Useful, not required on the first screen:

- Preferred Incoterm
- Target delivery window
- Attachments, cab, engine, or other options
- Photos of the job site or of a machine they already run
- Whether they need inspection before shipment

After submit, show a reference number and say who will reply. Store the request where the next salesperson can see it if the first one leaves. That is the sales machine the essay says these firms lack.

## Price on the page

Do not invent a public price. Three honest options:

- No price. "Price on request," with the form beside it.
- A range, only if the firm can defend the low and high ends for a named configuration.
- A past deal, anonymized, with the configuration and the Incoterm written out. This is stronger than a fake list price, and it is still not a promise.

Never show a crossed-out "original" price. Never show a countdown. Those devices belong to consumer shops.

## Tech stack

For a small exporter, the first version should be a fast catalog with a form that lands in a mailbox and a simple record. A custom commerce platform is later work.

A practical stack:

- **Site:** Astro, or another static-first framework. Machine pages are documents. They should load quickly on a phone overseas, including on networks that are slow or filtered.
- **Content:** Markdown or a small headless CMS, so a salesperson can update a specification without a developer. If nobody will edit a CMS, Markdown in the repository is enough.
- **Quote intake:** the form posts to the firm's own backend or to a form service the firm controls. Email alone is not a record. Keep a table of requests: date, company, model, destination, status, owner.
- **Files:** specification PDFs, certificates, and inspection reports on the same domain, linked from the model page.
- **Hosting:** any host that serves static files over HTTPS, with a server region that overseas buyers can reach. Put the quote endpoint behind the same domain.
- **Mail and chat:** a company domain mailbox. WhatsApp or WeChat can be a second channel. They should not be the only record.
- **Analytics:** optional, and only after a consent banner if the tool sets non-essential cookies. Count quote submissions, not page views alone.

Skip, for the first version: a buyer login, a live price calculator, a multilingual CMS with five unfinished languages, and an AI chatbot that quotes a price.

English is the first language for most export buyers. Add a second language only when someone in the firm can keep it accurate. A stale translation of a specification is worse than English alone.

## UI and aesthetics

The buyer is often on a phone, in daylight, comparing three suppliers. The page should look like a yard and a specification sheet, not like a consumer brand.

- Large photographs of real machines, including the cab, the undercarriage, the engine bay, and the hour meter when the unit is used. Renders of a cleaner yard than the firm has will be recognized.
- A specification table with units. Operating weight, rated load, bucket capacity, engine, hydraulic pump: the numbers a buyer already searches for.
- One primary action on a model page: request a quote. Phone and chat are secondary.
- Type that stays readable at arm's length. Dark text on a light ground. Avoid thin grey text.
- No stock photos of handshakes, globes, or anonymous skylines.
- Certificates, inspection, and the legal company name in the footer of every page. Export buyers look for these before they write.

The aesthetic that fits this trade is plain and specific. Steel, dust, and a readable table. Decoration that hides the specification works against the sale.

## WebMCP

WebMCP is a draft browser API. A page registers named tools, with a description and a JSON schema, so an AI agent can call the site's own functions instead of guessing from the layout. The current draft exposes this on `document.modelContext`. Earlier demos used `navigator.modelContext`. The API is only available in a secure context, and support is still limited, so it is an extra layer on top of pages and forms that already work for a person.

For this site, register a few tools that match the real jobs:

| Tool | What it does | Hint |
|---|---|---|
| `search_machines` | Find models by family, weight class, or job | Read-only |
| `get_machine_spec` | Return the specification and the options for one model | Read-only |
| `get_quote_requirements` | Return the fields a quote request needs | Read-only |
| `submit_quote_request` | Send a structured quote request | Consequential: the agent should confirm with the user first |

Rules that follow from the draft:

- The tool must do the same thing as the visible form, with the same validation. A second, weaker path will be abused.
- Do not expose a tool that returns a negotiated price. The site does not have one.
- Mark `submit_quote_request` as consequential. Sending a buyer's company details is a real-world action.
- Keep tool descriptions short and factual. A description is text an agent will read; it is not a place for marketing.
- If the browser has no WebMCP, the page still works. Check for the API and register tools only when it exists.

WebMCP does not replace the quote form, the specification table, or the person who replies. It gives an agent a clean way to use those.

## Consent and cookies

A Web CMP is a cookie-consent platform. It belongs on the site once analytics, ads, or embedded chat set non-essential cookies. It is separate from WebMCP. The first catalog and quote form can ship without either, as long as the form itself does not depend on tracking.

## What to test first

The assumption most likely to change the design: buyers will fill a structured quote form if the model page already answered the specification. The small test is one model page, with real photos and a real table, and the form beside it. Send that URL to two buyers or to one salesperson who talks to buyers every week. If they still write "best price?" and ignore the table, the page is still a brochure. If they send the destination and the job, the form is doing its work.

## Sources

- WebMCP draft, W3C Web Machine Learning Community Group: [https://webmachinelearning.github.io/webmcp/](https://webmachinelearning.github.io/webmcp/)
- Google Search Central, ecommerce site structure: [https://developers.google.com/search/docs/specialty/ecommerce/help-google-understand-your-ecommerce-site-structure](https://developers.google.com/search/docs/specialty/ecommerce/help-google-understand-your-ecommerce-site-structure)
