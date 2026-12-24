# Start or resume implementation

Require a matching brief with a concrete goal, criteria, plan and verification.
Respect explicit pauses and approval gates. Inspect the workspace, existing
edits and comparison baseline before changing anything. Use the designated
branch or workspace where applicable. Preserve unrelated changes, including
partially staged files.

On resume, compare the saved checkpoint with actual files, pending changes
and completed checks. Identify any drift and invalidate affected evidence.
Continue from the first real gap without reloading or repeating finished work.

## Implement the outcome

Trace the affected entry points, dependencies, data and consumers. Identify
compatibility or migration risks before changing shared behavior. For a fix,
reproduce the failure when feasible. Set the brief in progress before editing
the implementation.

Follow the plan's dependencies. Adapt routine implementation details to
existing patterns. Cover the whole path users rely on, including relevant
error handling, integration, tests and documentation. Keep every change
traceable to a criterion. Record material decisions and obtain approval for
scope changes before acting.

For changed behavior, build [regression coverage](test.md#regression-coverage)
alongside the implementation. On resume, check that the tests are still
present and exercise the current behavior.

Check each meaningful slice as you go. If blocked, try other approaches
within scope and continue independent work. Preserve a recoverable state.
Report the workspace, implemented behavior, remaining criteria, blockers and
next verification step. Implementation alone cannot establish readiness.
