<p align="center"><img src="docs/tv.webp" alt="Our Screen on a TV: new and good titles from every service in the same rows" width="820"></p>

<h1 align="center">Our Screen</h1>

<p align="center"><b>Every streaming service inside one home screen. No more hopping from app to app.</b></p>

<p align="center"><a href="https://unfunded.ai/our-screen/"><b>unfunded.ai/our-screen</b></a> · <a href="https://unfunded.ai/our-screen/#film">Watch it on a real TV</a> · <a href="https://unfunded.ai/our-screen/setup/">Set it up, step by step</a> · Free · Fire TV Stick</p>

---

You pay for Netflix, Prime Video, Disney+, Hulu, HBO Max. To find something to watch you open one, scroll, give up, open the next and scroll again. Meanwhile the Fire TV home screen fills up with ads and Amazon's own picks. Half the evening goes to looking, not watching.

**Our Screen takes over that home screen.** Everything new and good on the services you already pay for sits side by side, in the same rows. Search once and it tells you where a film streams. Press Play and you land on the film itself, not on the app's front page. Everyone in the house gets their own picks, and your phone becomes the remote, with a real keyboard.

No ads. No tracking. No account with anyone. It runs on your own free Cloudflare account, and it is yours.

<p align="center"><img src="docs/phone.webp" alt="The phone as the remote: arrows, OK and real typing" width="260"></p>

## What it does

- **Every service. One screen.** What is new and what is good on everything you pay for, in the same rows. Not one app at a time.
- **Search once.** Type a title on your phone. It tells you where it streams, and takes you there.
- **Play lands on the film.** Not the app's front page. The film itself, wherever the app allows it.
- **One queue for everything.** Save from any service into one list. Keep watching picks up where you left off.
- **It learns who is watching.** Up to four people, each with their own picks. Hold a poster to say "not for me".
- **Your phone is the remote.** Arrows, OK and real typing. Power and volume too, on LG TVs.
- **Fresh start.** Stick getting slow? One button closes every app and clears it out.
- **News and alerts.** Free live news. Emergency alerts for your own area pause whatever is on (US).

Works with Netflix, Prime Video, Disney+, Hulu, HBO Max, Apple TV, Paramount+, Peacock, YouTube, PBS, BritBox, MGM+, Starz, Tubi and dozens more, one tap to add.

### And the small things

- Never see a kind of film again. No cartoons, no horror: say it once and it is gone, for each person.
- Block an actor. Nothing they are in shows up, film or show.
- Hide superhero films and shows (Marvel, DC and the rest) with one switch.
- Sticks to English-language titles, so no rows of films you would need subtitles for.
- "Not interested" and it learns. "Not now" and it hides for a month.
- Mark something as watched and it stops coming back.
- Save a film before it streams. It moves into your queue the day it lands on one of your services.
- Trailers on every title, and real IMDb ratings if you want them.

<p align="center"><img src="docs/tv-angled.webp" alt="Our Screen on the TV and the phone" width="420"></p>

## What you need

- A Fire TV Stick (tested on the Fire TV Stick 4K Max)
- An iPhone or Android phone, as the remote
- A free [Cloudflare](https://dash.cloudflare.com/sign-up) account, where your own copy runs
- A free [TMDB](https://www.themoviedb.org/settings/api) key, the film database
- A Windows computer, once, to put the app on the stick

**The easy way:** follow the plain-words guide at [unfunded.ai/our-screen/setup](https://unfunded.ai/our-screen/setup/), with a picture of where you are at every step. Or paste one line into Claude on your computer and let it do the work: the guide shows how.

## Set it up

### Step 1 · Put Our Screen on Cloudflare

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/unfunded-ai/our-screen/tree/main/server)

Press the button and follow Cloudflare's steps. When it asks for secrets, fill in:

| Secret | What to put |
|---|---|
| `HOUSE_KEY` | Any phrase you like. Your phones enter it once. |
| `TMDB_KEY` | Your TMDB API key. |
| `STICK_TOKEN` | A long random word. The Fire Stick app uses it to talk to your server. |
| `OMDB_KEY` | Optional. A free [OMDb](https://www.omdbapi.com/apikey.aspx) key shows real IMDb ratings. Without it you see TMDB's ratings. |

When it is done you get an address like `https://our-screen.yourname.workers.dev`.

### Step 2 · Open it on your phone

Open your address on your phone and enter the house key. A short setup asks:

1. **Who watches here.** Up to four names. Tap a kind of film once for a favourite, twice for a no.
2. **Your home spot** for emergency alerts (optional, the phone asks to share its location once).
3. **Your services and news channels.**

Then add the page to your home screen (Share, then Add to Home Screen).

### Step 3 · Put the app on the Fire Stick

The Fire Stick app is a small home screen that shows Our Screen and listens to your phone.

1. On the Fire Stick: Settings, My Fire TV, Developer options: turn on **ADB debugging** and **Apps from unknown sources**. Note the stick's address under My Fire TV, About, Network.
2. On the PC, put the build tools in `firestick\tools` (a Java JDK, the Android SDK with platform 28 and build-tools 34.0.0, and platform-tools).
3. In `firestick`, make two small text files:
   - `server.txt` with your address from step 1,
   - `relay-token.txt` with the same word you used for `STICK_TOKEN`.
4. In PowerShell, in the `firestick` folder:

   ```powershell
   .\build.ps1 -Install -Stick 192.168.1.50
   ```

   (use your stick's address). The first build also makes your own signing key.
5. The Our Screen tile is now at the end of your apps. Press the Menu button on it and choose **Move to front**.

## Questions

**Do I still need my streaming subscriptions?**
Yes. Our Screen shows what is on the services you already pay for, and Play opens their own app. It does not stream anything itself.

**Does it cost anything?**
No. It runs on Cloudflare's free plan, and the film database key from TMDB is free too.

**Will it work with my TV?**
Any TV with a Fire TV Stick. Power and volume from the phone work on LG TVs; on other TVs, use the Fire remote for those.

**Does Play always open the film itself?**
Wherever the app allows it. A few apps only let it open their front page or their search.

**Who can see what we watch?**
Nobody but you. Everything is kept in your own Cloudflare account.

**How do emergency alerts work?**
They cover the United States, and only your own area. They stay off until you set your home spot.

**Can I go back to the normal Fire TV screen?**
Yes. Our Screen is an app on the stick. Remove it like any other app and everything is as before.

## How it is built

- `server/` is a Cloudflare Worker (`worker.js`): the TV screen, the phone remote and the film data. It keeps your households in D1 and KV, connects the phone and the stick through a Durable Object, and can make daily picks with Workers AI (off by default).
- `firestick/` is the small Android app for the Fire TV Stick (Java). It shows Our Screen as the home screen and listens to your phone. `build.ps1` builds and installs it.

## Credits

This product uses the TMDB API but is not endorsed or certified by TMDB. Where-to-watch data is provided by JustWatch through TMDB.
Our Screen is not affiliated with Amazon, Netflix, Disney, Apple or any streaming service. All names belong to their owners. The pictures show a made-up household.

---

<p align="center"><a href="https://unfunded.ai/our-screen/"><b>unfunded.ai/our-screen</b></a> · <a href="https://unfunded.ai/apps/">All the apps</a> · <a href="https://unfunded.ai/journal/">Journal</a> · <a href="LICENSE">License</a></p>

<p align="center">Free for personal use (PolyForm Noncommercial 1.0.0): read it, change it, share it, just don't sell it.<br>Made at <a href="https://unfunded.ai"><b>unfunded.ai</b></a>. Real software by one person.</p>
