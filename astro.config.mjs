import { defineConfig } from "astro/config";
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
});
