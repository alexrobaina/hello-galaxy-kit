# Fork: instagram-agent-skill

- **Upstream:** https://github.com/Jakeschincariol/instagram-agent-skill
- **Upstream commit:** `d03c56b`
- **License:** MIT, by Jake Schincariol. Every `ig-*/LICENSE.txt` is the original file, kept unchanged. The MIT terms require the copyright notice to travel with the code: never delete those files.
- **Skills (13):** ig-audit, ig-caption, ig-carousel, ig-comment, ig-dm, ig-human, ig-plan, ig-profile, ig-reel, ig-reply, ig-repurpose, ig-story, ig-viral.

## Why a fork and not a reference

Upstream is English-only. Its scorers split Spanish words at every accent, miss Spanish numbers, stakes words and calls to action, and read a good Spanish hook as weak. The fork adds Spanish support and makes the voice file, the working folder and the Spanish register per-project settings instead of a fixed path in the home directory.

## What changed

**Every `SKILL.md`**
- A "Fork note" block right after the title: project settings, voice first, one register, no invented facts, no AI images passed off as photos, nothing posted without a person, how far to trust the scores in Spanish, hand-offs to `agent-graphic-designer` and `agent-sales`.
- Paths: `~/.claude/instagram/voice.md` became `{ig-voice}` (default `{project-root}/docs/knowledge/instagram-voice.md`); `~/.claude/instagram/{plan,swipe,log}.md` became `{ig-dir}/…` (default `{project-root}/docs/knowledge/instagram/`). Both, plus `register` and `language`, can be set in `{project-root}/.claude/hg-kit.json`:

  ```json
  { "instagram": { "voice": "docs/knowledge/instagram-voice.md", "dir": "docs/knowledge/instagram", "register": "tu", "language": "es" } }
  ```

- The method text and the English examples are upstream's, unchanged.

**Python tools**
- `ig-caption/caption.py`: hashtags with accents are read whole (`\w`); capitalized Spanish names count as concrete; Spanish calls to action (vos, tú and usted: escribinos / escríbenos / escríbanos, guardalo / guárdalo, seguinos / síguenos / síganos, link en la bio, desliza, cuéntanos…) are recognized, so a Spanish caption is not reported as having no ask.
- `ig-human/detect.py`: accented letters count as letters; Spanish pronouns count as "person"; colloquial Spanish (vos and tú forms) counts in the slot English fills with contractions. New `--register tu|vos|usted|none` (or `IG_REGISTER`).
- `ig-human/humanize.py`: new `--register` (same values); register-specific structures only run when the register matches.
- `ig-human/slop.json`: upstream lexicon plus a Spanish block (family `es`, ids `es-*`): filler words and phrases ("sin lugar a dudas", "al siguiente nivel", "una experiencia inolvidable", "en el corazón de"…), structures ("no es solo X, es Y", "no solo X sino también Y", reflex follow/tag asks, video preambles, "no te lo pierdas", an AI image presented as a photo) and three register checks (`es-tu-in-vos-voice`, `es-vos-in-tu-voice`, `es-informal-in-usted-voice`). The upstream typographic list is kept as is.
- `ig-reel/hookscore.py`: Spanish spoken numbers, money words, stakes words, weak openers, imperatives (vos, tú and usted) and second-person forms; the three upstream dealbreakers (stop-scrolling opener, video preamble, greeting) also match in Spanish, with English messages.
- `ig-reel/beats.py`, `ig-viral/swipe.py`: accented letters count as letters.
- Data files (`ig-reel/hooks.json`, `ig-profile/rubric.json`) are upstream's, unchanged.

**Not changed:** scoring weights and thresholds. They were calibrated on English; the fork note tells the agent to use them to discard weak drafts, not to rank two good ones.

## Updating from upstream

1. Diff the new upstream commit against `d03c56b`.
2. Take upstream's `SKILL.md` files and re-insert the fork block and the two path substitutions.
3. Re-apply the Python changes above (search for `Spanish support` comments) and merge `slop.json` by keeping upstream's lists and appending the `es` block.
4. Update the commit hash at the top of this file, keep every `LICENSE.txt`, and run `scripts/sanitize-check.sh`.
