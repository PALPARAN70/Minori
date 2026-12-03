# AGENTS.md — Minori

Minori is a Japanese reading-practice web app. People read short paragraphs in hiragana, katakana or kanji, type the romaji under each word, submit once to get graded, and review their attempts. Live at https://minori-one.vercel.app (Vercel). Palette: Asagi teal. The user (Luis) is a CS student; explain trade-offs briefly and ask when something is ambiguous.

## Stack
Next.js (App Router) + React + TypeScript (strict), Supabase (Auth + Postgres via `@supabase/supabase-js` and `@supabase/ssr`), kuromoji (server-side Japanese tokenizer), Vitest + Testing Library. Node 22.

## Commands
- `npm run dev` — local server on :3000
- `npm run typecheck` · `npm test` · `npm run build` — all three must pass before you finish (CI runs them on every push)
- `npm start` after build, to check production behavior

## Layout
- `app/` routes: `/` dashboard, `/daily` daily reading goal and due reviews, `/[script]` story list, `/[script]/[id]` practice, `/[script]/text` and `/[script]/text/[id]` outsourced (user) text, `/login`, `/register`, `/account`, `/review`, `/auth/callback`, `api/analyze` (POST, kuromoji, rate limited)
- `app/globals.css` — all styling, as CSS variables with light and dark values
- `components/` — `PracticeView` (typing, grading, English glosses), `AttemptHistory` + `Modal` (view/delete attempts), `TextHub`, `StoryList`, `ReviewPanel`, auth forms, `AppProvider`, `ThemeToggle`, `ListenButton`
- `content/` — built-in stories: `hiragana.ts`, `katakana.ts`, `kanji.ts`; `index.ts` registers them and sorts by level
- `lib/` — `romaji.ts` (kana to romaji, accepted spellings, parsing), `analyze.ts` (server only), `store.ts`, `progress.ts` + `storage.ts` (guest localStorage), `migrate.ts`, `review.ts`, `ratelimit.ts`, `supabase/`
- `supabase/schema.sql` — tables, row-level security, `delete_my_account()`

## How it works (keep these intact)
- **Guest mode and accounts.** Everything works without an account (saved in the browser). With Supabase env vars set, people can sign in and data syncs to their account. All data access goes through `useAuth().store` (`Store` interface in `lib/store.ts`: `localStore` or `supabaseStore`). Do not call `localStorage` or Supabase directly from components. The app must still run when the env vars are missing.
- **Guest to account import** is `MigrateBanner` + `lib/migrate.ts` (remaps text ids, drops orphaned attempts).
- **Practice drafts** stay on this device, scoped to the guest or signed-in account. Access them through `useAuth().store.drafts`. Dashboard and Daily offer the most recently edited unfinished reading.
- **Story token format:** `text/reading:meaning`. `_` in a meaning is a space. A trailing `、` or `。` is punctuation. The `/reading` part is only for kanji. Particles は を へ are typed as wa / o / e (also accept ha / wo / he). Common particles get default meanings from `PARTICLES` in `lib/romaji.ts`.
- **Romaji grading:** `normalize()` accepts si/shi, ti/chi, tu/tsu, hu/fu, zi/ji, macrons and spaces. Long vowels are strict (きょう is `kyou`). Modes: By Word and By Character.
- **Attempts** save every box (`AttemptUnit`: shown text, right romaji, typed answer, correct or not, word index) so past attempts can be reviewed. Signed-in attempt lists omit this detail for size; load it with `store.attemptDetail`.
- **Outsourced text:** paste, upload (.txt, Shift_JIS handled), or Wikipedia intro. `/api/analyze` returns words with readings; hiragana mode shows kana readings, katakana mode converts to katakana, kanji mode keeps the original text. Imported Wikipedia text must keep its CC BY-SA credit.

## Conventions
- TypeScript strict, no `any` outside tests. Add `"use client"` only where needed.
- Styling: use the CSS variables in `globals.css`; keep light and dark working; WCAG AA contrast, 44px touch targets, honor `prefers-reduced-motion`. No new CSS framework.
- Accessibility: labels on inputs, `role="status"`/`"alert"` for messages, Space/Enter moves to the next box, dialogs use the native `<dialog>` in `Modal`.
- Tests: change code, change tests. Supabase code is tested with a fake client (`lib/store.test.ts`, `components/AuthForms.test.tsx`); real Supabase is not available in tests, so say so when behavior depends on it.
- Env: `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or `..._ANON_KEY`). Never put a secret or `service_role` key in client code or a `NEXT_PUBLIC_` variable. `.env.local` is git-ignored; never print or commit secrets.
- Database changes go in `supabase/schema.sql` and must stay safe to re-run. Tell the user to re-run it.
- Next.js notes: page `params` are Promises; the kuromoji dictionary is shipped via `outputFileTracingIncludes` and `serverExternalPackages` in `next.config.ts`; the theme script in `app/layout.tsx` is why `<html>` has `suppressHydrationWarning`.
- Ask before adding a new production dependency.

## Writing stories
`content/content.test.ts` enforces most of this. Run `npm test` after adding stories.
- 4 to 6 sentences, simple natural Japanese, an English `translation`, unique kebab-case `id`, `level` of Beginner, Elementary or Intermediate. Original text only.
- Hiragana stories use hiragana only. Katakana stories use at least 3 katakana words. Kanji words need `漢字/かんじ`.
- Every token needs a meaning (particles get one by default). Avoid づ and ぢ in new stories. The romaji table reads them as zu and ji.
- Readings should be the standard ones; a native speaker has not reviewed the existing stories yet.

## Open decisions (do not start without asking)
- English meanings for imported text: bundled JMdict (needs a credit line, large data file) or an online dictionary API. Undecided.
- A hard rate limit for `/api/analyze` (the current limiter is per server instance); a Vercel Firewall rule is the likely route.
- Native-speaker review of stories; friendlier error messages for Supabase timeouts; customized confirmation email text.
- Later ideas: Claude-written stories at a chosen level, a mobile app.

## Working agreements
- Small, focused changes that follow existing patterns. Do not rewrite unrelated files.
- Before finishing: run typecheck, tests and build, then summarize what changed and anything you could not verify.
- If a request conflicts with something above, say so before changing code.
