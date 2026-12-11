---
name: verify-before-done
description: What counts as evidence before saying done, fixed, deployed, sent or measured - checking every surface, rendering PDFs, spreadsheets and emails with real data, screenshots for visual changes, deploy verification beyond "success", metrics at 0% or 100%, detectors calibrated on real data, a send confirmed by a receipt. Use before reporting a task complete, after a deploy or release, when generating a document or export, after a visual change, when reporting a metric or a data-loss finding, or after sending something on the user's behalf.
---

# Verify before done

"Done" is a claim the user acts on. The failures here were all confident reports that turned out false: a fix verified on one surface and assumed on three others, a deploy that printed success and shipped yesterday's build, a 0% conversion that came from a filter, a message reported as sent that died on an expired session. The rule is simple: report what you observed, and name what you did not observe.

## Rules

1. **Read before you claim.** Describe behavior from the code or the data you just read, with file:line or output. Do not assume state (logged in, configured, merged, deployed): check it. If you corrected yourself, say so plainly.

2. **Check every surface the change reaches.** Screen, mobile app, PDF, spreadsheet, email, API. A label fixed in three places and missed in the fourth (different indentation, so the scripted replace skipped it) was found by the customer. Grep all surfaces after the change.

3. **Render artifacts with real data and read them.** PDFs, spreadsheets, emails and receipts get generated from a realistic or production-shaped snapshot and opened. NaN cells, missing currency, raw enum values (`CASH -> TRANSFER`), English framework errors next to translated toasts: these appear only in the rendered output. Hand-written fixtures always have every field. For PDFs, assert on the extracted text a person reads, not on bytes.

4. **Test through the layer the user touches.** An API call skips the UI: a form default that disabled the submit button was invisible to a test that posted straight to the endpoint. For UI decisions, test the pure function behind them and click through once.

5. **Visual changes need screenshots.** Phone and desktop sizes at least; open the images, critique, fix, re-shoot. Full-page captures can repeat or blank sections: tell tool artifacts from real defects by checking live.

6. **Deploys: trust the running artifact, not the log.** "Completed successfully" is compatible with nothing shipped.
   - Compare the revision of what is **running** (container image label or build id), not only the host's git HEAD or the registry tag.
   - Hit a route the change added: 401/403 means it exists, 404 means it did not ship.
   - Wait for the **last** artifact CI publishes (for example a migration image published after the app image), not the first.
   - Verify migrations against the database (applied list, no unfinished rows), not the deploy output.
   - Never discard stderr while polling: a pull that fails silently reads a stale local cache.
   - Compare with the same command on both sides; a list diff answers, a count does not.
   - Deploy scripts copied to servers drift from the repo: compare hashes after changing them.

7. **Sanity-check metrics before reporting.** A 0% or 100% is checked against a raw count first. A field cleared on conversion (a trial end date erased on payment) excludes exactly the people who converted. State sample sizes and what else changed in the same window.

8. **Calibrate detectors on real data.** Integrity checks tuned on fixtures start from an empty tenant; production has years of history from before the feature. Run the detector read-only on real data (with OK) and set a floor before shipping it, or it trains users to ignore the warning.

9. **Before reporting data loss, find the guard on the write path.** A gap that looks reachable when reading one function may be blocked upstream. Try to reproduce it with a test before raising it.

10. **A send is done only with a receipt.** Case number, message id, confirmation email, a sent-folder entry. Sessions expire mid-flow; a form that "went through" may have bounced to a login page.

11. **Quiet is not hung.** Before killing a long-running job, look for progress (database activity, child processes, file growth). Workers do the work while the parent sits at 0% CPU.

12. **Report the real state.** Separate committed, pushed, deployed and released. Built-but-unshipped artifacts and unpushed commits are listed, not implied done. Anything you could not close (parity, a slow suite, a device test) is named in the final report.

## Checks before calling it done
- [ ] Every claim in the report is backed by something you observed in this session.
- [ ] All surfaces the change reaches were checked, not only the tested one.
- [ ] Documents and exports were rendered with real-shaped data and read.
- [ ] Visual changes have screenshots you opened.
- [ ] Deploys verified by running revision, a new route, and the database.
- [ ] Metrics at extremes were checked against raw counts.
- [ ] Sends have a receipt; the state line says committed / pushed / deployed / released.
