// Prints the totals from Vitest's coverage/coverage-summary.json as a
// Markdown table. CI appends the output to the run summary.
import { readFileSync } from "node:fs";

const { total } = JSON.parse(
    readFileSync("coverage/coverage-summary.json", "utf8")
);
const rows = ["lines", "statements", "functions", "branches"].map(
    (kind) =>
        `| ${kind} | ${total[kind].pct}% | ${total[kind].covered} of ${total[kind].total} |`
);
console.log(
    ["### Test coverage", "", "| | covered | count |", "|---|---|---|", ...rows].join("\n")
);
