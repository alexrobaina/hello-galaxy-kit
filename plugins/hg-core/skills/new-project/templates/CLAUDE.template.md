# <Project name>

<One line: what the product is and who uses it.>

General rules come from the hello-galaxy-kit plugins enabled in `.claude/settings.json`. This file holds only what cannot be discovered by reading the code. Decisions, glossary and retros live in `docs/knowledge/`.

## Layout
- `<path>`: <what lives there>

## Commands
- Dev server: `<command>` on port `<port>` (stop it by PID when you finish)
- Tests: `<unit command>`; slow or database suites: `<command>` (run by hand, CI may not)
- Typecheck / lint: `<command>`

## Environments
- Local database: `<where; how to reset>`. Agents use only local and test databases.
- Production: <how it is reached>. Nothing runs against it without the user's explicit OK.
- Deploy: <how, and how to verify the running revision>.

## Project-only rules
- <A rule that only makes sense in this project, with the reason.>

## Language
- Agents talk to the user in <Spanish>. User-facing copy: <language and variant>.
