# TypeScript compatibility with Astro Check

Use the latest TypeScript 6 release. The current `@astrojs/check` (0.9.12) accepts TypeScript 5 or 6 as a peer.
Dependabot ignores major TypeScript updates because its TypeScript 7 pull request failed CI.
Remove the ignore rule when the checker supports TypeScript 7 and both `npm ci` and `npm run typecheck` pass.
