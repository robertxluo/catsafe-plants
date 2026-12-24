---
name: feature
description: Plan, implement, verify and deliver a feature or bug fix. Use for feature load, start, test, review, explain and complete requests.
---

# Feature workflow

Read the linked instructions as you enter each action. For `feature` alone,
report the current state and available actions without editing. For a named
action, stop after that action unless the user requested more.

- [load](actions/load.md) — turn a spec or request into a testable brief.
- [start](actions/start.md) — implement or resume the approved scope.
- [test](actions/test.md) — exercise the feature and record evidence.
- [review](actions/review.md) — assess each criterion and decide readiness.
- [explain](actions/explain.md) — trace behavior and changes without editing.
- [complete](actions/complete.md) — perform and confirm authorized delivery.

For an implementation request, continue from the first unfinished action
through review. Respect earlier stopping points. On failure, keep the work
in progress, fix in-scope causes and repeat test and review. Continue
independent work when blocked. Proceed to completion only when requested.

For a request limited to testing or review, including both together, report
failures and keep the work in progress. That request alone does not authorize
fixing the implementation, changing build settings or delivering the work.

## Project rules and state

Use the instructions, tooling and delivery policy of the affected project
or component. Respect pause instructions, approval limits and unrelated
changes. Follow workspace and branch requirements before writing. Git is
optional. Never infer permission for external actions from available tools.

Use the project's designated brief, template and status names. Preserve its
structure, comments and history. Without a convention, use one local
`.feature/<name>.md` per feature at the workspace root. Create it on load,
locate it by scope on resume and report its path. Keep these working notes
out of commits and published artifacts unless explicitly included. If files
are disallowed or the user requests chat only, provide a self-contained
brief in the conversation.

Record decisions and progress at meaningful milestones and before handoff.
Include the source, baseline, work done, verification results, blockers and
next unfinished step. Keep secrets and sensitive data out of the record.

Use local equivalents of `Not Started` → `In Progress` → `Ready`. Test and
review require a defined scope and implementation. Only review grants
readiness. Check criteria only with current implementation and verification
evidence. Reopen affected items when the evidence changes.
Record delivery separately from readiness. Follow the project's rules for
archiving completed work.
