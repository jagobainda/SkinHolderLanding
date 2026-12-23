import { defineConfig } from "@playwright/test";

const port = Number(process.env.E2E_PORT ?? 4387);
const host = "127.0.0.1";
const baseURL = `http://${host}:${port}`;

export default defineConfig({
    testDir: "tests/e2e",
    forbidOnly: !!process.env.CI,
    reporter: "list",
    use: { baseURL, browserName: "chromium" },
    webServer: {
        command: "node dist/server/entry.mjs",
        env: { HOST: host, PORT: String(port) },
        url: baseURL,
        reuseExistingServer: false,
        timeout: 60_000,
    },
});
