# Learn Astro with the Northyard catalog

This lesson uses the site in this repository. The site is a catalog and quote desk for an invented firm, Shandong Northyard Machinery. It is a small Astro 5 project: HTML pages, a few server routes, and two bits of browser JavaScript.

Read it with the files open. Each section names the file that shows the idea. After you finish a section, open that file and find the same lines.

Official docs, when you want the full reference:

- [Pages](https://docs.astro.build/en/basics/astro-pages/)
- [Astro components](https://docs.astro.build/en/basics/astro-components/)
- [On-demand rendering](https://docs.astro.build/en/guides/on-demand-rendering/)
- [Endpoints](https://docs.astro.build/en/guides/endpoints/)
- [Scripts and event handling](https://docs.astro.build/en/guides/client-side-scripts/)
- [@astrojs/node](https://docs.astro.build/en/guides/integrations-guide/node/)

## 1. What Astro is

Astro is a web framework that turns files into a website. Its default habit is to produce HTML ahead of time. A visitor then receives that HTML. JavaScript is added only where the page needs to react in the browser.

That habit fits this catalog. A model page is a specification, a photo, and a quote button. The specification does not change from one visitor to the next, so Astro can write the page once at build time. The quote form and the Ask bubble do need the browser, and the quote desk needs a server that can read a file. Astro lets those few routes stay live while the rest of the site stays static.

Three ideas run through the whole project:

1. **A file under `src/pages/` is a URL.** `src/pages/about.astro` becomes `/about`.
2. **An `.astro` file has two parts.** Code between the `---` fences runs on the server. The markup below the fences becomes HTML.
3. **Most of this site is prerendered.** Four routes opt out and run when a request arrives: `/desk`, `/api/quote`, `/api/chat`, and `/api/catalog`.

This project uses Astro 5.18 and the Node adapter. It does not use React, Vue, or any other UI framework. The interactive pieces are ordinary `<script>` tags.

## 2. Run the site

From the project root:

```bash
npm install
npm run dev
```

Open [http://localhost:4321](http://localhost:4321). The dev server rebuilds a page when you save a file.

The scripts in `package.json` are:

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Write the production site into `dist/` |
| `npm run preview` | Serve the build the way Astro’s preview server does |
| `npm start` | Run the built Node server from `dist/server/entry.mjs` |

`npm start` also loads `.env` and turns on Node’s environment proxy. That matters for the assistant’s outbound call to the model API. The catalog pages themselves do not need the API key.

While you learn, stay on `npm run dev`. Use a production build later, in section 12, when the difference between build time and request time becomes visible.

## 3. The map of the project

```text
astro.config.mjs          Astro settings: static output, Node adapter, port
package.json              Scripts and dependencies
src/
  pages/                  Every URL on the site
  layouts/Base.astro      The HTML shell shared by every page
  components/             Header, footer, machine card, quote form, assistant
  data/                   Catalog and company facts, as TypeScript modules
  lib/                    Quote storage and the assistant
  styles/global.css       Site-wide CSS
  env.d.ts                Astro’s TypeScript types
public/
  images/                 Photos, served at /images/...
  docs/                   Printable spec sheets, served at /docs/...
  js/webmcp.js            A browser script copied as-is
```

`src/` is compiled by Astro. `public/` is copied to the site root unchanged. A file at `public/images/ny-e35.jpg` is requested as `/images/ny-e35.jpg`.

`dist/`, `.astro/`, and `node_modules/` are generated. You do not edit them.

## 4. The `.astro` file

Open `src/pages/about.astro`. It is the smallest complete page.

```astro
---
import Base from "../layouts/Base.astro";
import { company } from "../data/company";
---
<Base title="About">
  <section class="wrap section">
    <h1>About the firm</h1>
    <p class="lede">{company.legalName} is a {company.role.toLowerCase()} in Linyi, Shandong.</p>
    ...
  </section>
</Base>
```

The fences are called the **component script**, or frontmatter. Everything there runs when Astro renders the page, on the server or at build time. The browser never receives that TypeScript. It receives the HTML that the template produced.

Below the fences, the file looks like HTML with two additions:

- `{company.legalName}` writes a value into the page.
- `<Base title="About">` uses another Astro component, the same way HTML uses a tag.

You can put any JavaScript or TypeScript in the component script: imports, `await`, `if`, loops that prepare data. The template then reads the variables you created.

A useful check: view the page source in the browser. You will see the legal name as text. You will not see the `import` lines.

### Try it

Change the heading in `about.astro` to `About Northyard`, save, and reload `/about`. Then view source and confirm the new heading is in the HTML.

## 5. File-based routing

Astro does not use a route table. The path of the file is the path of the URL.

| File | URL |
|---|---|
| `src/pages/index.astro` | `/` |
| `src/pages/about.astro` | `/about` |
| `src/pages/quote.astro` | `/quote` |
| `src/pages/how-a-quote-works.astro` | `/how-a-quote-works` |
| `src/pages/shipping.astro` | `/shipping` |
| `src/pages/after-sales.astro` | `/after-sales` |
| `src/pages/desk.astro` | `/desk` |
| `src/pages/machines/[family].astro` | `/machines/wheel-loaders` and the other families |
| `src/pages/machines/[family]/[model].astro` | `/machines/mini-excavators/ny-e35` |
| `src/pages/api/quote.ts` | `POST /api/quote` |
| `src/pages/api/chat.ts` | `POST /api/chat` |
| `src/pages/api/catalog.ts` | `GET /api/catalog` |

Square brackets mark a **dynamic segment**. One file serves many URLs. `[family].astro` answers every family slug. `[model].astro` answers every model inside a family.

The `.ts` files under `src/pages/api/` are **endpoints**. They return a `Response`, usually JSON, instead of an HTML page. Section 10 covers them.

Links in this site are ordinary paths: `href="/quote"`, `href="/machines/mini-excavators/ny-e35"`. Astro does not require a special link component for that.

### Try it

Add `src/pages/hello.astro` with a heading, visit `/hello`, then delete the file. The URL appears and disappears with the file. That is the routing rule.

## 6. Layouts, slots, and props

Every HTML page wraps its content in `src/layouts/Base.astro`. A layout is an Astro component whose job is the shared document: `<html>`, `<head>`, header, footer, and the assistant.

```astro
---
import "../styles/global.css";
import Header from "../components/Header.astro";
import Footer from "../components/Footer.astro";
import Assistant from "../components/Assistant.astro";
import { company } from "../data/company";

interface Props {
  title: string;
  description?: string;
}

const { title, description = "Catalog and quote desk for Northyard wheel loaders, backhoe loaders, mini excavators, and skid steers." } = Astro.props;
---
<!doctype html>
<html lang="en">
  <head>
    <title>{title} · {company.shortName}</title>
    <meta name="description" content={description} />
  </head>
  <body>
    <Header />
    <main>
      <slot />
    </main>
    <Footer />
    <Assistant />
    <script src="/js/webmcp.js" defer></script>
  </body>
</html>
```

Read this layout as four lessons.

**Props.** `interface Props` declares what a caller may pass. `about.astro` passes `title="About"`. Inside the layout, `Astro.props` is that object. `description` is optional, so the layout supplies a default.

**Slots.** `<slot />` is the hole where the calling page’s content is inserted. When `about.astro` writes `<Base title="About"> ... </Base>`, everything between those tags lands in the slot, inside `<main>`.

**One shell, many pages.** Header, footer, stylesheet, and assistant are written once. A page file only describes what is unique to that page.

**Two kinds of scripts.** The layout imports CSS from `src/`. Astro bundles that. The `webmcp.js` tag points at `public/js/webmcp.js`, so the browser loads that file unchanged. Section 11 returns to scripts.

`src/pages/index.astro` is the home page using the same layout:

```astro
<Base title="Catalog and quote desk">
  <section class="wrap hero">
    ...
  </section>
  ...
</Base>
```

The document title becomes `Catalog and quote desk · Northyard`, because the layout appends `company.shortName`.

### Try it

In `Base.astro`, change the `<title>` line so it ends with the legal name instead of the short name. Reload any page and read the browser tab. Then put it back.

## 7. Components and props

A component is a reusable piece of a page. It lives outside `src/pages/`, so it does not become a URL by itself.

`src/components/MachineCard.astro` draws one machine:

```astro
---
import type { Machine } from "../data/catalog";

interface Props {
  machine: Machine;
}

const { machine } = Astro.props;
---
<article class="card">
  <a href={`/machines/${machine.familySlug}/${machine.slug}`}>
    <img src={machine.photo} alt={machine.photoAlt} />
  </a>
  <div class="card-body">
    <p class="kicker">{machine.family} · {machine.weightClass}</p>
    <h3><a href={`/machines/${machine.familySlug}/${machine.slug}`}>{machine.model}</a></h3>
    <p>{machine.summary}</p>
    <p class="price-note">Price on request</p>
    <a class="btn" href={`/quote?model=${machine.model}`}>Request a quote</a>
  </div>
</article>
```

The home page and each family page pass a machine in:

```astro
{machines.map((machine) => <MachineCard machine={machine} />)}
```

That is the Astro component model in one line. The parent has data. The child declares the props it accepts. The child’s template turns one machine into HTML. Twelve cards on the home page are twelve calls of the same component.

`Header.astro` and `Footer.astro` take no props. They import `company` themselves and render the navigation and the contact block.

`QuoteForm.astro` takes an optional `selectedModel`. The quote page and the model page both use it, so the form markup exists in one file.

Props flow downward, from page to component. This project does not share client-side state between components. The quote form and the assistant each keep their own browser state inside their own script.

### Try it

On the home page, the family cards are written inline, and the model cards use `MachineCard`. Read both blocks in `src/pages/index.astro` and notice that the model card is the repeated shape that earned its own component.

## 8. Data lives in TypeScript modules

The catalog is not fetched from a database. It is `src/data/catalog.ts`: types, the list of families, the list of machines, and small lookup functions.

```ts
export function getMachine(familySlug: string, slug: string) {
  return machines.find(
    (machine) => machine.familySlug === familySlug && machine.slug === slug,
  );
}

export function machinesInFamily(familySlug: string) {
  return machines.filter((machine) => machine.familySlug === familySlug);
}
```

`src/data/company.ts` holds the firm’s name, port, contact, Incoterms, and reply window. Pages import those values and print them. Change the reply window in `company.ts`, and every page that prints `company.replyWindow` changes with it.

This is ordinary TypeScript. Astro runs it during render and leaves the result in the HTML. The browser does not download `catalog.ts`.

The same modules are imported by server endpoints. `src/pages/api/catalog.ts` searches the same `machines` array that the model pages use. One source of specifications feeds the HTML, the JSON API, and the assistant.

Photos are paths, not imports: `photo: "/images/ny-e35.jpg"`. The file sits in `public/images/`. Spec sheets sit in `public/docs/` and are linked as `/docs/ny-e35.html`.

### Try it

In `src/data/catalog.ts`, find the NY-E35 record and change the summary sentence. Reload `/machines/mini-excavators/ny-e35` and the home page card. Both read the same record. Put the sentence back when you are done.

## 9. Dynamic routes and `getStaticPaths`

A static site must know every URL before a visitor arrives. For `src/pages/machines/[family].astro`, Astro asks the page which family slugs exist.

```astro
---
import Base from "../../layouts/Base.astro";
import MachineCard from "../../components/MachineCard.astro";
import { families, getFamily, machinesInFamily } from "../../data/catalog";

export function getStaticPaths() {
  return families.map((family) => ({ params: { family: family.slug } }));
}

const family = getFamily(Astro.params.family ?? "");
if (!family) {
  throw new Error("Unknown family");
}
const models = machinesInFamily(family.slug);
---
```

`getStaticPaths` returns one object per page to generate. The `params` keys must match the bracket names in the filename. `[family].astro` needs `params.family`.

At render time, `Astro.params.family` is the slug from the URL. The page looks up the family and the models, then renders them.

The model page does the same with two parameters:

```astro
export function getStaticPaths() {
  return machines.map((machine) => ({
    params: { family: machine.familySlug, model: machine.slug },
  }));
}

const machine = getMachine(Astro.params.family ?? "", Astro.params.model ?? "");
```

Because the catalog has four families and twelve machines, the build writes four family pages and twelve model pages. A URL that was not in `getStaticPaths`, such as `/machines/mini-excavators/ny-e99`, is not a page.

`getStaticPaths` can also return `props`, so the page receives the machine directly and skips the second lookup. This project looks the machine up again from `Astro.params`. Both styles are valid. The lookup style keeps the page readable: params come from the URL, data comes from the catalog helpers.

`getStaticPaths` runs in its own scope. It can use imports. It cannot use variables declared later in the same file’s component script.

### Try it

Open `/machines/wheel-loaders`, then `/machines/wheel-loaders/ny-l50`. Compare the URL segments with the two filenames. Then request `/machines/wheel-loaders/ny-e35`. The family and the model do not match, so `getMachine` finds nothing. That pairing is rejected because `getStaticPaths` only emitted real family-and-model pairs.

## 10. Static pages, on-demand pages, and API routes

`astro.config.mjs` sets the rendering default:

```js
import { defineConfig } from "astro/config";
import node from "@astrojs/node";

export default defineConfig({
  output: "static",
  adapter: node({ mode: "standalone" }),
  server: {
    port: 4321,
    host: true,
  },
});
```

`output: "static"` means every page and endpoint is prerendered unless it opts out. Prerendered means Astro runs the file at build time and stores the result.

Some routes cannot be frozen at build time:

- `/desk` must read quote requests that arrive after the build.
- `/api/quote` must accept a POST and write a file.
- `/api/chat` must answer the current conversation.
- `/api/catalog` must answer search queries from the browser and from WebMCP tools.

Each of those files starts with:

```ts
export const prerender = false;
```

On a page, that line sits in the component script. On an endpoint, it sits at the top of the module. The adapter is required because an on-demand route needs a server. `mode: "standalone"` builds a Node server at `dist/server/entry.mjs` that serves both the static files and the live routes.

`server.host: true` lets the dev server listen on the local network, not only on localhost. Port 4321 is the port this project uses in development.

### The quote desk

`src/pages/desk.astro` is an on-demand page. It still uses the same layout and the same template syntax as About. The difference is when it runs.

```astro
---
export const prerender = false;
import Base from "../layouts/Base.astro";
import { readQuotes } from "../lib/quotes";

const quotes = await readQuotes();
---
```

Each visit calls `readQuotes()`, which reads `data/quotes.json`. A static page could not do that after the build, because the HTML would already have been written.

### API routes

An endpoint exports functions named after HTTP methods. `src/pages/api/chat.ts` exports `POST`:

```ts
export const prerender = false;

import type { APIRoute } from "astro";
import { answerAssistant } from "../../lib/assistant";

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json();
  ...
  const result = await answerAssistant(messages);
  return new Response(JSON.stringify(result), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
};
```

The handler receives a context object. `request` is the incoming HTTP request. The return value is a standard `Response`. Astro does not wrap that in HTML.

`src/pages/api/quote.ts` accepts either JSON or a normal form post, validates the fields in `src/lib/quotes.ts`, and stores the request. `src/pages/api/catalog.ts` exports `GET` and reads `url.searchParams` for `model`, `family`, `q`, and the other filters.

The assistant’s API key is read in `src/lib/assistant.ts` with `process.env.XAI_API_KEY`. That module is imported only by the chat endpoint, so the key stays on the server. The Ask bubble in the browser calls `/api/chat`. It never sees the key.

If the key is absent, the endpoint still answers, using the local catalog text in `localReply`. The route works either way. Only the source of the reply changes.

### Try it

With the dev server running, open `/api/catalog?model=NY-E35`. You should see JSON for that machine, including `"price": "Price on request"`. Then open `/desk`. Submit a quote from `/quote`, reload `/desk`, and confirm the new row. The desk changed because that page runs on each request.

## 11. Browser JavaScript

Astro components render to HTML. When a page needs a click, a fetch, or a toggle, you add a script.

This project uses two script styles.

### Processed scripts in `.astro` files

`QuoteForm.astro` and `Assistant.astro` contain a `<script>` with no `src`. Astro treats that script as a module. It can use TypeScript, and it can import packages:

```astro
<script>
  import { marked } from "marked";
  import DOMPurify from "dompurify";
  ...
</script>
```

Astro bundles those imports into a small browser file. The component script above the fences still stays on the server. The `<script>` below the markup is what runs in the browser. They do not share variables automatically. If the browser needs a server value, the usual bridge is a `data-` attribute on an element, which the script then reads.

The quote form’s script listens for submit, posts JSON to `/api/quote`, and writes the reference number into the page. The form also has `method="post"` and `action="/api/quote"`, so a browser without JavaScript can still post. The script improves the reply; the endpoint accepts both shapes.

The assistant script opens the panel, keeps the message history in an array, posts to `/api/chat`, and renders the reply. User text is written with `textContent`. Assistant text is parsed as Markdown and then sanitized before it is inserted as HTML.

### A plain script from `public/`

`Base.astro` loads `/js/webmcp.js` with a normal script tag. That file is not bundled. It registers browser tools when the browser exposes a tool manager, and those tools call `/api/catalog` and `/api/quote`. If the browser has no tool manager, the script returns immediately and the page behaves as usual.

### A static page and a query string

This is the detail worth slowing down for.

A model page links to `/quote?model=NY-E35`. The quote page reads that value on the server:

```astro
const selectedModel = Astro.url.searchParams.get("model") ?? "";
```

and passes it to the form. During `astro dev`, Astro renders pages on request, so the select can already show NY-E35 in the HTML.

After `npm run build`, `/quote` is a static file. The query string is not part of that file. The same HTML is served for `/quote` and for `/quote?model=NY-E35`. The form’s server-rendered `selected` attribute cannot see the model name.

`QuoteForm.astro` therefore also does this in the browser:

```js
const params = new URLSearchParams(window.location.search);
const model = params.get("model");
const select = document.getElementById("machine");
if (model && select) select.value = model;
```

The browser always has the real URL. The static HTML does not. When you choose static output, anything that depends on the current request — a query string, a cookie, a fresh database read — belongs in an on-demand route or in browser code.

### Try it

Run `npm run dev`, open a model page, and click **Request a quote**. The model should already be selected. Keep that behavior in mind for the build exercise in the next section.

## 12. CSS, assets, and the production build

`Base.astro` imports `src/styles/global.css`. Astro collects that CSS and links it from the pages that need it. Class names in the templates, such as `wrap`, `card`, and `assistant-panel`, match that stylesheet. There is no CSS framework in this project.

Files in `public/` keep their paths. The home page hero is:

```astro
<img src="/images/yard-hero.jpg" alt="Wheel loaders and excavators parked in the Northyard machinery yard" />
```

Now build the site:

```bash
npm run build
```

Look at `dist/`. You should find static HTML for the catalog pages, a `client` folder of browser assets, and `server/entry.mjs` for the Node adapter. The on-demand routes are not frozen into HTML files; the server renders them.

Start the built server:

```bash
npm start
```

Open `/quote?model=NY-E35` on the built server and confirm the model select still fills in. That check is the client script from section 11 doing the work the static HTML cannot do.

Then open `/desk` and `/api/catalog?family=mini-excavators`. Those URLs still run on the server.

Stop the production server when you are finished, and go back to `npm run dev` for day-to-day edits.

## 13. Follow one visit through the code

A buyer opens `/machines/mini-excavators/ny-e35`.

1. The URL matches `src/pages/machines/[family]/[model].astro`.
2. At build time, `getStaticPaths` already listed `family: "mini-excavators"` and `model: "ny-e35"`.
3. The page calls `getMachine`, then renders `Base`, the specification table, and `QuoteForm` with `selectedModel="NY-E35"`.
4. `Base` adds the header, footer, assistant markup, global CSS, and the WebMCP script.
5. The browser receives HTML. The assistant script and the quote-form script load because those components included them.

The buyer asks the bubble which mini excavator fits a 3 m trench.

1. The assistant script posts the message history to `/api/chat`.
2. `src/pages/api/chat.ts` runs on the server, because `prerender` is false.
3. `answerAssistant` either calls the model with the catalog brief, or falls back to the local catalog reply.
4. The script puts the reply in the bubble.

The buyer submits the quote form.

1. The form script posts JSON to `/api/quote`.
2. `validateQuote` checks the required fields.
3. `saveQuote` appends a record to `data/quotes.json` and returns an id such as `NY-Q-20261220-0001`.
4. `/desk` reads that file on the next visit and shows the row.

The HTML pages, the JSON endpoints, and the two browser scripts are the whole application. Astro’s job is to route the files, render the components, and keep the server-only code off the browser.

## 14. What this project leaves for later

You can build a complete site with what is here. Astro also has features this catalog does not use. Learn them when a project needs them:

- **UI framework islands.** A React, Vue, Svelte, or similar component can be dropped into an `.astro` page and hydrated in the browser. This site uses plain scripts instead.
- **Content collections.** Markdown or MDX entries with a schema, queried with `getCollection`. This catalog keeps its records in TypeScript modules.
- **View transitions, middleware, sessions, and image optimization.** Useful on larger sites. None of them are required to understand the pages in this repository.
- **`output: "server"`.** Every route renders on demand, and a page opts back into static HTML with `export const prerender = true`. This project does the reverse: static by default, live only where the request matters.

## 15. Exercises

Do these in order. Each one uses a file you have already read.

1. **A new static page.** Add `src/pages/warranty.astro` that uses `Base` and prints `company.contactName`. Link it from `Footer.astro`. Confirm `/warranty` works, then remove the page if you do not want to keep it.

2. **A prop.** Add an optional `compact` prop to `MachineCard.astro`. When it is true, hide the summary paragraph. Pass `compact` from the home page only. Check that family pages still show the summary.

3. **A thirteenth model.** Add one machine to `src/data/catalog.ts`, including a unique `slug` and an existing `familySlug`. Restart is unnecessary in dev: reload the family page. The new model should appear, and its URL should render, because `getStaticPaths` reads the `machines` array. Add a matching photo under `public/images/` or reuse an existing path while you experiment.

4. **An on-demand page.** Create `src/pages/clock.astro` with `export const prerender = false` and a paragraph that prints `new Date().toISOString()`. Reload twice. The time should change. Remove `prerender = false`, build, and notice that a static page would freeze the time from the build.

5. **A JSON endpoint.** Add `src/pages/api/company.ts` with `prerender = false` and a `GET` handler that returns `company` as JSON. Open `/api/company`. This is the same pattern as `/api/catalog`, with a smaller payload.

6. **Build versus dev.** With `npm run dev`, open `/quote?model=NY-L50` and view source. Then run `npm run build && npm start` and view source again. In the built HTML, look for whether `NY-L50` is already selected, and confirm the dropdown still shows NY-L50 after the page script runs.

## 16. A short glossary

| Term | Meaning in this project |
|---|---|
| Component script | The code between `---` fences. It runs at build time or on the server. |
| Template | The markup below the fences. `{value}` inserts data. |
| Props | Inputs a component receives through `Astro.props`. |
| Slot | The place a layout inserts the page that called it. |
| Page | A file in `src/pages/` that becomes a URL. |
| Endpoint | A `.ts` file in `src/pages/` that returns a `Response`. |
| `getStaticPaths` | The list of URLs a dynamic static page must generate. |
| Prerender | Render at build time and reuse the HTML. |
| On-demand rendering | Render when the request arrives. Enabled here with `prerender = false`. |
| Adapter | The integration that lets Astro run on-demand routes. This site uses Node standalone. |
| `public/` | Files served at the site root without compilation. |

When a page is only content, write an `.astro` file and let Astro prerender it. When the response depends on the current request, set `prerender = false` and keep the secret or the file write on the server. When the page must react to a click, add a script and talk to an endpoint. That is the Astro shape of this catalog.
