# Operation Christmas

A small Christmas world built with plain HTML, CSS and JavaScript. It is made to run as a static site, so it can live on GitHub Pages without a server or build step.

## Try it on your computer

Open `index.html` in a browser. If you want the music to work reliably, run the folder through a local web server (VS Code Live Server is fine). Browsers often block sound until the first click, so press **Continue** in the opening scene if the music does not start on its own.

## Put it on GitHub Pages

1. Create a repository for the site.
2. Upload everything inside this folder, including `assets/`.
3. Open the repository's **Settings → Pages** page.
4. Choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
5. Wait for Pages to finish publishing and open the URL it gives you.

Keep `index.html`, `style.css`, `script.js` and `assets/` together. The paths in the page are relative, which is what lets the project work from a GitHub Pages project URL.

## What's in here

- The J.A.R.V.I.S.-inspired boot screen and Leo's interruption.
- Leo's pixel-art character and the holographic interface.
- A full-width winter scene with a layered evergreen, lights, garlands, snowfall and four wrapped gifts.
- A memory album with three moments from the calls and messages.
- A short quiz based on those same memories.
- A letter from Leo.
- A final gold present that stays wrapped until December 25.
- A live Christmas countdown.

## Music

The page uses the instrumental recording **“We Wish You a Merry Christmas” by Kevin MacLeod**. The recording is shared under the [Creative Commons Attribution 4.0 licence](https://creativecommons.org/licenses/by/4.0/). Credit: Kevin MacLeod, [incompetech.com](https://incompetech.com/). The recording is streamed from Wikimedia Commons, so the visitor needs an internet connection for the soundtrack.

The music starts automatically when the browser allows it. If the browser blocks autoplay, the first **Continue** click starts it. The **Sound On/Off** control is available in the Christmas scene.

## Change the personal details

The current content is the Roz edition, and the recipient's name is intentionally left blank. The memory pages are in `memoryPages` near the middle of `script.js`, and the quiz prompts are in `quizQuestions` just below them. The letter text is inside `showLetter()`. Update those parts when making the separate Riah edition.

The final gift is still a placeholder. Its contents are deliberately left for Leo to choose later.
