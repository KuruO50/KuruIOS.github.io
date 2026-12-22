# KuruIOS

A desktop-style browser OS with a built-in games portal.

## Run locally
Open `index.html`, or run `python -m http.server 8000` in this folder and visit http://localhost:8000.

## Add a game
1. Create `games/your-game/index.html` (keep all paths relative).
2. Add an entry to `js/games.js`.
3. Add a card and matching iframe panel in the Games window in `index.html`.

## Publish on GitHub Pages
Upload the contents of this folder to the root of the `KuruO50.github.io` repository. In **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
