# Complete the feature

Use the user's explicit request and the project's definition of completion.
Honor narrower instructions. Without an authorized delivery sequence,
provide a verified handoff and leave the workspace intact. Readiness alone
never authorizes committing, publishing, merging, deploying or deleting.

## Verify before acting

- Confirm the matching brief has passed review, every criterion and applicable
  check is satisfied, and no blocker remains. Compare the exact deliverable
  with the reviewed work, including changes made after review.
- Inspect the workspace and intended destination. For Git, verify branch,
  base, outgoing commits, index, unstaged and untracked files. Preserve
  unrelated work throughout, including changes already staged.
- Check required approvals, release prerequisites and any automatic effects
  of the proposed operation. Stop before a step that exceeds authorization.

If evidence is missing or stale, the target is wrong or changes cannot be
safely separated, stop before staging or delivery. Report the exact gap and
the testing or review needed. Never edit a checkbox or status to bypass a gate.

## Deliver and verify

Follow the authorized sequence. Stage only intended changes when applicable.
Inspect the final source changes for omitted regression tests.
Confirm each result at its destination before
dependent operations. Separate submitted, integrated, published and deployed
states. Check required CI, installed artifacts or live behavior when those
are part of the requested outcome.

Archive or reset the brief only at the project's confirmed completion point.
Preserve earlier history. Before authorized branch cleanup, verify the work
is retained at the intended destination. Never force through a conflict.

## Recover and report

On failure or interruption, preserve recoverable work. Before retrying,
inspect local and destination state, including any completed history update.
If the brief has already been reset, verify the reviewed snapshot and
completion record for the original task.
Resume at the first unconfirmed step without duplicating commits, releases
or records. If an earlier operation may have succeeded, reconcile its result
before repeating it. Stop when the outcome cannot be determined safely.

Report what was delivered and where, relevant identifiers, verification
results, history and cleanup outcomes, and any pending approvals or failures.
Give the next safe step when delivery is incomplete.
