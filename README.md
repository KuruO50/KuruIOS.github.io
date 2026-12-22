# KuruIOS

A desktop-style browser OS with a built-in games portal.

## Run locally
Open `index.html`, or run `python -m http.server 8000` in this folder and visit http://localhost:8000.

## Add a game
1. Create `games/your-game/index.html` (keep all paths relative).
2. Add a card to the Games window in `index.html` that calls `openGame(...)`, and a matching iframe panel pointing at `games/your-game/index.html`.

## Publish on GitHub Pages
Upload the contents of this folder to the root of the `KuruO50.github.io` repository. Then go to **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save. The site will be live at https://kuruo50.github.io/.
