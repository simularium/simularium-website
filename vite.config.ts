/// <reference types="vitest/config" />
import { readFileSync } from "node:fs";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const version = (path: string): string =>
    JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")).version;

// These files must stay fully covered by tests.
const full = { branches: 100, functions: 100, lines: 100, statements: 100 };

// The backend server and the Google API key come from the .env.<mode> files:
// "development" for `pnpm start`, "staging" for `pnpm build:staging` and
// "production" for `pnpm build`.
export default defineConfig({
    plugins: [react()],
    define: {
        SIMULARIUM_WEBSITE_VERSION: JSON.stringify(version("./package.json")),
        SIMULARIUM_VIEWER_VERSION: JSON.stringify(
            version("./node_modules/@aics/simularium-viewer/package.json")
        ),
    },
    css: {
        modules: {
            // Lets code use styles.someClass for a class written as .some-class
            localsConvention: "camelCase",
            generateScopedName: "[name]__[local]--[hash:base64:5]",
        },
    },
    server: {
        port: 9001,
    },
    test: {
        environment: "jsdom",
        globals: true,
        environmentOptions: {
            // Tests that build URLs expect this origin.
            jsdom: { url: "http://localhost" },
        },
        server: {
            deps: {
                // The viewer's ES modules use named imports from lodash, a
                // CommonJS package, which Node cannot resolve on its own.
                inline: ["@aics/simularium-viewer"],
            },
        },
        coverage: {
            reporter: ["text", "json-summary", "json"],
            thresholds: {
                // The state selectors (src/state/*/selectors/index.ts) had a
                // 100% threshold in the Jest config, but are not fully covered.
                "src/containers/*/selectors.ts": full,
                "src/util/**": full,
            },
        },
    },
});
