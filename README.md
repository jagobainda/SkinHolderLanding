# SkinHolderLanding

This repository contains the Astro project for [SkinHolder](https://sh.jagoba.dev). The home and 404 pages
currently render provisional English copy from a Zod-validated content collection.

## Local development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Run `npm run build` followed by `npm run preview` to inspect the prerendered pages.
CI checks the build, types, formatting and dependency advisories.

See [AGENTS.md](AGENTS.md) for conventions and [TODO.md](TODO.md) for remaining work.
