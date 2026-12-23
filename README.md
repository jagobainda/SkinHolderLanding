# SkinHolderLanding

This Astro site presents the Web, Windows, Android and CLI versions of [SkinHolder](https://sh.jagoba.dev).
The version selector works without JavaScript. Client scripts add a [spring indicator](.agents/decisions/0003-motion-engine.md)
and a screenshot viewer with keyboard and touch scrolling. Motion follows the system preference.

## Local development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Run `npm run build` followed by `npm run preview` to inspect the prerendered pages.
CI checks the build, types, formatting and dependency advisories.

See [AGENTS.md](AGENTS.md) for conventions and [TODO.md](TODO.md) for remaining work.
