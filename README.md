# Operation Christmas

A romantic, cinematic Christmas experience built with vanilla HTML, CSS and JavaScript. Designed for GitHub Pages.

## Run locally

Open `index.html` in a modern browser. For the most reliable audio playback, serve the folder over HTTP (for example, with VS Code Live Server) rather than opening it as a `file://` URL.

## Publish with GitHub Pages

1. Create a new GitHub repository.
2. Upload the contents of this folder (`index.html`, `style.css`, `script.js`, and `assets/`).
3. In **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. Open the published Pages URL.

## Included

- JARVIS-inspired holographic intro with dialogue states and a listening/head-turn effect.
- Leo pixel character entrance in the dialogue and a walk-in during the Christmas reveal.
- Staged tree reveal, snow, aurora-like atmosphere, lights and glowing tree topper.
- Four wrapped presents with lid, ribbon and bow opening animations.
- Live Christmas countdown and locked final present.
- Original 45-second Christmas waltz recording (`assets/christmas-waltz.mp3`) with piano-like melody, warm string harmony, celesta accents and bass.

## Audio behavior

The soundtrack is enabled by default and the page attempts autoplay. Browsers commonly block audio until a user gesture, so the first **Continue** click starts the soundtrack when autoplay was blocked. The Sound On/Off control remains available in the Christmas world.

## Personalization

The current content is the Roz edition, with the recipient's visible name left blank. Edit the `person` object near the top of `script.js` to change memories and the letter for the other repository. The ultimate-present text is intentionally a placeholder until Leo decides on the surprise.
