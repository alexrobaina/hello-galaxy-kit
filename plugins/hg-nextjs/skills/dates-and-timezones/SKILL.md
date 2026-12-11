---
name: dates-and-timezones
description: Timezone-safe dates for multi-tenant apps whose users live west of UTC - calendar date vs instant, DATE columns, the tenant's timezone, banned Date APIs and the ESLint rules that enforce it, date-range queries that silently drop a day, unique keys built from dates, and migrating timestamps to DATE. Use when storing, displaying, parsing, filtering or grouping dates; writing toLocaleDateString, toISOString, setHours or new Date(y, m, d); adding a due date, expense date or report period; building month/day bounds for a query; or migrating a timestamp column to DATE.
---

# Dates and time zones

JavaScript `Date` does not distinguish "a day on the calendar" from "a moment in time". Mix them and every user west of UTC (all of Latin America, UTC−3 to −6) sees the previous day, reports lose the first day of the month, and "due today" shows as overdue. These bugs pass every test run in UTC, which is why they keep coming back after being fixed.

## The two kinds of date

- **Calendar date** (due date, expense date, birthday, accident date): a day, no time. Store as a `DATE` column (Prisma `@db.Date`), which arrives as midnight UTC. Read with `getUTC*` getters or a `formatCalendarDate` helper. **Converting it to any time zone is always a bug.**
- **Instant** (created at, paid at, issued at): a moment. Converting is the point, but to the **tenant's** time zone, not the server's and not the browser's.

## Rules

1. **One module owns date logic.** Parse, format and build bounds only through a `dates.ts` (names like `parseDateOnly`, `formatCalendarDate`, `formatInstant(d, { timeZone })`, `calendarDayOf(instant, tz)`, `calendarBoundsOf(start, end, tz)`). The same bug fixed in three places independently comes back in the fourth.

2. **The time zone comes from the tenant record**, a required column the user chooses (the browser may only preselect it). Servers run in UTC; never rely on the process time zone.

3. **Ban the footguns with lint.** `no-restricted-syntax` rules: `toLocaleDateString`/`toLocaleString` without an explicit `timeZone`; `toISOString().slice(0, 10)` (gives the UTC day, which is tomorrow in the evening west of UTC); `setHours`, `new Date(y, m, d)` in server code (they use the process zone). Server components count as server code.

4. **Never compare a `DATE` column against instants.** Month or day bounds computed as local midnight are instants (e.g. 05:00 UTC); a `DATE` stored as 00:00 UTC on the 1st falls before them and the whole first day is dropped from the report, silently, only in zones west of UTC. Convert the bounds to calendar days first (`calendarBoundsOf`). Detect: a `where` on a `@db.Date` field using `startOfMonth`/period bounds.

5. **Comparisons stay within one kind.** Calendar vs calendar (via `parseDateOnly`), instant vs instant. "Is this due today?" = the due calendar date vs `calendarDayOf(now, tz)`.

6. **A date that is part of a unique key must be computed the same way everywhere.** If a usage counter is keyed by `(subscriptionId, periodStart)` in UTC, "fixing" one writer to the tenant zone makes an upsert miss and insert a new row, which resets the counter and lets the tenant exceed its quota. Change all writers together, with a backfill, or leave it in UTC and document why next to the code.

7. **Test in a zone west of UTC.** Run date tests with `TZ` set to a UTC−4/−5 zone and include a test that asserts the naive bounds DO drop day 1, so nobody "simplifies" the helper back.

8. **Before migrating `timestamp` → `DATE`, check that truncation preserves the day the user saw.** The wrong pre-check is "rows with a non-midnight time" (that flags the correct convention). The right one:

   ```sql
   SELECT count(*) FROM "Expense" e JOIN "Tenant" t ON t.id = e."tenantId"
   WHERE e.date::time <> '00:00:00'
     AND e.date::date <> (e.date AT TIME ZONE 'UTC' AT TIME ZONE t.timezone)::date;
   ```

   Run it against production data (dev data usually follows the convention), fix those rows to the local day first, then migrate. The migration is irreversible: back up.

## Checks before calling it done

- [ ] Each new date field is classified as calendar date or instant, and stored accordingly.
- [ ] No banned API in the diff; lint passes for the date rules.
- [ ] Range queries on `DATE` columns use calendar bounds.
- [ ] Tests ran with a west-of-UTC `TZ`.
