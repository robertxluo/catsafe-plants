# Load the brief

Resolve the input as an explicit path, a unique spec name using project
conventions, or an inline description. Clarify missing paths, ambiguous
matches or absent input. Preserve the original source and distinguish
confirmed requirements from examples, proposals and assumptions.

Check existing decisions, affected behavior and dependencies for conflicts.
Resolve routine details from the project. Ask before finalizing when an
unresolved choice materially affects behavior, data, scope or acceptance.
State the decision needed and its consequence.

Check the target workspace for active work, including paused and unstarted
briefs. Never overwrite an occupied file, replace active scope or reset
progress without explicit authorization. Recheck after switching workspaces.

## What the brief must establish

- Name, source, initial status and the observable outcome for the user.
- Independent, testable criteria. Identify behavior to preserve, relevant
  failure cases and explicit exclusions. For a fix, capture the reproduction,
  actual result and expected result.
- An ordered plan linking each step to a criterion. Identify prerequisites,
  approval points and dependencies that can block implementation.
- How to prove each criterion and what result to expect. Identify the primary
  workflow, its highest-risk failure paths and which existing tests cover
  them. Plan for gaps. Separate project checks from delivery requirements.
- Constraints, assumptions, unresolved issues and the comparison baseline
  (branch and base revision when applicable).

Keep the brief proportional to the task. Before handing off, confirm it
reflects the source, every criterion has a way to verify it, checks are
initially open, and no placeholder or unresolved blocker hides a requirement.
Preserve prior history. Report the goal, criteria and blockers. Load alone
changes only the brief.
