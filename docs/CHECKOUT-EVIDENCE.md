# Can the agent still say the fix works?

A discount field looked the same before and after a one-line change. In the
first version, a keyboard user could apply a code, but the browser exposed an
unnamed textbox. Associating the existing text with the input gave it the name
“Discount code” and preserved submission. Two later variants passed the same
automated scan while failing the agreed task.

This is a worked example from one agent-assisted development session on a
purpose-built local form. The agent created the variants and knew the expected
answers. It is unsuitable for estimating model accuracy, production reliability
or the prevalence of stale evidence.

## How the evidence was collected

A coding agent used the repository's audit and repair guidance to inspect a
synthetic checkout, edit its source, and exercise the form with Playwright
locators in an embedded Chromium browser. A local harness ran axe-core 4.13.0 in
the page and passed the results through the core normalizer. The agent used a
Node client to call the 0.2.0 MCP server's `compare_reports` over stdio and ran
CLI `compare` on the same JSON inputs. Both adapters use the same core. Their
agreement checks consistency. Both can repeat the same mistake.

The captured scans used Chromium 156 as reported by its user agent, a 1280 × 720
viewport, no login, route `/checkout` and state `checkout-ready`. Scans ran on
initial load, before interaction. The agent separately checked the textbox by
role and exact name, entered `SAVE10`, pressed Enter in the field and read the
status. A generic textbox locator allowed the task to continue even when the
name was missing. No screen reader was used.

[Source revision](https://github.com/smukh/a11y-agent-skills/tree/8bc24f049734c607e23bd3955700fd4858649614)
· [Captured sources, audits and run IDs](../evals/results/checkout-2026-12-29/)
· [Browser regression test](../tests/browser/checkout-evidence.test.ts)

## What the browser showed

| Source                                                                          | Initial axe findings | Exact name found | Result of Enter with SAVE10 |
| ------------------------------------------------------------------------------- | -------------------: | ---------------- | --------------------------- |
| [A](../evals/results/checkout-2026-12-29/A.html) Original                       |   1 critical `label` | No               | 10% discount applied.       |
| [B](../evals/results/checkout-2026-12-29/B.html) Native label                   |                    0 | Yes              | 10% discount applied.       |
| [C](../evals/results/checkout-2026-12-29/C.html) Label removed again            |   1 critical `label` | No               | 10% discount applied.       |
| [D](../evals/results/checkout-2026-12-29/D.html) Valid code rejected            |                    0 | Yes              | Code not recognized.        |
| [E](../evals/results/checkout-2026-12-29/E.html) Enter intercepted in the field |                    0 | Yes              | No status change            |

The table records the agent's browser observations. The JSON audits capture the
initial states only. A and its repeat produced the same fingerprint on
`#discount`. The repair changed one line.

```diff
- <span>Discount code</span>
+ <label for="discount">Discount code</label>
```

B resolved the target with no new findings. It also rejected `NOPE` and then
accepted `SAVE10`. In E, Tab followed by Enter on Apply still worked. This was a
regression in the field's Enter shortcut. It would be inaccurate to claim the
entire form was keyboard inaccessible. Restoring B recovered the named control
and successful field submission.

## When a valid report becomes stale

With C deployed locally at the same URL, the agent deliberately replayed the
saved A → B comparison. Both tools still reported one resolution. That answer
was correct for those files. Neither tool was asked to fetch C. The example host
compared the source hash recorded with B against the file now served, flagged
the mismatch, and withheld a current success claim. A fresh scan of C found the
original fingerprint again. This was one deliberately induced stale replay. It
gives no estimate of staleness over time.

The hash check is part of this example, outside the shipped comparison API. For
a deployed application, bind evidence to the actual build and relevant data or
feature flags, then recheck the route, state witness, login mode, viewport,
engine and scope. A matching hash alone cannot establish runtime state. If
provenance or reproduction is missing, report “unverified” and capture fresh
evidence. Use `verify_repair` for fresh fingerprint verification and pair it
with the task assertion. This session used saved-report comparison and a
separate browser replay.

## Reproduce the checks

After the README source setup, run these commands from the repository root.

```sh
pnpm eval:checkout
pnpm exec vitest run tests/browser/checkout-evidence.test.ts
```

The first command checks source hashes, run IDs, findings and six paired CLI/MCP
comparisons. The stale replay must print `STALE`. The second starts a loopback
server, rescans the five frozen files using Playwright and checks the form
behavior. It expects the seeded defects. Neither command invokes an LLM. Keep
the frozen files unchanged so the recorded hashes continue to match.

## Scope

These are synthetic fixtures. The regression skill guides test design.
Playwright checks the observed behavior. The automated replay makes no claim
about model accuracy, production usage or screen-reader announcements. See the
[evaluation contract](../evals/README.md) for evidence requirements.

> Automated and agent-assisted testing identifies a subset of accessibility
> barriers. This result is not a declaration of WCAG conformance.
