# SkinHolderLanding

Read the [project skill](.claude/skills/astro-implement/SKILL.md) before changing this project.

## No comments

Write no comments in source, templates, styles, tests, scripts or configuration. Remove existing comments when
editing a file. Simplify unclear code. Record non-obvious decisions in short English ADRs under
`.agents/decisions/` and link them below.

## Current state

The home page switches versions with native radios and CSS. JavaScript adds an interruptible indicator
and native screenshot dialogs. The 404 page links back home. Playwright and axe cover the production build.

## Architecture

- Prerender both routes with Astro 7 and the standalone Node adapter. Use strict TypeScript and English throughout.
- Keep `src/pages/` routes thin. Read each page with `getEntry("pages", id)`, render through `BaseLayout` and
  put page composition in `src/components/pages/`.
- Store copy in Content Collections. Validate JSON under `src/content/` with `glob` and Zod from `astro/zod`
  in `src/content.config.ts`. Keep the site URL in `src/lib/seo.ts`.
- Keep Tailwind 4 and SkinHolderWeb's dark tokens in `src/styles/global.css`. Self-host Manrope with
  `fontProviders.local()`. Serve screenshots from `src/assets/` through `astro:assets`.
- Import one client module per domain from `src/scripts/` in the relevant component's `<script>`. No `main.ts`.
- Use `src/lib/motion/` for springs and live reduced motion. Keep press feedback and fades in CSS.

## Commands and Git

Use Node 24 and `npm ci`. Run `npm run dev` locally and `npm run format` to apply Prettier.
Before pushing, run `npm run format:check`, `npm run typecheck`, `npm run build`,
`npm run test:e2e` and `npm audit --audit-level=high`. Use `npm run preview` to inspect the build.

Install Chromium once with `npx playwright install --only-shell chromium`. The tests start the standalone server
on 127.0.0.1 using `E2E_PORT` (default 4387). Keep expected destinations and brand values independent of site data.
Refresh the [README screenshots](docs/screenshots/) after visual changes using the Web panel at 1440×900 and
390×844, both at 2× pixel density.

Write Conventional Commits in English directly on `main`. Push to `origin/main` and check CI.
Never rewrite history or force-push. Make corrections in new commits.

## Decisions

- [0001 · TypeScript compatibility with Astro Check](.agents/decisions/0001-typescript-for-astro-check.md)
- [0002 · Resolve the domutils audit finding](.agents/decisions/0002-domutils-override.md)
- [0003 · Preserve velocity when switching versions](.agents/decisions/0003-motion-engine.md)
- [0004 · Reserve space for enlarged screenshots](.agents/decisions/0004-dialog-size.md)
- [0005 · Resolve the css-what audit findings](.agents/decisions/0005-css-what-override.md)
