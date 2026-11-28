# Tools Suite

A collection of free online tools that run entirely in your browser. No sign-up, no uploads: your files and text never leave your device.

Every tool lives on its own page with its own URL, title, description, how-to steps and FAQ, so each one can be found in search by its specific name (for example `/en/json-formatter` or `/en/compress-image`). The site is available in **English and Russian**.

## Features

- **25 tools** in four categories, all running client-side
- **Bilingual** (EN / RU) with a language switcher and automatic redirect based on the browser language
- **SEO-ready**: statically generated pages, unique `title` and `description` per tool, canonical URLs, `hreflang` alternates, `sitemap.xml`, `robots.txt`, and JSON-LD (`WebApplication`, `FAQPage`, `BreadcrumbList`)
- **Responsive** layout: four cards per row on desktop, two on mobile
- **Neo-brutalist design**: flat colors, sharp borders, no rounded corners, orange accent

## Tools

| Category | Tools |
| --- | --- |
| **DevTools** | JSON Formatter & Validator, Base64 Encode / Decode, URL Encode / Decode, Unix Timestamp Converter, UUID v4 Generator, SHA Hash Generator (SHA-1, 256, 384, 512), Regex Tester, JWT Decoder |
| **Images** | Background Remover, Image Compressor (JPG / WebP), Image Converter (PNG / JPG / WebP), Resize Image, Color Picker & Palette from Image, Image to Base64 |
| **Text** | Character & Word Counter, Text Case Converter, Transliteration (Cyrillic ↔ Latin), Lorem Ipsum Generator, Text Diff Checker |
| **Utilities** | QR Code Generator, Password Generator, Color Converter (HEX / RGB / HSL), Percentage Calculator, Unit Converter, Timer & Stopwatch |

### Privacy

All processing happens in the browser. The only network request a tool makes on its own is the Background Remover downloading its AI model (about 40 MB) on first use; the image itself stays on the device.

## Tech stack

- [Next.js](https://nextjs.org/) 15 (App Router, static generation)
- [React](https://react.dev/) 19
- [Tailwind CSS](https://tailwindcss.com/) 4
- [`@imgly/background-removal`](https://github.com/imgly/background-removal-js) for background removal
- [`qrcode`](https://github.com/soldair/node-qrcode) for QR codes

Everything else (hashing, image processing, diffing, etc.) uses built-in browser APIs.

## Getting started

Requirements: Node.js 18.18 or newer.

```bash
git clone <your-repository-url>
cd <your-repository>
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You will be redirected to `/en` or `/ru`.

### Environment variables

Copy `.env.example` to `.env.local` and set your domain:

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

This value is used for canonical URLs, `hreflang` links and the sitemap. Without it, URLs fall back to `http://localhost:3000`.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Run the production build |

## Project structure

```
src/
├── app/
│   ├── [lang]/
│   │   ├── layout.jsx        # Header, language switcher, page shell
│   │   ├── page.jsx          # Home page with search and category filter
│   │   └── [slug]/page.jsx   # Tool page: metadata, how-to, FAQ, JSON-LD
│   ├── sitemap.js            # sitemap.xml with hreflang alternates
│   └── robots.js             # robots.txt
├── components/
│   ├── tools.jsx             # Code of all tools
│   ├── ToolLoader.jsx        # Loads tools in the browser only
│   ├── HomeGrid.jsx          # Tool cards, search and category filter
│   └── LangSwitcher.jsx      # EN / RU switcher
├── lib/
│   ├── tools-meta.js         # SEO texts for every tool (EN + RU)
│   ├── dict.js               # RU → EN translations for tool interfaces
│   ├── ui.js                 # Site-level texts
│   ├── i18n.jsx              # Language context and t() helper
│   └── site.js               # Languages and site URL
└── middleware.js             # Redirects "/" to /en or /ru
```

## Adding a tool

1. **Write the component** in `src/components/tools.jsx`. Wrap visible strings in `t("Russian text")` and register the component in `TOOL_COMPONENTS`.
2. **Add the English translation** of those strings to `src/lib/dict.js` (the key is the Russian string used in the code).
3. **Add the tool's metadata** to `src/lib/tools-meta.js`: slug, category, and the title, description, intro, steps and FAQ in both languages.

The tool page, the card on the home page and the sitemap entries are generated automatically.

## Internationalization

- Routes are prefixed with the language: `/en/...` and `/ru/...`.
- Tool interfaces use Russian strings as translation keys: `t("Copy")` style lookups return the English text from `dict.js` when the language is `en`, and the original string otherwise.
- Site-level texts live in `src/lib/ui.js`; tool descriptions and FAQs live in `src/lib/tools-meta.js`.

## Deployment

The project deploys to [Vercel](https://vercel.com/) with no extra configuration:

1. Push the repository to GitHub.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Add the `NEXT_PUBLIC_SITE_URL` environment variable with your domain.
4. Deploy. Every push to the main branch redeploys the site automatically.

After the first deploy, submit `https://your-domain.com/sitemap.xml` to Google Search Console (and Yandex Webmaster if you target Russian-speaking users).

> **Next.js 16:** the `middleware.js` file is renamed to `proxy.js` (and the exported function to `proxy`). The logic stays the same.

## License

No license has been specified yet. Add a `LICENSE` file to define how the code may be used.
