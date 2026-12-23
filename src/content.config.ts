import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const page = z.object({
    title: z.string(),
    description: z.string(),
    heading: z.string(),
});

const pages = defineCollection({
    loader: glob({ pattern: "**/*.json", base: "./src/content/pages" }),
    schema: z.union([
        page.extend({ noindex: z.literal(false).default(false), imageAlt: z.string() }),
        page.extend({ noindex: z.literal(true), homeLabel: z.string() }),
    ]),
});

const link = z.object({ label: z.string(), href: z.url({ protocol: /^https$/ }) });

const landing = defineCollection({
    loader: glob({ pattern: "**/*.json", base: "./src/content/landing" }),
    schema: ({ image }) => {
        const version = z.object({
            label: z.string(),
            platform: z.string(),
            description: z.string(),
            link,
            screenshot: z.object({ src: image(), alt: z.string() }),
        });

        return z.object({
            name: z.string(),
            skipLabel: z.string(),
            linksLabel: z.string(),
            newTabLabel: z.string(),
            links: z.array(link),
            shortHeading: z.string(),
            subtitle: z.string(),
            shortSubtitle: z.string(),
            markets: z.tuple([z.literal("Steam"), z.literal("CSFloat"), z.literal("Buff")]),
            features: z.array(z.string()).min(2).max(3),
            account: z.string(),
            selectorLabel: z.string(),
            enlargeLabel: z.string(),
            screenshotLabel: z.string(),
            panLabel: z.string(),
            closeLabel: z.string(),
            versions: z.tuple([
                version.extend({ id: z.literal("web") }),
                version.extend({ id: z.literal("windows") }),
                version.extend({ id: z.literal("android") }),
                version.extend({ id: z.literal("cli") }),
            ]),
        });
    },
});

export const collections = { pages, landing };
