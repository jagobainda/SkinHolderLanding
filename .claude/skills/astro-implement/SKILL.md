---
name: astro-implement
description: Implement a feature, page, component or change in THIS Astro project following its structure, conventions and best practices. Invoke as `/astro-implement <what to build>`. Use whenever adding or modifying anything in this codebase so the result stays consistent with the established stack and style.
argument-hint: what to implement (page, component, content collection, script, fix...)
---

# astro-implement

Implement whatever is described in the invocation **following this project's conventions**.
Do not introduce new patterns, libraries or styles when an existing one fits. When the request
is ambiguous about scope or behaviour, ask before building.

## Stack (do not deviate without being asked)

- **Astro** (latest stable) with TypeScript in `strict` mode (`astro/tsconfigs/strict`).
- **Tailwind CSS** via the `@tailwindcss/vite` plugin (no `tailwind.config.js`; theme lives in CSS).
- **astro-icon** for local SVGs in `src/icons/`.
- **animejs** for animations (client-side only — see the anime.js section below).
- **Content Collections + Zod** for any structured/repeated content (`src/content.config.ts`).
- **@astrojs/node** standalone adapter and **@astrojs/sitemap** for the sitemap.

## Rendering

Prerender the home and 404 pages with `output: "static"` and the standalone Node adapter.

## Project structure (place files accordingly)

```
src/
├── components/
│   ├── cards/
│   ├── sections/
│   ├── ui/
│   └── pages/
├── content/
├── content.config.ts
├── layouts/
├── lib/
├── pages/
├── scripts/
└── styles/
```

Conventions to mirror:
- Routes in `src/pages/` stay thin: import a `components/pages/*.astro` component and render it.
- Reuse `ui/` primitives instead of re-styling raw elements. Keep components small and focused.
- All pages render through `BaseLayout` so SEO and Open Graph stay centralised.

## Component anatomy (`.astro`)

- **Frontmatter (`---`)** is only for: imports, typed props, data fetching and small one-off
  transformations. No complex business logic there — anything reusable or testable (calculations,
  helpers, fetchers) lives in `src/lib/` as plain TS and is imported from the frontmatter.
- Import client logic from `src/scripts/` in each component’s `<script>`. Use one module per domain and no `main.ts`.
- **`<style>`** is scoped by default. Use `is:global` only when a style must reach the output of
  child components.
- **Passing frontmatter data to a client `<script>`**: use `data-*` attributes read with
  `getAttribute`, not `define:vars` — `define:vars` forces the script into inline mode, so it can
  no longer use imports/modules.

## Styling (Tailwind)

- Keep Tailwind, the single dark theme and shared neumorphic styles in `src/styles/global.css`.
  Use only the SkinHolderWeb tokens needed by the site. Self-host Manrope with `fontProviders.local()`.
- Use standard Tailwind utilities whenever one exists; reach for arbitrary values (`[...]`) only
  for genuinely one-off cases.
- Reference theme CSS variables with Tailwind's parenthesis shorthand: `bg-(--color-paper)`, not
  `bg-[var(--color-paper)]`.
- When a utility is ambiguous about what the variable means (e.g. `text-` is colour *or* size),
  add the type hint: `text-(color:--my-var)` / `text-(length:--my-var)`.
- Class ordering is handled by `prettier-plugin-tailwindcss` — run the formatter.
- Add new tokens to `global.css` rather than hard-coding hex values in components.

## TypeScript

- `strict` mode is on (`astro/tsconfigs/strict`); no implicit `any`.
- Every `.astro` component that takes props defines an explicit `interface Props` in its frontmatter.
- Types shared across several components (not just one component's props) go in a dedicated types
  file in `src/lib/`, never duplicated per component.
- Prefer discriminated unions for component variants over several loose booleans:
  `{ kind: "link"; href: string } | { kind: "button"; onClickId: string }` instead of `isLink`/`isButton`.

## Animations (anime.js)

- anime.js is a DOM library: it runs **only** in client-side code — never import or call it in the
  frontmatter, which runs at build/server time with no DOM available.
- Keep motion in `src/scripts/animations.ts` and import it from the component that uses it.
- Use the current ESM API: `import { animate, stagger } from "animejs";`. The legacy default-export
  `anime({...})` call is obsolete — never generate that style.
- Respect reduced motion on load and whenever the preference changes.
- animejs ships its own TS types: do **not** install `@types/animejs` (it targets the legacy API)
  or hand-type what the library already types.

## Content

When content is data-like or repeated, model it as a Content Collection: add JSON under `src/content/<name>/`,
define the collection with a Zod schema and a loader in `src/content.config.ts`, and read it with
`getCollection` / `getEntry`. Do not hard-code lists that belong in content.

**Page-level copy (title, description, heading, noindex, …) belongs in a `pages`
collection, not in the route's frontmatter.** One JSON per route at
`src/content/pages/<route>.json`, schema-validated by Zod; the page reads it with
`getEntry("pages", "<route>")` and passes the fields straight to `BaseLayout`.
Use English only. Serve screenshots from `src/assets/` through `astro:assets`.

## SEO

Keep site constants in `src/lib/seo.ts`. Pass page metadata from `pages` to `BaseLayout` for canonical URLs and Open Graph.

## Code style (Prettier — already configured)

4-space indent, double quotes, semicolons, `printWidth` 120, `trailingComma: all`, `arrowParens: avoid`,
`endOfLine: lf`. Never write comments in code, tests, templates, styles, scripts or configuration.
Record non-obvious decisions in short English ADRs in `.agents/decisions/`.

## Definition of done

1. Code follows the structure and conventions above.
2. `npm run format` — apply Prettier (CI runs `format:check`).
3. `npm run typecheck` and `npm run build` — must pass (CI builds and runs `npm audit --audit-level=high`).
4. Update `TODO.md` if you resolved or introduced a follow-up.
