# Afghanistan Ministry of Foreign Affairs · Homepage redesign

**[Open the live demo on Vercel](https://mfa-homepage-demo.vercel.app/)** · [دری](https://mfa-homepage-demo.vercel.app/fa/) · [پښتو](https://mfa-homepage-demo.vercel.app/ps/) · [العربية](https://mfa-homepage-demo.vercel.app/ar/)

An independent design and engineering project by [Matee Saafi](https://github.com/MateeSaafi). The homepage helps people find visa requirements, passport information and the right Afghan mission abroad, even on slower connections.

[![Illustration of Storai Palace at dusk in Kabul, Afghanistan · Unofficial redesign](public/media/storai-dusk-en.jpg)](https://mfa-homepage-demo.vercel.app/)

> This is an unofficial prototype. The ministry has no affiliation with this project. Content comes from a December 2026 snapshot. For current information, visit the [official ministry website](https://mfa.gov.af/en/). Applications and document verification take place on the [official e-consulate](https://econsulate.mfa.gov.af/).

## Try the demo

- Search for **visa requirements** or **Afghan embassy in Pakistan**. Queries stay in the browser.
- Choose one of **26 countries** under **Embassies & consulates**. The link opens the ministry’s country page.
- Switch between English, Dari, Pashto and Arabic. Each language has its own URL, reading direction, translated labels and dates.
- Open **News & media** and select **View photos of Storai Palace**. The gallery loads only when opened.

## How it works

Next.js 16 generates four static pages with the App Router. Visitors receive the ministry links and news in the HTML without waiting for a WordPress request. React 19 adds local search, country selection, keyboard navigation and the gallery. TypeScript checks the data model. Tailwind CSS 4 utilities and custom CSS handle the interface.

The page uses a lightweight SVG skyline, self-hosted fonts and lazy-loaded AVIF news photos with WebP alternatives. The direct service links work without JavaScript. The demo has no application forms, account system or analytics integration.

## Run locally

Use Node.js 22 and npm. No API keys or environment variables are required.

```sh
git clone https://github.com/MateeSaafi/mfa-homepage-demo.git
cd mfa-homepage-demo
npm ci
npm run dev
```

Open [localhost on port 3000](http://localhost:3000/).

## Build and test

```sh
npm run build
npm test
node scripts/serve.mjs
```

The last command serves the [production export](http://127.0.0.1:8764/) with its content security policy. Run the build before the tests because they inspect generated HTML.

GitHub Actions runs the production build, TypeScript checks and export tests on pushes to `main` and on pull requests. The checks cover language and direction, required service links, all 26 mission destinations per language, the search form, local assets, internal anchors, demo labels and inline script hashes. They run offline after package installation and do not test the availability of government websites.

## Project guide

| Path | Purpose |
| --- | --- |
| `app/[[...language]]/` | Static routes, metadata and language-specific document settings |
| `components/` | Server-rendered content and interactive search, directory and navigation |
| `lib/site.ts` | Service URLs, country aliases, search entries and date formatting |
| `content/` | Localized interface text, source links and public news snapshot |
| `public/` | Fonts, artwork, optimized photos and license notices |
| `scripts/` | Static export checks, response headers and preview server |

To refresh the snapshot, update each locale’s source links together with the translated headlines, dates and corresponding media. Country codes connect the translations of a mission. See [product scope](PRODUCT.md) and [design decisions](DESIGN.md) for the reasoning behind the layout.

## Design references

The service search follows the example of [NetherlandsWorldwide](https://www.netherlandsworldwide.nl/) and the [U.S. Web Design System](https://designsystem.digital.gov/components/search/). The destination selector draws on [Australia’s Department of Foreign Affairs and Trade](https://www.dfat.gov.au/).

## Deployment

The live project publishes only `out/` to Vercel. The build writes `out/vercel.json` with cache rules, indexing restrictions and a content security policy based on that build’s inline script hashes. To publish a fork, run the build and tests, then use `npx vercel deploy --cwd out` and link the output directory to your own Vercel project. Update `metadataBase` in the layout for your domain.

## Sources and credits

- [Ministry of Foreign Affairs](https://mfa.gov.af/en/), [foreign missions](https://mfa.gov.af/en/page/27115/) and [e-consulate](https://econsulate.mfa.gov.af/) for public information, the emblem and official links.
- [Storai Palace](https://mfa.gov.af/en/page/32680/) for the gallery photographs and architectural reference. Article photos are attributed through the source URLs in [news.json](content/news.json). Rights remain with their respective owners.
- Each language has its own 1200 × 630 JPEG for WhatsApp and social previews. The dusk illustration was generated with OpenAI ImageGen using the [palace photograph](public/media/storai.webp) as a reference. The lettering uses Source Serif 4, Noto Naskh Arabic, Public Sans and Vazirmatn.
- The original SVG landscape depicts Storai Palace. The decorative dotted map uses [Natural Earth public-domain land data](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/).
- [Public Sans, Vazirmatn and Lucide license notices](public/licenses.txt).
