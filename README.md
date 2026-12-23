<div align="center">

# SkinHolder Landing

**[Explore the four versions of SkinHolder](https://sh.jagoba.dev)**

<img src="docs/screenshots/desktop.png" alt="Desktop landing page with the Web dashboard selected" width="720">
<img src="docs/screenshots/mobile.png" alt="Mobile landing page with the Web dashboard selected" width="208">

</div>

SkinHolder tracks Counter-Strike skin prices on Steam, CSFloat and Buff. One account works across
[Web](https://skinholder.jagoba.dev), [Windows](https://github.com/jagobainda/SkinHolderDesktop),
[Android](https://github.com/jagobainda/SkinHolderApp) and [CLI](https://github.com/jagobainda/SkinHolderCLI).
Registration is private for now.

This single-screen Astro site compares the four clients. The selector works without JavaScript.
With JavaScript, you can enlarge each screenshot and pan with touch or arrow keys.

## Development

Use Node.js 24 with npm.

```sh
npm ci
npm run dev
```

## Checks

```sh
npx playwright install --only-shell chromium
npm run format:check
npm run typecheck
npm run build
npm run test:e2e
npm audit --audit-level=high
```

Playwright starts the built site on port 4387. Set `E2E_PORT` to use another free port.
Run `npm run preview` to inspect the build manually.

See [AGENTS.md](AGENTS.md) for conventions and [TODO.md](TODO.md) for remaining work.
