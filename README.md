# Operation Christmas — Riah Edition

A small interactive Christmas world built with HTML, CSS and vanilla JavaScript. It is a static site and can be hosted directly on GitHub Pages.

## Run it locally

Open `index.html` in a browser. For reliable audio playback, serve the folder with a local web server (for example, VS Code Live Server). Browsers can block sound until the visitor interacts with the page; the first **Continue** button is the fallback.

## Publish with GitHub Pages

1. Create a repository for the Riah edition.
2. Upload the contents of this folder, including `assets/`.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**, then choose `main` and `/ (root)`.
5. Save and open the Pages URL after deployment finishes.

Keep `index.html`, `style.css`, `script.js` and `assets/` together. All local asset paths are relative to the project folder.

## What's in this edition

- A J.A.R.V.I.S. system check and a deliberately vague conversation between J.A.R.V.I.S. and Leo before **Christmas Protocol** is initiated.
- Speaker-labelled dialogue with separate retro voice ticks for J.A.R.V.I.S. and Leo.
- A layered winter-night environment with aurora, moonlight, distant mountains, a small lit village, snow-covered foreground, evergreen silhouettes and a larger decorated tree.
- Five wrapped presents released across four dates:
  - **December 22 — The First Scare:** three personal memory signals about Demonology, the “don't leave me” moment, and the random games played together.
  - **December 23 — Player Two:** a short quiz about those shared moments.
  - **December 24 — A Note for You:** a personal letter.
  - **December 24 — Little Reasons:** five small messages she can reveal in any order.
  - **December 25 — The Last Present:** the final Christmas message.
- A live countdown, animated snowfall, tree lighting, present-opening effects and a sound control.

The release schedule uses the visitor's device-local date and time. Presents become available at midnight at the start of their release date and remain available afterwards. The Christmas Day present stays wrapped until December 25.

## Music and sound

The background track is the instrumental recording **“We Wish You a Merry Christmas”** arranged by Kevin MacLeod. It streams from Wikimedia Commons, so an internet connection is required for the music. The recording is licensed under **CC BY 4.0**.

Credit: Kevin MacLeod — [Incompetech](https://incompetech.com/). Licence: [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/).

J.A.R.V.I.S. and Leo's short speech ticks, interface sounds and present-opening cues are generated in the browser. They are original sound effects.

## Personal content

Riah's memories, quiz, letter and final message are in `script.js`. Edit the copy there if you want to adjust the wording before publishing. Keep this folder/repository separate from the future Roz edition so the two sets of personal content don't get mixed.

## Private preview for Leo

Append `?director=1` to the site's URL to show the private **Director View** button. It lets you preview every present immediately and replay the J.A.R.V.I.S. / Leo introduction. The control is hidden for normal visitors unless that query parameter is present. Do not share the director URL publicly.

Each gift now has a staged opening: the scene blooms, the box rises, its lid lifts away, and a small burst of light appears before the contents are shown.
