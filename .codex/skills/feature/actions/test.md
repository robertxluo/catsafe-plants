# Test the feature

For verification alone, limit edits to the brief and relevant tests unless
the user requests read-only inspection. Report product or packaging defects
for remediation. During an implementation task, fix them outside this action
and repeat verification and review.

Derive the actual commands, working directories and prerequisites from local
instructions, task definitions, test conventions and CI. Respect required
prechecks and their order. Run the full required baseline for initial
verification, including applicable static checks, suites and builds.

## Regression coverage

For changed behavior, require repeatable automated tests in the project's
suite for the primary workflow and its highest-risk failure paths wherever
the project supports them. Reuse adequate tests and add or extend missing
cases within the authorized scope. For fixes, reproduce the defect with the
test when feasible and confirm the same case passes after the fix.

Choose the smallest test that exercises the affected boundary. For changed
UI interactions, drive the controls and assert visible outcomes when the
project supports UI tests. For persistent changes, read back the saved
result. On failure, assert relevant recovery behavior and what must remain
unchanged. Run the tests and confirm the intended cases actually executed.

If a path lacks suitable automation, document the limitation, a reproducible
alternative check, its result and residual risk. Use available automation
for the parts it can cover. A one-off check cannot replace supported
regression tests. If the runner is blocked, keep the required check open.

## Prove the behavior

- Map each criterion to its checks, expected results and relevant test cases.
- Exercise the primary workflow through its real interface. Check relevant
  boundaries, invalid inputs, failure and recovery, and nearby behavior that
  must remain unchanged. Verify built output when packaging affects delivery.
- For changed web flows, exercise a real browser, affected viewport sizes,
  keyboard interaction and visible states. Inspect relevant runtime errors.
  For services or data changes, check applicable permissions, persistence,
  retries and compatibility using safe test data.
- Distinguish simulated, local and live evidence. A passing unit test cannot
  stand in for a required integration check.

## After changes

Follow project revalidation rules. If unspecified, compare the edits since
verification separately from the whole feature and choose checks by impact.

| Impact | Evidence to refresh |
| --- | --- |
| Documentation with no effect on output | Validate the affected documents and links. |
| Demonstrably equivalent edits | Prove equivalence before reusing unaffected results. |
| Bounded behavior change | Rerun targeted tests and affected flows. Rebuild if production output could change. |
| Shared dependencies, persistence, permissions, build infrastructure or uncertain reach | Repeat the full baseline and applicable end-to-end checks. |

Record the impact, commands, environment, expected and actual results,
and why any reused evidence still applies. Record failures, skipped checks
and missing prerequisites. Keep affected items open until proved. Never
weaken a requirement to pass. Report what changed, what passed and what
still needs verification.
