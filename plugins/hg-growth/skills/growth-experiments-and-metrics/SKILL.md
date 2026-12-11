---
name: growth-experiments-and-metrics
description: How to read a growth funnel and run growth experiments without fooling yourself - which trial signals predict payment, suspicious 0 % / 100 % metrics, fields cleared on conversion, signup attribution and channel tracking, ad spend in acquisition cost, ad conversions that undercount, reviewing ad platforms without a connector, and running one-change experiments. Use when analyzing signups, trials, activation, churn or conversion, building a lead score or CRM alerts, changing trial length or pricing as an experiment, reviewing Google Ads or Meta Ads results, computing CAC, or writing SQL for funnel metrics.
---

# Growth experiments and metrics

Funnel numbers lie in quiet ways: a filter that excludes exactly the people who converted, a "signal" that is just curiosity, an ad platform that counts a sixth of the real conversions, a cost per customer without the ad spend. Decisions built on those numbers (shorten the trial, kill a channel, score leads) look rigorous and are wrong.

## Rules

1. **Returning on another day predicts payment; first-hour activity does not.** Signups who come back on two or more distinct days convert far more than single-day visitors, while heavy activity in the first hour can convert *worse* than the baseline: it is curiosity, not intent. Score leads on depth actions (the feature that needs real data, inviting a teammate, a second session on another day), never on "did X in the first hour". Detect it: a lead score or alert that weights first-session activity.
2. **A 0 % or 100 % metric is a bug until a raw count says otherwise.** Before reporting it, run the plain count behind it (`count(*)` per group). Detect it: a striking percentage with no denominator shown.
3. **Check for fields cleared on conversion.** If a field is wiped when a customer pays (a trial end date, a pending flag), any metric filtered on that field silently excludes the converters. Read the code path that converts before trusting a filter. Detect it: a conversion rate computed over rows that require a field the conversion clears.
4. **Separate seed and test data.** Demo or seeded records produce impossible values (activity before signup, negative time to first action). Count them apart and say how many were excluded.
5. **Report counts with percentages.** Small samples swing: "3 of 9" is honest, "33 %" alone is not. Below a few dozen per group, call it a signal to watch, not a result.
6. **Record the acquisition source at the first visit.** Store the channel and source (UTM, referrer, ad click id) in a first-party cookie on the first visit and copy it to the account at signup, plus an optional "how did you hear about us". Without it, every channel discussion is opinion.
7. **Ad platforms undercount; cross-check server-side.** A conversion tag that fires only after cookie consent (or is blocked) misses many signups. Count signups that carry the ad click id (e.g. `gclid`) in your own data and compare with the platform. In web server logs, match the click id in the request path field, not with a plain grep (the referrer carries it too).
8. **Ad spend goes into the cost per customer.** Every acquisition review includes the spend. If there is no connector to the ad account, ask for an export (campaign, channel, search terms) or read it from the user's browser session; never estimate it.
9. **Segment paid traffic by channel before judging a campaign.** Automated campaigns spread budget across search, feed/discover, video and display; one placement can eat a third of the spend with zero conversions. Look at search terms too: own brand, competitors and junk terms each need a decision. Never put account IDs or tag IDs in shared docs.
10. **Ad policies can throttle wording.** Platforms may limit ads that pair "free" with "download" or "software" for computers. Keep that pair out of ads and landing headlines, and expect a review cycle after each change.
11. **One change per experiment, decided in advance.** Write the change, the metric, the decision rule and the end date before starting (e.g. "trial 14 → 7 days; paid rate among signups of the next 4 weeks; keep if not lower by more than X points"). A null result is a result: if halving the trial changed nothing, the trial length was not the lever.
12. **Production reads need an explicit OK and stay read-only.** Funnel SQL runs against a replica or with the owner's go-ahead, never writes, and the query is saved next to the result so it can be rerun.

## Checks before calling it done
- [ ] Every percentage has its count and denominator.
- [ ] Filters were checked against the conversion code path (rule 3) and seed data was excluded.
- [ ] Ad spend and channel split are included, from an export, not estimated.
- [ ] Platform conversions were cross-checked against signups with click ids.
- [ ] Experiments state change, metric, decision rule and end date.
