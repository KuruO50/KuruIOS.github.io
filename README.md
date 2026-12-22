# Arcade

A circle of games. Click a card or press PLAY to load a game fullscreen.

## Add a game
1. Make a folder `games/your-game/` and put the game's page in `games/your-game/index.html`.
2. Open `index.html`, find the `GAME LIST` section, and add one entry:

```js
{
  id: "your-game",
  title: "Your Game",
  desc: "A short description.",
  path: "games/your-game/index.html",
  symbol: "<svg>...</svg>"   // or a picture path like "games/your-game/thumb.png"
}
```

## Upload to GitHub Pages
Upload `index.html` and the `games` folder to the root of your repo. In Settings → Pages, choose Deploy from a branch, select `main` and `/ (root)`, then save.
