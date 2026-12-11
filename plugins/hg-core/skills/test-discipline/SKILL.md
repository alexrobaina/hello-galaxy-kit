---
name: test-discipline
description: Tests that actually bite - red first, never weakening a test, exclusions that hide the defect, fixtures that cannot tell right from wrong, mutation checks, tests that read source code, string replaces that miss, concurrency and flaky ordering. Use when writing, changing, skipping or deleting tests, adding test exclusions or fixtures, fixing a failing test, writing a regression test for a bug, or when a test passes and you are about to trust it.
---

# Test discipline

A green test is a claim. The failures this prevents all end the same way: the defect ships with a passing test that says it is covered, and nobody looks again. Agents make it worse by "fixing" tests instead of code. Each rule below is a way a real test went green while the bug was alive.

## Rules

1. **A bug gets a failing test first.** Write the test, watch it go red for the reported reason, then fix the code. *Detect:* a fix commit that adds a test you never ran against the old code.

2. **Never weaken a test to make it pass.** Do not remove `expect(`/`assert`, loosen an exact value to `toBeDefined()`/`toBeTruthy()`, add `.skip`/`.only`/`xit`, widen a tolerance, or copy the current output into the expected value. If the test is wrong, explain why and ask first. *Detect:* the diff removes assertions or edits expected values in the same commit that changes the code under test.

3. **An exclusion must not hide the row that causes the defect.** Before excluding rows or cases, ask: is this part of the operation I am pinning? Sum the range a human would actually select. Example: "no money column counts twice" passed while a spreadsheet tripled revenue, because it skipped the interleaved subtotal rows, which were exactly the extra ones. A footer separated by a blank row and outside the filter can be excluded; a subtotal between detail rows cannot. Also assert the value of the TOTAL row itself, not only the column sum that skips it.

4. **Mutate before you trust a new test.** Break the code on purpose (drop a term, invert a branch, skip a record), confirm the test goes red, revert, and check `git diff` is clean. Tests that survive their mutation have no teeth. In one audit, 3 of 20 mutations passed.

5. **Pick fixtures where right and plausibly-wrong give different answers.** Colliding fixtures make both versions pass:
   - one sale of an item cannot tell "sum unit prices" from "take the first": use two;
   - a zero payment cannot tell "accrued" from "accrued + paid": use a non-zero one;
   - a full list cannot tell "frozen total" from "sum of what is shown": truncate it;
   - equal weights cannot tell "remainder to the last row" from "to the heaviest";
   - same-sign quantity and cost cannot tell which branch caught a return: cross the signs.
   Add a "scenario is not trivial" guard: every conservation law passes when everything is zero.

6. **Fixtures must have the producer's real shape.** A test fed `"2026-01-05"` passed while the producer emitted a full ISO instant that the parser rejected, so a whole date column became text. Build fixtures from what the producer actually returns, or call the producer.

7. **Tests that read source code cannot see dead code.** A test that greps a file for strings proves wiring, not behavior: `if (false) { ... }` still contains the string, and a name in an `import` line matches after the element is deleted. Extract every decision (where to redirect, which price, which role passes) into a pure function and test it by calling it. Keep source tests only for "the page still delegates". Match `<Component` rather than `Component`, and strip comments before matching (the searched string can live in your own comment).

8. **A string replace that does not match does not fail.** Scripted edits (`str.replace`, `sed`) return the input unchanged. Assert the pattern exists before replacing, then grep every surface afterwards (screen, mobile, PDF, export), not only the one with a test. When one literal lives in several places, move it to a shared constant.

9. **Concurrency tests need a deterministic barrier.** Firing two calls with `Promise.allSettled` usually serializes by scheduling and passes with the race still present. Use a barrier that releases both before the lock is taken (releasing after the lock deadlocks the correct version). Assert invariants (no gaps in the chain), not one scheduler-dependent order.

10. **A test that passes alone and fails in the suite is measuring the clock or shared state.** Use explicit timestamps, unique fixture keys per test, and a unique tie-breaker in every sort.

11. **A test nobody runs does not exist.** Check whether CI runs tests at all; database-backed suites often run only by hand. Run them yourself before calling something covered. If a pre-commit hook fails for environment reasons (PATH, missing binary), fix the environment; never `--no-verify`.

## Checks before calling it done
- [ ] The new or changed test was red against the broken code, or against a deliberate mutation.
- [ ] No assertion, expected value or exclusion was loosened without the user's OK.
- [ ] Fixtures distinguish the correct implementation from the likely wrong one, and have the producer's real shape.
- [ ] Decisions are tested through pure functions, not by grepping source.
- [ ] Every surface the change touches was checked, not only the tested one.
- [ ] The suites that cover this code actually ran (including slow or database ones).
