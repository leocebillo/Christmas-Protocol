# Operation Christmas 🎄

A small, personalized Christmas experience built with plain HTML, CSS and JavaScript. It works on GitHub Pages.

## Preview locally
Open `index.html` in a browser. For best results, use a small local server (for example VS Code Live Server).

## Two separate editions
After publishing, share one of these links:

- Roz: `https://YOUR-USERNAME.github.io/YOUR-REPO/?for=roz`
- Riah: `https://YOUR-USERNAME.github.io/YOUR-REPO/?for=riah`

The `for` parameter selects the matching memory set and note. If no parameter is provided, it defaults to Roz.

## Personalize
Open `script.js` and edit the `RECIPIENTS` object:
- `displayName`
- `memories` (three title/message pairs)
- `letter`

The final present currently uses a placeholder message. Replace that section in the `currentGift === "final"` handler once you decide on the ultimate surprise.

## Publish on GitHub Pages
1. Create a new public GitHub repository, e.g. `operation-christmas`.
2. Upload `index.html`, `style.css`, `script.js`, and this README.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select `main` and `/ (root)`, then save.
6. Wait for GitHub Pages to publish and open the URL it gives you.

No build step or package installation is needed.

## Notes
- The countdown targets December 25 in the visitor's local time.
- Google Fonts are used when available; fallback fonts are included.
- The page is responsive and designed for phone screens as well as desktop.
