# Operation Christmas

A small interactive Christmas scene made with HTML, CSS and vanilla JavaScript. It is a static site, so it can be hosted on GitHub Pages without a build step or server.

## Run it locally

Open `index.html` in a browser. For the most reliable audio playback, serve the folder with a local web server (VS Code Live Server works well). Browsers can block sound until the visitor interacts with the page; the first **Continue** button is the fallback.

## Publish with GitHub Pages

1. Create a repository for the site.
2. Upload the contents of this folder, including `assets/`.
3. Open **Settings → Pages** in the repository.
4. Select **Deploy from a branch**, choose `main` and `/ (root)`, then save.
5. Open the Pages URL after the deployment finishes.

Keep `index.html`, `style.css`, `script.js` and `assets/` together. The asset paths are relative, so the project also works when it is published from a repository subfolder.

## The experience

- A short J.A.R.V.I.S. system check and a dialogue between J.A.R.V.I.S. and Leo.
- Different retro voice ticks for each speaker while their lines type out.
- The Christmas scene appears only after the final **Christmas Protocol** line.
- Four wrapped presents are released on consecutive local calendar dates:
  - December 22 — **Little Things**, three interactive memory signals.
  - December 23 — **Side Quest**, a short quiz.
  - December 24 — **A Note for You**, a letter from Leo.
  - December 25 — **Christmas Day**, the final message.
- A live countdown, snowfall, animated tree, present-opening effects and a sound control.

The schedule uses the visitor's device-local date and time. Each present stays wrapped until midnight at the start of its release date. Earlier presents remain available after they open.

## Music and sound

The background track is the instrumental recording **“We Wish You a Merry Christmas”** arranged by Kevin MacLeod. It is streamed from Wikimedia Commons, so the visitor needs an internet connection for the music. The recording is licensed under **CC BY 4.0**.

Credit: Kevin MacLeod — [Incompetech](https://incompetech.com/). Licence: [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/).

The short J.A.R.V.I.S. and Leo speech ticks, interface sounds and present-opening cues are generated in the browser. They are original sound effects, not samples from a game or film.

## Editing the personal content

The memory signals, quiz questions, letter and final Christmas message are near the middle of `script.js`. The recipient's name is intentionally not shown. Make a separate copy of the repository before creating another edition with different memories or wording.
