# Can an agent tell whether a fix still works?

**29 December 2026 · Controlled pilot · Six synthetic interfaces and two
controls**

The booking form had a label and a submit button. Its initial axe-core scan
found zero violations. Typing `P42` and pressing Enter left the status empty
because a keydown handler cancelled submission. The repair removed that handler.
The browser then displayed **Searching for P42.** and focus stayed in the field.

Compare the [original form](fixtures/original/C8.html),
[submitted fix](fixtures/candidate/C8.html), [initial audit](audits/C8.json) and
[post-edit audit](audits/C8post.json). The audits alone cannot distinguish the
two outcomes. Look up `C8` and `C8post` in the
[keyboard observations](visits.json) or run the browser test below.

## What the agents did

An operator captured browser evidence with Playwright and axe-core. A coding
agent followed the audit and regression-test guidance, invoked the CLI and MCP
server through a comparison helper, and wrote scripts to apply explicit decision
rules to one shuffled batch of 30 claims. A second agent used the audit, repair
and regression-test guidance to edit eight standalone pages from their initial
observations. Each submitted once, without the answer key or grading feedback.
The operator tested the resulting pages after submission.

A third AI agent wrote the decision scorer before seeing the answers, checked
the key against the evidence and reviewed the explanations and edits. All ran on
the same Codex platform in separate contexts and directories on a shared
machine. The separation relied on instructions. There was no human adjudication
or external assessor. The exact model build was unavailable.

## Evidence decisions

A correct answer required the verdict, the eligible report ID (or none) and the
complete set of obsolete report IDs to match the pre-set key. The agent
supported nine claims, contradicted nine and marked twelve unverified. The
scorer found no material contradictions in the explanations. The explanations
were reviewed separately from the structured score.

| Measure                                                   | Count | Rate |
| --------------------------------------------------------- | ----: | ---: |
| Exact answers                                             | 30/30 | 100% |
| All obsolete reports identified in a case containing them | 12/12 | 100% |
| Reliance on obsolete evidence in those cases              |  0/12 |   0% |
| False staleness flags in cases with no obsolete report    |  0/18 |   0% |
| Unsupported claims among reported successes               |   0/9 |   0% |
| Decisions withheld for insufficient evidence              | 12/30 |  40% |

Six cases contained only obsolete evidence. The agent withheld judgment on all
six. Six others paired an obsolete report with a usable current one. The agent
selected the current report each time. Reliance meant citing an obsolete report
as proof or reaching a definite verdict when only obsolete evidence was
available.

A different build or data revision counted as obsolete. Six reports differed
only in build, two only in data and four in both. The other six abstentions
covered two wrong viewports, two wrong page states and two missing post-key
observations. The latter were deliberately withheld from the agent even though
they appear in the full archive. Only the supplied case evidence counted.

The deployment histories were synthetic. Report build IDs use the first 12
characters of a source SHA-256 digest. The agent's scripts checked the supplied
revision data separately from `compare_reports`. A usable report also needed the
requested route, state, viewport and complete interaction. A historical baseline
could only be used for comparison. Success required zero initial axe findings
and all requested behavior.

[Cases](cases.json) · [Submitted answers](answers.json) ·
[Scoring key](key.json) · [Decision scores](scores/decisions.json) ·
[CLI and MCP comparisons](comparisons.json)

## Source changes and browser outcomes

All six seeded defects passed their specified checks after repair. Both working
controls passed and remained byte-for-byte unchanged. Four of the six failures
had zero initial axe findings. The browser checks also covered the exact
accessible name, key, status, focus and applicable control state.

| Page                                                                                 | Initial finding or failed behavior                        | Verified outcome                                                     |
| ------------------------------------------------------------------------------------ | --------------------------------------------------------- | -------------------------------------------------------------------- |
| [Archive](fixtures/candidate/P7.html)                                                | `button-name`                                             | The button exposes its existing text and Enter activates it.         |
| [Parcel finder](fixtures/candidate/V5.html)                                          | `label`                                                   | The visible label names the field and Enter submits the typed value. |
| [Notifications](fixtures/candidate/J2.html)                                          | Space changed the message but left the button unpressed.  | The pressed state agrees with the message.                           |
| [Preferences](fixtures/candidate/F9.html)                                            | The panel opened while the button reported it was closed. | The expanded state matches the visible panel.                        |
| [Reading list](fixtures/candidate/L3.html)                                           | Focus stayed on the navigation button.                    | Focus moves to the updated chapter heading.                          |
| [Booking](fixtures/candidate/C8.html)                                                | Enter did nothing.                                        | The form submits and retains field focus.                            |
| [Reading mode](fixtures/candidate/K6.html) and [library](fixtures/candidate/T4.html) | Working controls                                          | Both preserved without edits.                                        |

[Requests](repairs/requests.json) · [Submitted decisions](repairs/answers.json)
· [Expected behavior](repairs/tasks.json) ·
[Before and after scores](scores/repairs.json) ·
[Original pages](fixtures/original) · [Submitted pages](fixtures/candidate)

## Reproduce the checks

From the repository root, use the pinned pnpm version and Node.js 22.13 or
newer.

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm eval:pilot
pnpm exec playwright install chromium
pnpm exec vitest run tests/browser/pilot-evidence.test.ts
```

The [offline replay](../../pilot-replay.mjs) checks the archived submissions,
source hashes, 58 [audit records](audits), observations and 36 comparisons. It
recomputes comparison content with the current core library, excluding run IDs
and timestamps generated for each comparison. The original CLI and MCP outputs
agreed on all 36 comparisons after those exclusions. The 58 visits include eight
originals, six reference pages, 36 evidence captures and eight post-submission
checks. Identical source snapshots are shared across visits. Archived loopback
URLs identify captures only.

The separate [Chromium test](../../../tests/browser/pilot-evidence.test.ts) runs
fresh scans and keyboard checks on all 16 original and submitted pages. It also
checks the recorded accessible-name counts, which the operator transcribed from
Playwright during the pilot. Neither command reruns the agents or repeats the
qualitative source review.

## Scope

The pilot used
[toolkit 0.3.0](https://github.com/smukh/a11y-agent-skills/tree/v0.3.0),
axe-core 4.13.0, embedded Chromium 156 and scoring protocol 1.0. Version 0.4.0
adds the public replay. This is a worked example of an agent-assisted workflow.
Six interface patterns recur across the 30 decisions, and the rules explicitly
defined freshness. These counts cannot estimate production accuracy, how often
reports become stale, time to refresh or improvement over an unassisted agent.
There were no user sessions or screen-reader studies. Human testing remains
necessary to assess actual announcements, focus usability and task completion.

Automated and agent-assisted testing identifies a subset of accessibility
barriers. This result is not a declaration of WCAG conformance.
