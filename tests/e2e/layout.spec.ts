import { expect, test } from "@playwright/test";

const sizes = [
    [2560, 1440],
    [1920, 1080],
    [1920, 880],
    [1680, 760],
    [1600, 757],
    [1536, 730],
    [1536, 703],
    [1440, 900],
    [1366, 768],
    [1366, 657],
    [1280, 720],
    [1024, 768],
    [768, 1024],
    [430, 844],
    [430, 800],
    [412, 823],
    [390, 844],
    [360, 740],
];

function measureLayout() {
    const root = document.documentElement;
    const issues: string[] = [];
    const select = (selector: string) =>
        Array.from(document.querySelectorAll<HTMLElement>(selector)).filter(el =>
            el.checkVisibility({ visibilityProperty: true, opacityProperty: true }),
        );
    const inside = (rect: DOMRect) =>
        rect.left >= 0 &&
        rect.right <= root.clientWidth &&
        rect.top + scrollY >= 0 &&
        rect.bottom + scrollY <= root.scrollHeight + 0.5;
    for (const element of select("html, body, main")) {
        const { overflowX, overflowY } = getComputedStyle(element);
        if ([overflowX, overflowY].some(axis => axis === "hidden" || axis === "clip"))
            issues.push(element.tagName + " hides overflow");
    }
    const items = select("header > div, nav a, h1, main p, li, label, article .frame, h2, article a");
    const boxes = items.map(el => el.getBoundingClientRect());
    for (const [i, el] of items.entries()) {
        const box = boxes[i];
        const name = el.innerText || el.className;
        if (!inside(box) || !box.width || !box.height || el.scrollWidth > el.clientWidth + 1)
            issues.push("Out of bounds: " + name);
        for (let parent: HTMLElement | null = el; parent; parent = parent.parentElement) {
            const style = getComputedStyle(parent);
            if (
                (style.overflowY !== "visible" && parent.scrollHeight > parent.clientHeight + 1) ||
                (style.overflowX !== "visible" && parent.scrollWidth > parent.clientWidth + 1)
            )
                issues.push("Clipped: " + name);
        }
        if (el.matches("h1, h2, p, li, label")) {
            const text = document.createRange();
            text.selectNodeContents(el);
            if (![...text.getClientRects()].every(inside)) issues.push("Text outside page: " + name);
        }
        for (let j = 0; j < i; j++) {
            const other = boxes[j];
            if (box.left < other.right && other.left < box.right && box.top < other.bottom && other.top < box.bottom)
                issues.push(name + " overlaps " + items[j].innerText);
        }
    }
    const [frame] = select("article .frame");
    const image = frame.querySelector("img")!.getBoundingClientRect();
    const bounds = frame.getBoundingClientRect();
    if (
        image.left < bounds.left ||
        image.top < bounds.top ||
        image.right > bounds.right ||
        image.bottom > bounds.bottom
    )
        issues.push("Screenshot outside frame");
    const positions = select("header, h1, .intro, fieldset, article, article .frame, h2, article a, .account").map(
        el => {
            const { x, y, width, height } = el.getBoundingClientRect();
            return [x, y + scrollY, width, height];
        },
    );
    return {
        issues,
        positions,
        horizontal: root.scrollWidth - root.clientWidth,
        vertical: root.scrollHeight - root.clientHeight,
    };
}

test.use({ reducedMotion: "reduce" });

for (const [width, height] of [...sizes, [320, 568]]) {
    test("layout at " + width + "×" + height, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.goto("/");
        await page.evaluate(() => document.fonts.ready);
        await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(/Counter-Strike skin prices/);
        const titleLines = await page.locator("h1 span:visible").evaluate(span => {
            const title = "Counter-Strike";
            const start = span.textContent.indexOf(title);
            const range = document.createRange();
            range.setStart(span.firstChild!, start);
            range.setEnd(span.firstChild!, start + title.length);
            return range.getClientRects().length;
        });
        expect(titleLines, "Counter-Strike must fit on one line").toBe(1);
        await expect(page.getByText(/Registration is private/)).toBeVisible();
        let initial;
        for (const name of ["Web", "Windows", "Android", "CLI"]) {
            const radio = page.getByRole("radio", { name });
            await radio.click();
            await expect(radio).toBeChecked();
            await expect(page.getByRole("article")).toHaveCount(1);
            await expect(page.getByRole("article").getByRole("paragraph")).toBeVisible();
            await expect(page.getByRole("article").getByRole("link")).toBeVisible();
            await expect(page.getByRole("img", { name: /in Spanish/ })).toBeVisible();
            const layout = await page.evaluate(measureLayout);
            expect(layout.horizontal, name).toBe(0);
            if (width === 320) {
                expect(layout.vertical, name).toBeGreaterThan(0);
                for (const item of [
                    page.getByRole("article").getByRole("link"),
                    page.locator(".account"),
                    page.locator("header"),
                ]) {
                    await item.scrollIntoViewIfNeeded();
                    await expect(item).toBeInViewport({ ratio: 1 });
                }
            } else expect(layout.vertical, name).toBe(0);
            expect(layout.issues, name).toEqual([]);
            initial ??= layout.positions;
            expect(layout.positions, name).toEqual(initial);
        }
    });
}
