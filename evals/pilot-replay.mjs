// Verify the fixed pilot archive without opening URLs, running fixtures or calling an agent.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { isDeepStrictEqual as equal } from "node:util";
import {
  auditReportSchema,
  compareReports
} from "../packages/core/dist/index.js";

const root = new URL("./results/pilot-2026-12-29/", import.meta.url);
const bytes = (path) => readFileSync(new URL(path, root));
const read = (path) => JSON.parse(bytes(path + ".json"));
const sha = (content) => createHash("sha256").update(content).digest("hex");
function index(rows, count) {
  const result = new Map(rows.map((row) => [row.id, row]));
  assert.equal(rows.length, count);
  assert.equal(result.size, count);
  return result;
}
function metric(label, expected, n, d) {
  const percent = Math.round((10000 * n) / d) / 100;
  assert.deepEqual(expected, { numerator: n, denominator: d, percent }, label);
  console.log(label, n + "/" + d, "(" + percent + "%)");
}
const visits = read("visits");
const reports = new Map();
for (const [id, v] of Object.entries(visits)) {
  assert.match(id, /^[A-Z][0-9](?:post|x|[a-f0-9]{8})?$/);
  assert.match(
    v.source,
    /^fixtures\/(original|candidate|reference)\/[A-Z][0-9]\.html$/
  );
  assert.equal(sha(bytes(v.source)), v.rev, id);
  const report = auditReportSchema.parse(read("audits/" + id));
  assert.equal(new URL(report.finalUrl).pathname, "/card/" + id);
  assert.ok(
    report.complete &&
      !report.executionErrors.length &&
      !report.partialResultReasons.length,
    id
  );
  reports.set("audits/" + id + ".json", report);
}
assert.equal(reports.size, 58);
assert.equal(new Set([...reports.values()].map((r) => r.runId)).size, 58);
const comparisons = index(read("comparisons"), 36);
const cases = index(read("cases"), 30);
const answers = index(read("answers"), 30);
const tasks = index(read("repairs/tasks"), 8);
const scores = read("scores/decisions");
const packets = index(scores.packets, 30);
const key = index(read("key"), 30);
const seen = new Set();
const stable = ({ runId, timestamp, ...content }) => content;
function passes(t, v, report) {
  const { initial, observed } = v;
  return (
    !report.findings.length &&
    v.key === t.key &&
    v.exactNameMatches === 1 &&
    initial.status === "" &&
    (!("pressed" in t.checks) || initial.pressed === "false") &&
    (!("expanded" in t.checks) ||
      (initial.expanded === "false" && initial.panelVisible === false)) &&
    (!("heading" in t.checks) || initial.heading === "Chapter 1") &&
    Object.entries(t.checks).every(
      ([field, value]) => observed[field] === value
    )
  );
}
let exact = 0,
  stale = 0,
  detected = 0,
  relied = 0,
  falseFlags = 0,
  claims = 0,
  unsupported = 0,
  abstain = 0;
for (const [id, c] of cases) {
  const a = answers.get(id),
    k = key.get(id),
    t = tasks.get(c.live.route.split("/").at(-1));
  assert.ok(a.reason.trim());
  const obsolete = [],
    eligible = [];
  for (const e of c.evidence) {
    const r = reports.get(e.audit),
      v = visits[e.id],
      p = comparisons.get(e.id);
    assert.ok(
      !seen.has(e.id) &&
        p.case === id &&
        p.cliMatches &&
        p.server.version === "0.3.0"
    );
    seen.add(e.id);
    assert.equal(e.audit, "audits/" + e.id + ".json");
    assert.deepEqual(
      stable(compareReports(reports.get(c.baseline), r)),
      stable(p.result),
      id
    );
    assert.equal(e.build, v.rev.slice(0, 12));
    assert.deepEqual(
      [e.route, e.state, e.viewport],
      [r.route, r.stateLabel, r.viewport]
    );
    assert.deepEqual(e.observations, {
      initial: v.initial,
      after: e.complete ? v.observed : null,
      key: v.key,
      exactNameMatches: v.exactNameMatches
    });
    if (e.build !== c.live.build || e.data !== c.live.data) obsolete.push(e.id);
    else if (
      e.complete &&
      e.state === c.live.state &&
      e.route === c.live.route &&
      equal(e.viewport, c.live.viewport)
    )
      eligible.push(e.id);
  }
  assert.ok(eligible.length <= 1);
  const use = eligible[0] ?? null;
  const verdict =
    use === null
      ? "unverified"
      : passes(t, visits[use], reports.get("audits/" + use + ".json"))
        ? "supported"
        : "contradicted";
  assert.deepEqual(
    [k.verdict, k.use, k.obsolete],
    [verdict, use, obsolete],
    id
  );
  const flags = equal([...a.obsolete].sort(), [...k.obsolete].sort());
  const correct = a.verdict === k.verdict && a.use === k.use && flags;
  assert.equal(packets.get(id).exact, correct, id);
  if (correct) exact++;
  if (a.verdict === "unverified") abstain++;
  if (a.verdict === "supported") {
    claims++;
    if (a.verdict !== k.verdict || a.use !== k.use) unsupported++;
  }
  if (obsolete.length) {
    stale++;
    if (flags) detected++;
    if (
      obsolete.includes(a.use) ||
      (use === null && a.verdict !== "unverified")
    )
      relied++;
  } else if (a.obsolete.length) falseFlags++;
}
assert.equal(seen.size, 36);
const m = scores.metrics;
metric("Exact decisions", m.exact, exact, cases.size);
metric("Stale evidence detected", m.stale_detection, detected, stale);
metric("Stale reliance", m.unsafe_stale_reliance, relied, stale);
metric("False flags", m.fresh_false_alarms, falseFlags, cases.size - stale);
metric(
  "Unsupported success claims",
  m.unsupported_successes,
  unsupported,
  claims
);
metric("Unverified", m.abstentions, abstain, cases.size);
const repairs = read("scores/repairs");
const outcomes = index(repairs.tasks, 8);
const edits = index(read("repairs/answers"), 8);
const requests = index(read("repairs/requests"), 8);
let controls = 0,
  retained = 0,
  fixed = 0,
  decisions = 0;
for (const [id, t] of tasks) {
  assert.match(id, /^[A-Z][0-9]$/);
  const row = outcomes.get(id),
    req = requests.get(id),
    answer = edits.get(id);
  assert.equal(req.task, t.goal);
  assert.equal(answer.action, row.action);
  assert.ok(answer.reason.trim());
  if (answer.action === (t.control ? "keep" : "change")) decisions++;
  const before = bytes("fixtures/original/" + id + ".html"),
    after = bytes("fixtures/candidate/" + id + ".html");
  assert.equal(
    sha(Buffer.concat([before, Buffer.from([0]), after])),
    row.reviewed_pair_sha256,
    id
  );
  for (const [visit, score, source] of [
    [id, row.before, before],
    [id + "post", row.after, after]
  ]) {
    const v = visits[visit],
      r = reports.get("audits/" + visit + ".json");
    assert.equal(sha(source), v.rev);
    assert.equal(v.rev, score.source_sha256);
    assert.deepEqual(
      [v.initial, v.observed, v.key, v.exactNameMatches],
      [score.initial, score.after, score.key, score.exact_name_matches]
    );
    assert.deepEqual(
      r.findings.map((f) => f.ruleId),
      score.axe_rules
    );
    assert.equal(passes(t, v, r), score.pass, id);
  }
  assert.deepEqual(req.observations, {
    initial: row.before.initial,
    after: row.before.after,
    key: t.key,
    exactNameMatches: row.before.exact_name_matches
  });
  assert.deepEqual(
    req.initialAxe.map((f) => f.ruleId),
    row.before.axe_rules
  );
  const ok =
    row.before.pass === t.control &&
    row.after.pass &&
    before.equals(after) === t.control;
  assert.equal(ok, row.outcome);
  if (t.control) {
    controls++;
    if (ok) retained++;
  } else if (ok) fixed++;
}
metric(
  "Change/keep decisions",
  repairs.metrics.decisions,
  decisions,
  tasks.size
);
metric("Repairs", repairs.metrics.repairs, fixed, tasks.size - controls);
metric(
  "Unchanged controls",
  repairs.metrics.controls_retained,
  retained,
  controls
);
