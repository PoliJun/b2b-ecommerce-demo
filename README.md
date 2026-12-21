# Northyard Machinery catalog

B2B catalog and quote desk for Shandong Northyard Machinery Co., Ltd. This is not a cart. Machines are configured for the buyer, and the price is negotiated.

## Run

```bash
npm install
# paste the key into .env as XAI_API_KEY=...
# set a CMS password of at least 8 characters as CMS_PASSWORD=...
npm run dev
# production: npm run build && npm start
```

Open http://localhost:4321

Without `XAI_API_KEY`, the assistant still answers from the catalog and refuses to quote a price.

## What is on the site

- Home, four machine families, twelve model pages
- Specification tables, options, and printable spec sheets
- Structured quote form that stores requests in `data/quotes.json`
- Internal desk at `/desk`
- AI assistant bubble
- WebMCP tools when the browser exposes them
- Seller offer and UI samples at `/for-exporters`, `/for-exporters/ai-reply`, `/for-exporters/inbox`, and `/for-exporters/ads`
- Chinese marketing kit for owners and export managers at `/for-exporters/kit`: film, stills, and brochure
- CMS at `/cms` for company, home, pages, families, and machines. Content lives in `data/cms/`.
- SEO tags come from the `astro-seo` component in `src/components/SeoHead.astro`. `/robots.txt` and `/sitemap.xml` are generated on each request. Set `SITE_URL` in `.env` to the public domain before launch.

The marketing strategy for selling this site to trading companies is in `MARKETING.md`. The Chinese film, stills, and brochure live in `marketing/`.

## Quote record

Each submission stores date, company, model, destination, status, and owner.
