# Minori

Japanese reading practice. Next.js (App Router) + TypeScript. Each script — Hiragana, Katakana, Kanji — has two parts:

- **Built-in stories:** written by Claude, with English translations and word meanings.
- **Outsourced text:** your own text (paste or upload a .txt) or the intro of a Japanese Wikipedia article. The server splits it into words and works out the readings, then you practice it like any story.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm test           # unit and component tests
```

## Structure

```
app/[script]/               built-in story list (/hiragana, /katakana, /kanji)
app/[script]/[id]/          built-in practice page (statically generated)
app/[script]/text/          outsourced text: add + saved list
app/[script]/text/[id]/     outsourced practice page (loads from the browser)
app/api/analyze/            POST {text, script} -> words with readings (kuromoji)
components/                 PracticeView (typing, grading, tooltips), TextHub, ScriptTabs, PageHeader
content/                    built-in stories per script; index.ts registers the scripts
lib/romaji.ts               kana/katakana -> romaji, accepted spellings, particle rules
lib/analyze.ts              server-side tokenizer wrapper
lib/store.ts                saved texts and attempts: this browser (guest) or Supabase (signed in)
lib/storage.ts, progress.ts the guest storage, plus the per-script progress summary
lib/migrate.ts              imports guest data into an account after sign-in
lib/supabase/               browser client and env check
supabase/schema.sql         tables and row-level security
```

Add a built-in story: append to `content/<script>.ts`. Token format is `text/reading:meaning` (the `/reading` is only needed for kanji).

## Progress and history

Every submit records an attempt (score, total, mode, time). The dashboard cards and each script page show how many built-in stories you have practiced and your average best score; story cards show best score and attempt count; each practice page lists every attempt for that text. View opens a past attempt with every box as you answered it (green right, red wrong or blank, with the right romaji), and Delete removes an attempt after a confirmation.

## How outsourced text is shown

- **Hiragana:** every word becomes its hiragana reading (kanji and katakana converted).
- **Katakana:** every word becomes katakana, as a drill.
- **Kanji:** the original text is kept; you type each word's reading.

Tooltips for outsourced words show the original form or reading plus the part of speech. There are no English meanings or translations for them, since there is no dictionary behind them.

## Deploy

- **Vercel:** push to GitHub, import the repo, deploy. `next.config.ts` already ships the kuromoji dictionary with `/api/analyze`. The first analyze request after a cold start takes a few seconds while the dictionary loads.
- **Docker / self-host:** uncomment `output: "standalone"` in `next.config.ts`. Make sure `node_modules/kuromoji/dict` is available at runtime.

## Accounts (Supabase)

Accounts are optional. Without them the app works as a guest and saves in the browser. With Supabase connected, people can sign in (email and password, or an emailed link) and their saved texts and attempts are stored in your database, so they follow them across devices. After a first sign-in, the app offers to import what was saved in that browser.

Setup:

1. Create a project at supabase.com.
2. SQL Editor: paste `supabase/schema.sql` and run it. If you ran an earlier version, run it again: it is safe to re-run and adds the new column that stores each attempt's answers. It creates the tables with row-level security, so each user can only read and write their own rows.
3. Authentication > URL Configuration: set Site URL to your site (`http://localhost:3000` while developing) and add Redirect URLs `http://localhost:3000/auth/callback` and `https://YOUR-DOMAIN/auth/callback`.
4. Authentication > Sign In / Providers > Email: keep it enabled. While developing you can turn off "Confirm email". In production keep it on and set up custom SMTP, because the built-in email sender is heavily rate limited.
5. Copy `.env.example` to `.env.local` and fill in the project URL and publishable key (Project Settings > API). On Vercel, add the same two variables under Project Settings > Environment Variables, then redeploy.

Only the publishable key is used in the browser. Never put a secret or `service_role` key in a `NEXT_PUBLIC_` variable or in client code.

Still to do for accounts: rate limiting on `/api/analyze`, a way to delete an account, and optional Google sign-in.

## Email confirmation

With "Confirm email" switched on in Supabase (Authentication > Sign In / Providers > Email), a new account must open the link we email before it can sign in. `/register` then shows a "Check your email" step with a Resend button (60 second pause between sends). Signing in with an unconfirmed email shows the same step. Use your own SMTP sender in production (Authentication > Emails > SMTP Settings); the built-in sender is heavily rate limited. Make sure your live address plus `/auth/callback` is in Authentication > URL Configuration > Redirect URLs.

Login and registration are separate pages (`/login`, `/register`). `/account` lets a signed-in user sign out or delete their account; deleting calls the `delete_my_account()` function in `supabase/schema.sql`, so run that file again after updating.

## Review and audio

`/review` charts your recent scores and lists the words you miss most, built from the answers saved with each attempt. The Listen button on a practice page reads the paragraph with the browser's built-in Japanese voice, so it needs a Japanese voice installed on the device.

## Rate limiting

`/api/analyze` allows 20 requests a minute per IP, counted in each server instance's memory. On Vercel each instance counts separately, so treat it as a courtesy limit and add a Vercel Firewall rate-limit rule for a hard one.

## Colors

The palette is Asagi teal. All colors are CSS variables at the top of `app/globals.css` (`--pri`, `--prit`, `--tint`, `--bg`, `--fill`, `--bd`, `--card`), with separate dark-mode values. Change those to re-theme the app. A Light / Dark / System switch sits in the top bar and the choice is remembered in the browser.
