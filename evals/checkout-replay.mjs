// Re-evaluate saved reports. This does not launch a browser or a model.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const root = resolve("evals/results/checkout-2026-12-29");
const read = (name) =>
  JSON.parse(readFileSync(resolve(root, name + ".json"), "utf8"));
const { captures, comparisons } = read("record");
const reports = new Map();
const names = ["A", "A-repeat", "B", "C", "D", "E", "B-restored"];
assert.deepEqual(Object.keys(captures).sort(), [...names].sort());
for (const name of names) {
  const capture = captures[name];
  const report = read(name);
  assert.equal(report.runId, capture.runId);
  assert.equal(report.complete, true);
  assert.equal(report.route, "/checkout");
  assert.equal(report.stateLabel, "checkout-ready");
  assert.equal(capture.source, name[0] + ".html");
  assert.equal(
    createHash("sha256")
      .update(readFileSync(resolve(root, name[0] + ".html")))
      .digest("hex"),
    capture.sha256
  );
  reports.set(name, report);
}
const target = reports.get("A").findings[0];
assert.equal(target.ruleId, "label");
assert.equal(target.target, "#discount");
for (const [name, report] of reports) {
  assert.deepEqual(
    report.findings.map((f) => f.fingerprint),
    ["A", "A-repeat", "C"].includes(name) ? [target.fingerprint] : []
  );
}

const client = new Client({ name: "checkout-replay", version: "1.0.0" });
const transport = new StdioClientTransport({
  command: process.execPath,
  args: [resolve("packages/mcp/bundle/index.cjs")],
  env: {}
});
const stable = ({ runId, timestamp, ...rest }) => rest;
try {
  await client.connect(transport);
  const manifest = JSON.parse(readFileSync("package.json", "utf8"));
  assert.equal(client.getServerVersion()?.version, manifest.version);
  for (const [step, from, to, current] of [
    ["repair", "A", "B", "B"],
    ["replay", "A", "B", "C"],
    ["regression", "B", "C", "C"],
    ["functional", "B", "D", "D"],
    ["keyboard", "B", "E", "E"],
    ["restored", "C", "B-restored", "B-restored"]
  ]) {
    const before = reports.get(from),
      after = reports.get(to);
    const response = await client.callTool({
      name: "compare_reports",
      arguments: { before, after }
    });
    assert.ok(!response.isError, step);
    const mcp = response.structuredContent.result;
    const cli = JSON.parse(
      execFileSync(
        process.execPath,
        [
          resolve("packages/cli/dist/index.js"),
          "compare",
          resolve(root, from + ".json"),
          resolve(root, to + ".json")
        ],
        { encoding: "utf8", timeout: 30000, env: {} }
      )
    );
    assert.deepEqual(stable(cli), stable(mcp));
    const receipt = comparisons[step];
    assert.equal(mcp.beforeRunId, receipt.before);
    assert.equal(mcp.afterRunId, receipt.after);
    assert.equal(mcp.complete, true);
    assert.deepEqual(mcp.counts, receipt.counts);
    // This check belongs to the example host. compare_reports only sees its two inputs.
    assert.equal(receipt.capturedRevision, captures[to].sha256);
    assert.equal(receipt.currentRevision, captures[current].sha256);
    const fresh = captures[to].sha256 === captures[current].sha256;
    assert.equal(fresh, receipt.current);
    assert.equal(fresh, step !== "replay");
    console.log(
      step,
      mcp.counts,
      fresh ? "revision matches" : "STALE — rescan required"
    );
  }
  console.log(reports.get("A").disclaimer);
} finally {
  await client.close();
}
