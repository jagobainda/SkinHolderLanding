import { defineConfig, fontProviders } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import node from "@astrojs/node";
import sitemap from "@astrojs/sitemap";
import icon from "astro-icon";
import { SITE_URL } from "./src/lib/seo.ts";

export default defineConfig({
    site: SITE_URL,
    output: "static",
    adapter: node({
        mode: "standalone",
    }),
    integrations: [
        icon(),
        sitemap({
            filter: page => !page.endsWith("/404/"),
        }),
    ],
    vite: {
        plugins: [tailwindcss()],
    },
    fonts: [
        {
            provider: fontProviders.local(),
            name: "Manrope",
            cssVariable: "--font-manrope",
            fallbacks: ["ui-rounded", "system-ui", "Segoe UI", "Helvetica Neue", "Arial", "sans-serif"],
            options: {
                variants: [
                    {
                        weight: "200 800",
                        style: "normal",
                        display: "swap",
                        src: ["@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2"],
                    },
                ],
            },
        },
    ],
});
