# Start or resume implementation

Require a matching brief with a concrete goal, criteria, plan and verification.
Respect explicit pauses and approval gates. Inspect the workspace, existing
edits and comparison baseline before changing anything. Use the designated
branch or workspace where applicable. Preserve unrelated changes, including
partially staged files.

On resume, locate the branch or workspace that owns the feature and
recheck the brief there. Compare the checkpoint with current files,
staged, unstaged and untracked changes where applicable, and available
verification evidence. Reconcile drift in the brief and invalidate only
affected evidence. Continue from the first real gap without reloading
the feature or repeating work that remains valid.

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

## Keep a rolling checkpoint

Assume the session may end without warning. Keep one concise checkpoint
in the brief so another model can resume without the conversation.
Refresh it after each meaningful slice, material decision, verification
result or new blocker, and before stopping. Before a lengthy operation,
record the current state and intended action. Leave its result pending
until confirmed.

Include the branch or workspace, completed work, remaining criteria,
key files inspected, decisions and approaches ruled out, checks and
results, blockers, unresolved questions and the exact next step.
Replace stale details, preserve valid evidence and History, and keep
secrets out of the brief.

Report the workspace, implemented behavior, remaining criteria, blockers and
next verification step. Implementation alone cannot establish readiness.
