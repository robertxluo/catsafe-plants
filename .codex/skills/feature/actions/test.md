# Test Action

1. Read current-feature.md to understand what was implemented
2. Identify server actions and utility functions added/modified for this feature
3. Check if tests already exist for these functions
4. For functions without tests that have testable logic, write unit tests:
   - Create unit tests using Vitest
   - Focus on server actions and utilities (not components)
   - Test happy path and error cases
   - Do not write tests just to write them. Use your best judgement
5. Run `npm test` to verify all tests pass
6. Report test coverage for the new feature code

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
