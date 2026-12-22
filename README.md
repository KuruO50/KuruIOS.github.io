# OFFGRID. — Desktop Arcade

A static browser-game arcade styled like a small desktop operating system. No build tools or framework required.

## Run locally
Open `index.html`, or run `python -m http.server 8000` from this folder and visit `http://localhost:8000`.

## Add a game
1. Create `games/your-game/`.
2. Put the game's entry page at `games/your-game/index.html`.
3. Add a real game entry to `js/games.js`:

```js
{
  id: "your-game",
  title: "YOUR GAME",
  category: "Action",
  description: "A short description.",
  path: "games/your-game/index.html",
  symbol: "✦",
  theme: "neon"
}
```

Supported categories in the starter: `Action`, `Arcade`, and `Puzzle`.

## Publish on GitHub Pages
Upload the contents of this folder to the root of your repository. In **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.

Keep game paths relative so the site works on GitHub Pages.
