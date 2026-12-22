# OFFGRID. — Independent Browser Game Arcade

A static HTML/CSS/JavaScript game portal designed for GitHub Pages. No build step or framework required.

## Run locally
Open `index.html` in a browser. For the most reliable iframe behavior, run a local static server from this folder (for example, `python -m http.server 8000`) and visit `http://localhost:8000`.

## Add a game
1. Create a folder under `games/`, for example `games/my-game/`.
2. Put that game's entry page at `games/my-game/index.html`.
3. Open `js/games.js` and add an entry to `window.GAMES`:

```js
{
  id: "my-game",
  title: "MY GAME",
  category: "Action",
  description: "A short description of your game.",
  path: "games/my-game/index.html",
  symbol: "✦",
  theme: "neon"
}
```

Use a unique `id`. Supported category filters in the starter are `Action`, `Arcade`, and `Puzzle` (you can add more in `index.html`).

## Publish on GitHub Pages
1. Create a GitHub repository named `offgrid` (or any name you like).
2. Upload the contents of this folder to the repository root. `index.html` must be at the root.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
5. Wait for GitHub Pages to publish and open the URL shown in the Pages section.

## Notes
- Keep game paths relative (as shown) so the portal works in a GitHub Pages project subpath.
- Only add games and assets you created or have permission to host.
- This is a static site; scores and favorites are not saved between visits yet.
