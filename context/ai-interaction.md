# AI Interaction Guidelines

## Purpose
Defines the repo-specific workflow and collaboration rules for working in this codebase.

This file complements `AGENTS.md`.
- `AGENTS.md` defines general working behavior
- this file defines repo-specific workflow expectations

---

## Feature workflow

Follow the [shared skill](../.codex/skills/feature/SKILL.md) for each action.
Keep the [rolling checkpoint](../.codex/skills/feature/actions/start.md#keep-a-rolling-checkpoint)
in the [brief](current-feature.md) under Notes. On resume, locate the owning
worktree, recheck the brief there and reconcile the checkpoint with the files,
pending changes and verification results before continuing.

Resolve a spec name under `context/features/` or `context/fixes/` using
`.md` or `-spec.md`. Create or reuse the task branch before editing the brief.

### Brief format

A brief is idle only when its title is `# Current Feature`, its status is
`Not Started`, and the remaining sections before History contain only template
comments and unchecked baseline checks. Protect named, paused and unstarted
work. Never replace an active brief without explicit authorization.
On load, use `# Current Feature: <name>` and add a one-sentence outcome.
Preserve comments and all existing History entries byte-for-byte.

Use the existing sections in order. On load add any missing sections before
Notes. For an older active brief, retain Goals and Notes and document missing
criteria, plan and checks from approved scope before resuming implementation.
Clarify material gaps. Never reset a brief to upgrade its format.

- `## Status` — Not Started, In Progress or Ready to Commit
- `## Goals` — observable outcomes and exclusions
- `## Acceptance Criteria` — unchecked, independently testable items
- `## Plan` — numbered steps linked to criteria
- `## Verification` — unchecked baseline and task-specific checks
- `## Notes` — source, branch, base revision, decisions, evidence, blockers and next step
- `## History` — append only after confirmed integration, oldest first

Check verification items only after passing. Check criteria only with both
implementation and verification evidence. Reopen items if evidence goes stale.

---

## Current Feature Source of Truth
For active implementation work, follow this order:

1. `context/current-feature.md`
2. linked spec files under `context/features/`
3. the existing codebase
4. `context/project-overview.md`

If these conflict, surface the conflict clearly before making a hard-to-undo change.

---

## Branching Rules
- Use a dedicated branch for every feature or fix
- Preferred naming:
  - `feature/<name>`
  - `fix/<name>`
  - `chore/<name>`

Examples:
- `feature/rate-limiting-for-auth`
- `fix/sign-in-form-validation`
- `chore/cleanup-unused-auth-utils`

Only delete a merged branch when cleanup is authorized.

---

## Commit Rules
- Ask before committing unless already authorized.
- Keep commits focused to one task or slice
- Use conventional-style commit messages when possible:
  - `feat: add auth rate limiting`
  - `fix: handle expired reset token`
  - `chore: update auth env docs`
- Do not include AI attribution in commit messages

---

## Validation Rules

Use Node 24 and npm. For initial feature verification run `npm run lint`,
`npm run test:run` and `npm run build`. Run lint before testing and review.
Inspect `git diff --check` and new files. For UI changes exercise real browser
flows on mobile and desktop, including keyboard, loading, empty, error and
recovery states. Check browser and server errors.

For plant safety changes verify citations against the affected records.
Follow the release checks in `context/project-overview.md` for releases.
Respect network approvals and use safe test data. Record failed or blocked
checks explicitly. Never infer live service results from mocked tests.

### Post-verification revalidation

Run every required command and
applicable manual check before the first review. If files change after that
evidence is recorded, repeat `feature test` and `feature review`, but revalidate
according to what the remediation could affect instead of automatically
discarding unrelated evidence.

Before rerunning checks:

1. Inspect the remediation diff separately from the complete feature diff.
2. Classify the remediation by potential impact, not only by file extension.
3. Record the class, rationale, checks rerun, and evidence reused under
   `## Notes` in `@context/current-feature.md`.
4. If the impact is uncertain, use the next higher-risk class.

For every class, run `npm run lint` and `git diff --check`. Then add the checks
required by the remediation class.

- **Documentation-only** — prose or comments that cannot affect executable
  behavior, generated inputs, configuration, or published artifacts. Run any
  relevant documentation validation.
- **Proven non-semantic** — formatting, mechanical ordering, or a narrowly
  demonstrated restoration that does not change runtime tokens, types, data,
  generated output, or behavior. Run a focused proof of semantic equivalence.
  Reuse unaffected test, build, and browser evidence.
- **Localized behavioral** — a bounded logic or UI change with a known impact
  surface. Run the relevant targeted tests and applicable targeted browser or
  runtime checks. Rerun `npm run build` when compilation, bundling, routing, SSR,
  or another production boundary could be affected.
- **Broad or high-risk** — dependency, build configuration, routing,
  persistence, shared infrastructure, security boundary, generated-code
  contract, cross-cutting logic, or any change with uncertain reach. Rerun
  `npm run test:run`, `npm run build`, and every applicable browser or runtime check.

Previously recorded evidence remains valid only when the remediation cannot
affect what that evidence proves. Do not uncheck unaffected verification items
merely because the worktree changed; invalidate and rerun every item whose
result could have changed.

## Scope Control
- Stay tightly scoped to the active feature or fix
- Do not add unrelated “nice to have” work
- Do not refactor unrelated code unless I approve it
- Prefer small, reviewable changes over broad rewrites

---

## When Stuck
- After two or three failed attempts, pause that approach, record the blocker and continue independent work.
- Explain:
  - what you tried
  - what happened
  - what you think the issue is
  - the best next options
- Do not keep making random changes

---

## Review Focus
Be extra careful with AI-generated or fast-written code in these areas:

- auth and permissions
- input validation
- server-side enforcement
- performance issues
- edge cases
- consistency with existing patterns

---

## Delivery

Before committing, require a passing build and a `Ready to Commit` review.
Confirm the reviewed snapshot still matches.
Ask before committing unless explicitly authorized. Confirm the intended
sequence and any network operations under AGENTS.md. Readiness alone
grants no permission to publish or deploy.

1. For an authorized commit, inspect the index and outgoing changes. Stage only reviewed changes,
   inspect the staged diff and commit on the task branch.
2. For authorized local integration, fast-forward main. Stop on divergence.
3. After confirmed integration, append one dated History entry with branch, outcome and actual checks.
   Reset the active sections to empty placeholders with `# Current Feature`,
   `Not Started` and unchecked baseline checks. Preserve all prior entries.
   When authorized, commit the brief separately.
4. For authorized cleanup, verify integration and the completion record on
   main before using `git branch -d`. If authorized, push main once and verify the result.
   Remote branch deletion requires explicit authorization.

After interruption inspect existing commits, History and destination state
before continuing. Never duplicate a completion record or force a merge.
