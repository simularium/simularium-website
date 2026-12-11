import { defineConfig } from "vitest/config";

// These files must stay fully covered.
const full = { branches: 100, functions: 100, lines: 100, statements: 100 };

export default defineConfig({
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
