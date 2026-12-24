# Review the feature

Run required pre-review checks. Only the brief may be updated during review.
If a fix is authorized, record the finding first, return to implementation
and repeat testing and review on the changed work.

Inspect the full change from its starting point. For Git, include branch
commits, staged, unstaged and untracked files. Otherwise use available
snapshots and the implementation. Disclose comparison limits. Identify
unrelated edits, unexplained dependencies and unapproved scope.

## Challenge the implementation

For each criterion, trace the user action or input to the observable result.
Cite the implementation and the check that exercised it. Look for cases the
tests would miss. Inspect relevant risks in the affected path.

- **Regression coverage** — verify the [required cases](test.md#regression-coverage)
  actually ran and would fail if the behavior broke. Check any limits on
  automation against project capabilities and inspect the alternative evidence.
  Missing supported coverage or unrun required tests block readiness.
- **Correctness** — regressions, boundary values, stale state, concurrent
  operations, compatibility and recovery from partial failures.
- **Security and privacy** — trust boundaries, authorization, validation
  and unintended exposure through output, logs or storage.
- **Usability and accessibility** — error feedback, keyboard access,
  semantics, contrast and responsive layouts.
- **Performance** — repeated work, unbounded growth, expensive I/O or
  regressions under realistic load. Measure material concerns when feasible.

After remediation, inspect the follow-up changes separately. Check the impact
assessment, reruns and reused results against the [test rules](test.md) and
local policy. Reopen any item whose evidence no longer holds. Reading code
alone cannot prove runtime behavior.

## Verdict

Record findings in severity order with precise locations, impact and the
needed correction. Separate blockers from optional improvements. Give a
concise result for every criterion, including missing or reused evidence.

Grant readiness only when every criterion is fully met, all applicable checks
passed on the reviewed work, scope is approved and no blocker remains. Record
what was reviewed, including the revision and any uncommitted changes or an
equivalent snapshot. Otherwise keep work in progress. End with the project
verdict or use `Ready` or `Needs Changes`.
