// THE GAME LIST. To add a game:
// 1. Put the game in its own folder: games/your-game/index.html
// 2. Add one entry below. It shows up in the circle automatically.
window.GAMES = [
  {
    id: "pac-man-vs",
    title: "Pac Man Vs.",
    desc: "Eat every dot. Dodge the ghosts.",
    path: "games/pac-man-vs/index.html",
    // Shown on the card. Use an SVG string, or a picture like "games/your-game/thumb.png"
    symbol: '<svg viewBox="0 0 60 60" width="90" height="90"><path d="M30 30 L55 17 A26 26 0 1 0 55 43 Z" fill="#000"/></svg>'
  }
];
