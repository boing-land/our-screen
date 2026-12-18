# Our Screen · notes for AI agents and other helpers

Read this before changing anything here. Add to it whenever you change the code. Keep the newest change at the bottom.

## What this is

Our Screen is a home screen for a Fire TV Stick with a phone remote. This repository is the public copy, given away at [boing.land/our-screen](https://boing.land/our-screen/). The README is written for the people who install it.

- `server/worker.js` · the whole server, one Cloudflare Worker: the TV pages (`/tv`), the phone pages (`/m`), the film data and the link between phone and stick. Styles are in `server/tv.css` and `server/phone.css`.
- `firestick/` · the small Android app for the stick (Java), built with `build.ps1`.
- Film data comes from TMDB only. Where a title streams comes from TMDB's watch-provider data.

## Rules

- This repository is public. Never put personal details in it: no names of people or households, no home or network details, no private addresses, no account or database ids, no keys or tokens, no lists of what anybody watches or owns. Code comments stay neutral ("a user asked").
- Change by pull request. Never push straight to `main`. The owner merges.
- Stay inside what was asked. No redesign, no new features on the side. Never move, remove or redraw the logo.
- Everything goes on the TV and on the phone, unless the request names one of them.
- No em dashes or en dashes anywhere. Use a comma, a full stop or a middot.

## Checks before you open a pull request

- `node --check server/worker.js` must pass.
- The scripts that run in the browser sit inside template strings in `worker.js`. Text you add there must contain no backslash, no backtick and no dollar sign followed by an opening brace. One of those breaks the script on every page.
- Never put code on the same line after a `//` comment.
- Load `/tv` and check that `typeof window.__cur === 'function'`. Look at TV pages at 1920 x 1080 and phone pages at 393 wide.
- One page may make about 50 outside lookups on Cloudflare's free plan. Heavy work belongs in a request of its own (see `/api/herowarm`).

## Changes

### 18 Dec 2026 · suggestions, superhero switch, top spots, row scrolling, hold menu, remote pad

All in `server/worker.js`. No new app for the stick is needed.

- **Hearts count most in suggestions.** In `taste()`: your own hearts weigh 8, hearts given on the TV 6 (and every heart 6 when the TV asks), another person's 2, and a heart younger than 14 days counts one and a half times. Purchases weigh 3 (was 4). A suggestion that only one title points to is multiplied by 0.6 (was 0.35).
- **"Not interested" teaches the rows.** `nopeVeto()`: a title that TMDB lists as similar to two or more turned-down titles is left out, unless two or more of the household's own titles (hearts, Queue, purchases) point to it. Their own titles are never left out. On a phone only that person's no's count (plus the TV's and "Remove forever"); on the TV everybody's. Used in the "For you" rows, the Home top spot, "New on your services", "Popular on your services", the Movies and Shows rows and their "See all" pages. Search is not touched. It works from the look-alike lists already kept in D1 (`recs`), so it costs no extra TMDB lookups.
- **The Marvel switch is now a superhero switch.** Same switch, same setting (`nomarvel`), off by default. When on, TMDB discover gets `without_companies` for the Marvel and DC companies and `without_keywords` for the superhero keywords (`HERO_CO_M`, `HERO_CO_T`, `HERO_KW`). The stored list of blocked titles (KV `marvel:ids`, now version 2) is built from the same companies and keywords by `heroBuild()` in a request of its own, `/api/herowarm`, which a hidden image on Home asks for when the list is missing or older than 7 days. It is never built inside a page. The wording in Settings and in the README says "superhero" now.
- **Top spots take turns.** Home: the best 24 new films (was 8), a new one every 20 minutes (was 2 hours), never a title marked as watched. Movies and Shows: the top spot goes through the 16 most popular titles not seen, queued or hidden, every 20 minutes (it was always number 1).
- **Rows take turns.** On Movies and Shows, rows after the first two ask TMDB for page 1, 2 or 3, a different one every 12 hours. A page with fewer than 8 titles falls back to page 1, at most 20 times a page, to stay inside the lookup limit.
- **Hold menu: "Remove from Queue"** on any queued title, in the TV sheet and the phone bubble (`window.__unq`, action `our` with `on: false`).
- **Phone remote pad.** A tap counts as OK only when the finger moved 12 px or less and lifted within 400 ms (was any touch under 600 ms that did not become a swipe). HOLD needs 20 px or less. Swiping is unchanged (45 px a step).
- **TV rows scroll like the big streaming apps.** In `set(e)`: the highlighted poster stays at the left while the row slides under it, also in pop-up rows, and the highlighted row always sits at the same height (its heading 96 px from the top). Grids and Search keep the old rule. Near the end of a page a row can sit lower, because the page cannot scroll further.
- **The two YouTube rows are off Home.** The helpers `ytList`, `ytTile` and `ytNext` are still in the file, unused for now.

Checked on a local copy with stand-in film data: every page loads, the row and top-spot rules above, the switch, the hold menu on TV (held OK) and phone, and the pad with real touch events. Not yet checked on a real Fire TV Stick or a real phone.
