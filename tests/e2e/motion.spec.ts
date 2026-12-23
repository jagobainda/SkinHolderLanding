import { expect, test, type Page, type Route } from "@playwright/test";

const indicator = (page: Page) => page.locator(".segmented-indicator");

test.use({ viewport: { width: 1200, height: 800 } });

test.beforeEach(async ({ page }) => {
    const start = new Date("2026-01-01T00:00:00Z");
    await page.clock.install({ time: start });
    await page.clock.pauseAt(new Date(start.getTime() + 60_000));
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await expect(indicator(page)).toBeVisible();
});

test("rapid reversals stay continuous and settle on the last option", async ({ page }) => {
    const pill = indicator(page);
    const start = (await pill.boundingBox())!;
    const end = (await page.getByRole("radio", { name: "CLI" }).boundingBox())!;
    const span = end.x - start.x;
    const positions = [start.x];
    for (const name of ["CLI", "Web", "Android", "CLI", "Windows"]) {
        await page.getByRole("radio", { name }).click();
        expect((await pill.boundingBox())!.x).toBe(positions.at(-1));
        for (let frame = 0; frame < (name === "Windows" ? 40 : 3); frame++) {
            await page.clock.runFor(16);
            const { x } = (await pill.boundingBox())!;
            expect(Math.abs(x - positions.at(-1)!)).toBeLessThan(span * 0.2);
            positions.push(x);
        }
    }
    expect(positions[3]).toBeGreaterThan(start.x);
    expect(positions[4]).toBeGreaterThan(positions[3]);
    expect(positions[6]).toBeLessThan(positions[4]);
    const last = page.getByRole("radio", { name: "Windows" });
    await expect(last).toBeChecked();
    expect(await pill.boundingBox()).toEqual(await last.boundingBox());
});

async function checkReducedMotion(page: Page) {
    for (const name of ["CLI", "Web", "Android"]) {
        const radio = page.getByRole("radio", { name });
        await radio.click();
        const target = await radio.boundingBox();
        expect(await indicator(page).boundingBox()).toEqual(target);
        await page.clock.runFor(16);
        expect(await indicator(page).boundingBox()).toEqual(target);
    }
    const panel = page.getByRole("article");
    const trigger = panel.getByRole("button");
    const close = page.getByRole("dialog").getByRole("button");
    for (const control of [panel.getByRole("link"), trigger, close]) {
        const surface = control === trigger ? trigger.locator("span") : control;
        const before = await surface.boundingBox();
        await control.hover();
        await page.mouse.down();
        await page.clock.runFor(96);
        expect(await surface.boundingBox()).toEqual(before);
        expect(await page.evaluate(() => document.getAnimations().map(animation => animation.playState))).toEqual([]);
        if (control !== trigger && control !== close) await page.mouse.move(0, 0);
        await page.mouse.up();
    }
}

test.describe("reduced motion on load", () => {
    test.use({ reducedMotion: "reduce" });
    test("selection is immediate and pressed controls stay still", async ({ page }) => {
        await checkReducedMotion(page);
    });
});

test("the dialog reserves space while the full image loads", async ({ page }) => {
    const image = page.getByRole("dialog").getByRole("img");
    const close = page.getByRole("dialog").getByRole("button");
    const pending = Promise.withResolvers<Route>();
    await page.route("**/*.webp", route => pending.resolve(route));
    await page.getByRole("button", { name: /Enlarge screenshot/ }).click();
    const request = await pending.promise;
    const before = await close.boundingBox();
    await request.continue();
    await image.evaluate((img: HTMLImageElement) => img.decode());
    expect(await close.boundingBox()).toEqual(before);
});

test("enabling reduced motion stops an in-flight transition", async ({ page }) => {
    const target = page.getByRole("radio", { name: "Windows" });
    await target.click();
    await page.clock.runFor(48);
    const x = (await indicator(page).boundingBox())!.x;
    expect(x).toBeGreaterThan((await page.getByRole("radio", { name: "Web" }).boundingBox())!.x);
    expect(x).toBeLessThan((await target.boundingBox())!.x);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect.poll(() => indicator(page).boundingBox()).toEqual(await target.boundingBox());
    await page.clock.runFor(16);
    expect(await indicator(page).boundingBox()).toEqual(await target.boundingBox());
    await checkReducedMotion(page);
});
