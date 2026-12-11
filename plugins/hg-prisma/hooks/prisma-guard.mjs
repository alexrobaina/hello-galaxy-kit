// PreToolUse (Bash): guards the two Prisma commands that destroy history or data.
//
// - `prisma db push` (through npx/pnpm/yarn/bunx or a package script whose name
//   contains `db:push`) is DENIED: it changes the database without a migration,
//   so the schema drifts from prisma/migrations and the next `migrate dev`
//   wants to reset, while production never gets the change.
// - `prisma migrate reset` ASKS the user: it drops every table of the database
//   it points at, and a local port can be a tunnel to a shared database.
import { readInput, decide, safe, maskQuotes, isMain } from "./lib.mjs";

const DB_PUSH = /\bprisma\s+db\s+push\b/;
const DB_PUSH_SCRIPT = /\b(?:npm\s+run|pnpm(?:\s+run)?|yarn(?:\s+run)?|bun\s+run)\s+[\w:.-]*db:push[\w:.-]*/;
const MIGRATE_RESET = /\bprisma\s+migrate\s+reset\b/;

export const DENY_REASON =
  "Blocked: `prisma db push` changes the database without a migration, so the schema drifts from " +
  "prisma/migrations and the change never reaches other environments. Create a migration instead: " +
  "`npx prisma migrate dev --name <change>` (or `--create-only` to review the SQL first).";

export const ASK_REASON =
  "`prisma migrate reset` drops every table in the database DATABASE_URL points at. Confirm it is a " +
  "disposable local database (a localhost port can be a tunnel to a shared one) before allowing.";

/** Returns { decision, reason } or null. */
export function evaluate(command) {
  const c = maskQuotes(command);
  if (DB_PUSH.test(c) || DB_PUSH_SCRIPT.test(c)) return { decision: "deny", reason: DENY_REASON };
  if (MIGRATE_RESET.test(c)) return { decision: "ask", reason: ASK_REASON };
  return null;
}

if (isMain(import.meta.url)) {
  safe(() => {
    const input = readInput();
    if (input.tool_name !== "Bash") return;
    const result = evaluate(input.tool_input?.command ?? "");
    if (result) decide(result.decision, result.reason);
  });
}
