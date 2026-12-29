# Evaluation contract

The [December 2026 workflow pilot](../evals/results/pilot-2026-12-29/README.md)
provides a worked example with separate AI scoring, recorded answers and a
browser regression test. Run `pnpm eval:pilot` after building. The pilot uses
repeated synthetic cases and lacks an exact model build, so it is excluded from
model benchmarking and rankings.

Results are intentionally non-publishable in the initial release. A future
result becomes eligible for publication only after exact prompts, fixture
revision, raw output, provider/model version, date, reports, rubric, and runner
version are committed and reviewed. `review-schema.json` records an independent
check for unnecessary ARIA, removed functionality, hidden content, fabricated
content, and scanner suppression; missing or failed review withholds the
conservative-fix points. See `docs/EVALUATION.md`.
