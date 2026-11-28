# Tools Suite

A collection of free online tools that run entirely in your browser. No sign-up, no uploads: your files and text never leave your device.

Every tool has its own page with its own URL, so each one can be found in search by its specific name (for example `/en/json-formatter` or `/en/compress-image`). The site is available in **English and Russian**.

## Features

- **25 tools** in four categories, all running client-side
- **Bilingual** (EN / RU) with a language switcher and automatic redirect based on the browser language
- **SEO-ready**: statically generated pages, unique title and description for every tool, canonical URLs, `hreflang` alternates, sitemap, and structured data
- **Responsive** layout: four cards per row on desktop, two on mobile
- **Neo-brutalist design**: flat colors, sharp borders, no rounded corners, orange accent

## Tools

| Category | Tools |
| --- | --- |
| **DevTools** | JSON Formatter & Validator, Base64 Encode / Decode, URL Encode / Decode, Unix Timestamp Converter, UUID v4 Generator, SHA Hash Generator (SHA-1, 256, 384, 512), Regex Tester, JWT Decoder |
| **Images** | Background Remover, Image Compressor (JPG / WebP), Image Converter (PNG / JPG / WebP), Resize Image, Color Picker & Palette from Image, Image to Base64 |
| **Text** | Character & Word Counter, Text Case Converter, Transliteration (Cyrillic ↔ Latin), Lorem Ipsum Generator, Text Diff Checker |
| **Utilities** | QR Code Generator, Password Generator, Color Converter (HEX / RGB / HSL), Percentage Calculator, Unit Converter, Timer & Stopwatch |

## Privacy

All processing happens in the browser. The only network request a tool makes on its own is the Background Remover downloading its AI model (about 40 MB) on first use; the image itself stays on the device.

## Tech stack

- [Next.js](https://nextjs.org/) 15 (App Router, static generation)
- [React](https://react.dev/) 19
- [Tailwind CSS](https://tailwindcss.com/) 4
- [`@imgly/background-removal`](https://github.com/imgly/background-removal-js) for background removal
- [`qrcode`](https://github.com/soldair/node-qrcode) for QR codes

Everything else (hashing, image processing, diffing, and more) uses built-in browser APIs.
