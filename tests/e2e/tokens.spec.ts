import { globSync, readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const tokens = {
    "--color-paper": "#1c1c1c",
    "--color-edge": "rgb(224 224 224 / 0.12)",
    "--color-ink": "#e0e0e0",
    "--color-muted": "#9a9a9a",
    "--color-accent": "#b8d600",
    "--color-on-accent": "#111111",
    "--color-market-steam": "#36b368",
    "--color-market-csfloat": "#dcdcdc",
    "--color-market-buff": "#9b7bf0",
    "--shadow-dark": "#0d0d0d",
    "--shadow-light": "#2b2b2b",
    "--convex-from": "#252525",
    "--convex-to": "#181818",
    "--neu-raised": "10px 10px 22px #0d0d0d, -10px -10px 22px #2b2b2b",
    "--neu-raised-sm": "5px 5px 11px #0d0d0d, -5px -5px 11px #2b2b2b",
    "--neu-inset": "inset 6px 6px 12px #0d0d0d, inset -6px -6px 12px #2b2b2b",
    "--neu-inset-sm": "inset 3px 3px 7px #0d0d0d, inset -3px -3px 7px #2b2b2b",
    "--radius-card": "2.25rem",
    "--radius-row": "1.5rem",
    "--radius-control": "1.25rem",
    "--radius-chip": "0.75rem",
};

const contrastTokens = {
    "--shadow-dark": "#000000",
    "--color-muted": "#b8b8b8",
    "--color-ink": "#ffffff",
    "--color-edge": "rgb(224 224 224 / 0.5)",
};

test("colors, shadows and radii match SkinHolder Web", async ({ page }) => {
    await page.goto("/");
    function mismatches(expected: Record<string, string>) {
        const sample = document.createElement("div");
        document.body.append(sample);
        const differences = Object.entries(expected).filter(([token, value]) => {
            const property = token.startsWith("--radius")
                ? "borderRadius"
                : token.startsWith("--neu")
                  ? "boxShadow"
                  : "color";
            sample.style[property] = value;
            const reference = getComputedStyle(sample)[property];
            sample.style[property] = "var(" + token + ")";
            return (
                !getComputedStyle(sample).getPropertyValue(token) || getComputedStyle(sample)[property] !== reference
            );
        });
        sample.remove();
        return differences;
    }
    expect(await page.evaluate(mismatches, tokens)).toEqual([]);
    await page.emulateMedia({ contrast: "more" });
    expect(await page.evaluate(mismatches, contrastTokens)).toEqual([]);
});

test("components have no hard-coded hex colors", () => {
    const files = globSync("src/components/**/*.astro");
    expect(files.length).toBeGreaterThan(0);
    for (const file of files)
        expect(readFileSync(file, "utf8"), file).not.toMatch(/#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})\b/i);
});
