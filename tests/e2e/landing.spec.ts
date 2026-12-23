import { AxeBuilder } from "@axe-core/playwright";
import { expect, test as base, type Page } from "@playwright/test";

const site = "https://sh.jagoba.dev/";
const missing = "/this-page-does-not-exist";
const versions = [
    {
        name: "Web",
        platform: "Web browser",
        description: "Compare your collection’s current value with what you paid. See the biggest price changes.",
        href: "https://skinholder.jagoba.dev",
        ratio: 1440 / 900,
    },
    {
        name: "Windows",
        platform: "Windows x64",
        description: "Record prices for all your skins, browse your history and export it to JSON.",
        href: "https://github.com/jagobainda/SkinHolderDesktop",
        ratio: 1000 / 650,
    },
    {
        name: "Android",
        platform: "Android 9+",
        description: "Check weekly, monthly and yearly changes. Manage your skins and price records.",
        href: "https://github.com/jagobainda/SkinHolderApp",
        ratio: 1680 / 1200,
    },
    {
        name: "CLI",
        platform: "Linux x86_64 and Windows x64",
        description:
            "Choose from eight fixed times (Madrid time) in the terminal. The service records prices on your schedule.",
        href: "https://github.com/jagobainda/SkinHolderCLI",
        ratio: 1144 / 584,
    },
];

async function checkAccessibility(page: Page) {
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
}

async function checkPanel(page: Page, version: (typeof versions)[number]) {
    const { name, platform, description, href, ratio } = version;
    await expect(page.getByRole("radio", { name, exact: true })).toBeChecked();
    const panel = page.getByRole("article");
    await expect(panel).toHaveCount(1);
    await expect(panel.getByRole("heading")).toHaveText(platform);
    await expect(panel.getByRole("paragraph")).toHaveText(description);
    await expect(panel.getByRole("link")).toHaveAttribute("href", href);
    const image = panel.getByRole("img");
    await expect(image).toHaveAccessibleName(/in Spanish/);
    const dimensions = await image.evaluate(async (img: HTMLImageElement) => {
        await img.decode();
        const rect = img.getBoundingClientRect();
        return [img.naturalWidth / img.naturalHeight, rect.width / rect.height];
    });
    for (const value of dimensions) expect(value).toBeCloseTo(ratio, 2);
}

const test = base.extend({
    page: async ({ page, baseURL }, use) => {
        const errors: string[] = [];
        await page.route("**/*", route => {
            const url = route.request().url();
            if (new URL(url).origin === baseURL) return route.continue();
            errors.push(url);
            return route.abort();
        });
        page.on("pageerror", error => errors.push(error.message));
        page.on("console", message => {
            if (message.type() !== "error") return;
            if (
                message.location().url === baseURL + missing &&
                message.text().startsWith("Failed to load resource: the server responded with a status of 404")
            )
                return;
            errors.push(message.text());
        });
        page.on("response", response => {
            if (
                response.status() === 404 &&
                response.url() === baseURL + missing &&
                response.request().isNavigationRequest()
            )
                return;
            if (response.status() !== 200) errors.push(response.status() + " " + response.url());
        });
        page.on("requestfailed", request => errors.push(request.url()));
        await use(page);
        expect(errors).toEqual([]);
    },
});

test("home metadata, local resources and crawl links", async ({ page, request, baseURL }) => {
    expect((await page.goto("/"))?.status()).toBe(200);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    const title = "SkinHolder | Counter-Strike Skin Price Tracker";
    const description =
        "Manage your Counter-Strike skins and track prices on Steam, CSFloat and Buff. Explore SkinHolder for the web, Windows, Android and the command line.";
    await expect(page).toHaveTitle(title);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", site);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    const meta = {
        description,
        "og:type": "website",
        "og:url": site,
        "og:title": title,
        "og:description": description,
        "og:image": site + "imgs/og.png",
        "og:image:width": "1200",
        "og:image:height": "630",
        "twitter:card": "summary_large_image",
        "twitter:image": site + "imgs/og.png",
    };
    for (const [key, value] of Object.entries(meta)) {
        await expect(page.locator('meta[name="' + key + '"], meta[property="' + key + '"]')).toHaveAttribute(
            "content",
            value,
        );
    }
    const assets = await page.evaluate(() => [
        ...Array.from(
            document.querySelectorAll<HTMLLinkElement>('link[href]:not([rel="canonical"])'),
            link => link.href,
        ),
        ...Array.from(document.images, img => img.src),
        ...Array.from(document.images).flatMap(img =>
            img.srcset
                .split(",")
                .map(src => src.trim().split(" ")[0])
                .filter(Boolean),
        ),
    ]);
    for (const path of new Set([...assets, "/imgs/og.png"])) {
        const url = new URL(path, baseURL);
        expect(url.origin).toBe(baseURL);
        expect((await request.get(url.href, { maxRedirects: 0 })).status(), path).toBe(200);
    }
    for (const [path, content] of [
        ["/robots.txt", "Sitemap: " + site + "sitemap-index.xml"],
        ["/sitemap-index.xml", "<loc>" + site + "sitemap-0.xml</loc>"],
        ["/sitemap-0.xml", "<loc>" + site + "</loc>"],
    ]) {
        const response = await request.get(path, { maxRedirects: 0 });
        expect(response.status()).toBe(200);
        const text = await response.text();
        expect(text).toContain(content);
        expect(text).not.toContain("/404");
    }
});

test("only project links and version destinations, without installation instructions", async ({ page }) => {
    await page.goto("/");
    const links = page.locator("a");
    expect(await links.evaluateAll(items => items.map(link => link.getAttribute("href")))).toEqual([
        "#main",
        "https://github.com/jagobainda?tab=repositories&q=SkinHolder",
        "https://jagoba.dev",
        ...versions.map(version => version.href),
    ]);
    await expect(page.locator("pre, code, kbd, [download]")).toHaveCount(0);
    await expect(page.locator("body")).not.toContainText(
        /\b(install\w*|download\w*|copy|setup|npm|npx|curl|wget|git clone|pip|winget|apk|msi|exe)\b/i,
    );
    await expect(page.getByText(/An account is required.*Registration is private for now/s)).toBeVisible();
    for (const { name } of versions) {
        await page.getByRole("radio", { name }).click();
        const external = page.getByRole("link").and(page.locator('a[href^="https:"]'));
        await expect(external).toHaveCount(3);
        for (const link of await external.all()) {
            await expect(link).toHaveAttribute("target", "_blank");
            await expect(link).toHaveAttribute("rel", /\bnoopener\b/);
            await expect(link).toHaveAccessibleName(/.+ \(opens in a new tab\)$/);
        }
    }
});

test("keyboard switches versions and returns focus after Escape", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("radio")).toHaveCount(4);
    await page.getByRole("radio", { name: "Web" }).focus();
    for (const [index, version] of versions.entries()) {
        if (index) await page.keyboard.press("ArrowRight");
        await checkPanel(page, version);
        await expect(page.getByRole("radio", { name: version.name })).toBeFocused();
        await expect(page.locator("label:has(:focus-visible)")).toHaveCSS("outline-style", "solid");
        await page.keyboard.press("Tab");
        const trigger = page.getByRole("button", { name: "Enlarge screenshot · " + version.name });
        await expect(trigger).toBeFocused();
        await expect(trigger).toHaveCSS("outline-style", "solid");
        await page.keyboard.press("Enter");
        const dialog = page.getByRole("dialog", { name: version.name + " screenshot" });
        const close = dialog.getByRole("button", { name: "Close" });
        await expect(close).toBeFocused();
        await page.keyboard.press("Tab");
        await expect(dialog.getByRole("region")).toBeFocused();
        await page.keyboard.press("Tab");
        await expect(close).toBeFocused();
        await page.keyboard.press("Shift+Tab");
        await expect(dialog.getByRole("region")).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(dialog).toBeHidden();
        await expect(trigger).toBeFocused();
        await page.keyboard.press("Shift+Tab");
    }
});

test("back navigation restores the selected version, panel and indicator", async ({ page }) => {
    await page.goto("/");
    const android = page.getByRole("radio", { name: "Android" });
    await android.click();
    await page.goto(missing);
    await page.evaluate(() => document.fonts.ready);
    await page.goBack();
    await checkPanel(page, versions[2]);
    await expect.poll(() => page.locator(".segmented-indicator").boundingBox()).toEqual(await android.boundingBox());
});

test("dragging between the dialog and backdrop keeps the screenshot open", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /Enlarge screenshot/ }).click();
    const dialog = page.getByRole("dialog");
    const title = dialog.getByRole("heading");
    await title.hover();
    await page.mouse.down();
    await page.mouse.move(4, 4);
    await page.mouse.up();
    await expect(dialog).toBeVisible();
    await page.mouse.down();
    await title.hover();
    await page.mouse.up();
    await expect(dialog).toBeVisible();
});

test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });
    test("mouse selects every version and hides inactive zoom controls", async ({ page }) => {
        await page.goto("/");
        for (const version of versions) {
            await page.getByRole("radio", { name: version.name }).click();
            await checkPanel(page, version);
            await expect(page.getByRole("button")).toHaveCount(0);
        }
    });
});

for (const touch of [false, true]) {
    test.describe(touch ? "touch" : "mouse", () => {
        test.use({
            hasTouch: touch,
            viewport: touch ? { width: 390, height: 844 } : { width: 1440, height: 900 },
            reducedMotion: "reduce",
        });
        test("accessible panels and enlarged screenshots close by button and backdrop", async ({ page }) => {
            await page.goto("/");
            const activate = touch ? "tap" : "click";
            for (const version of versions) {
                await page.getByRole("radio", { name: version.name })[activate]();
                await checkPanel(page, version);
                await checkAccessibility(page);
                const trigger = page.getByRole("button", { name: /Enlarge screenshot/ });
                const thumbnail = page.getByRole("article").getByRole("img");
                const width = (await thumbnail.boundingBox())!.width;
                const alt = await thumbnail.getAttribute("alt");
                await trigger[activate]();
                const dialog = page.getByRole("dialog");
                const image = dialog.getByRole("img");
                await expect(image).toHaveAttribute("alt", alt!);
                await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
                const large = (await image.boundingBox())!;
                expect(large.width).toBeGreaterThan(width * (touch ? 2 : 1));
                expect(large.width / large.height).toBeCloseTo(version.ratio, 2);
                if (touch) {
                    const viewer = dialog.getByRole("region");
                    await expect(viewer).toHaveCSS("overflow-x", "auto");
                    expect(await viewer.evaluate(el => el.scrollWidth - el.clientWidth)).toBeGreaterThan(0);
                }
                await checkAccessibility(page);
                await image[activate]();
                await expect(dialog).toBeVisible();
                await dialog.getByRole("button", { name: "Close" })[activate]();
                await expect(dialog).toBeHidden();
                await expect(trigger).toBeFocused();
                await trigger[activate]();
                await expect(dialog).toBeVisible();
                if (touch) await page.touchscreen.tap(4, 4);
                else await page.mouse.click(4, 4);
                await expect(dialog).toBeHidden();
                await expect(trigger).toBeFocused();
            }
        });
    });
}

test("unknown routes return an accessible 404 with a working home link", async ({ page }) => {
    expect((await page.goto(missing))?.status()).toBe(404);
    await expect(page).toHaveTitle("404 – Page not found | SkinHolder");
    await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    await checkAccessibility(page);
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Back to SkinHolder" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL("/");
});
