# Arcade

A circle of games. Click a card or press PLAY to load a game fullscreen.

## Run locally
Open `index.html` in a browser, or run `python -m http.server 8000` in this folder and go to http://localhost:8000.

## Add a game
1. Make a folder: `games/your-game/` and put the game in `games/your-game/index.html`.
2. Open `js/games.js` and add one entry to the list:

```js
{
  id: "your-game",
  title: "Your Game",
  desc: "A short description.",
  path: "games/your-game/index.html",
  symbol: "<svg>...</svg>"   // or a picture path like "games/your-game/thumb.png"
}
```

The game appears in the circle the next time the page loads.

## Publish on GitHub Pages
Upload the contents of this folder to the root of your repo. In Settings → Pages, choose Deploy from a branch, select `main` and `/ (root)`, then save.
