const grid = document.querySelector("#gameGrid");
const searchInput = document.querySelector("#searchInput");
const emptyState = document.querySelector("#emptyState");
const count = document.querySelector("#gameCount");
let category = "All";
let currentGame = null;

function renderGames() {
  const query = searchInput.value.trim().toLowerCase();
  const games = window.GAMES.filter(game =>
    (category === "All" || game.category === category) &&
    `${game.title} ${game.description} ${game.category}`.toLowerCase().includes(query)
  );
  count.textContent = String(games.length).padStart(2, "0");
  grid.innerHTML = games.map((game, index) => `
    <article class="game-card" tabindex="0" role="button" aria-label="Play ${game.title}" data-id="${game.id}">
      <div class="game-thumb ${game.theme}">
        <span class="thumb-number">OFFGRID / ${String(index + 1).padStart(2, "0")}</span>
        <span class="thumb-art">${game.symbol}</span><span class="thumb-play">▶</span>
      </div>
      <div class="game-info"><div class="game-meta"><span>${game.category.toUpperCase()}</span><span>HTML5 / WEB</span></div>
        <h3>${game.title}</h3><p>${game.description}</p></div>
    </article>`).join("");
  emptyState.hidden = games.length !== 0;
  grid.querySelectorAll(".game-card").forEach(card => {
    card.addEventListener("click", () => launchGame(card.dataset.id));
    card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); launchGame(card.dataset.id); } });
  });
}
function launchGame(id) {
  currentGame = window.GAMES.find(game => game.id === id);
  if (!currentGame) return;
  document.querySelector("#playerName").textContent = currentGame.title;
  document.querySelector("#playerCategory").textContent = currentGame.category.toUpperCase();
  document.querySelector("#gameFrame").src = currentGame.path;
  document.querySelector("#playerOverlay").classList.add("open");
  document.querySelector("#playerOverlay").setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
function closePlayer() {
  document.querySelector("#playerOverlay").classList.remove("open");
  document.querySelector("#playerOverlay").setAttribute("aria-hidden", "true");
  document.querySelector("#gameFrame").src = "about:blank";
  document.body.style.overflow = "";
}
searchInput.addEventListener("input", renderGames);
document.querySelectorAll(".filter").forEach(button => button.addEventListener("click", () => {
  document.querySelector(".filter.active")?.classList.remove("active");
  button.classList.add("active"); category = button.dataset.category; renderGames();
}));
document.querySelectorAll(".nav-link").forEach(button => button.addEventListener("click", () => {
  document.querySelector(".nav-link.active")?.classList.remove("active"); button.classList.add("active");
  category = "All"; searchInput.value = "";
  document.querySelectorAll(".filter").forEach(b => b.classList.toggle("active", b.dataset.category === "All"));
  if (button.dataset.view === "new") { // New releases are displayed first; add newest entries at the top of games.js.
    window.GAMES.reverse();
  } else if (button.dataset.view === "discover") {
    window.GAMES.sort((a,b) => a.id.localeCompare(b.id));
  }
  renderGames(); document.querySelector("#games").scrollIntoView({behavior:"smooth"});
}));
document.querySelector("#backButton").addEventListener("click", closePlayer);
document.querySelector("#reloadButton").addEventListener("click", () => {
  if (currentGame) document.querySelector("#gameFrame").src = currentGame.path;
});
document.querySelector("#fullscreenButton").addEventListener("click", async () => {
  const frame = document.querySelector("#gameFrame");
  try { if (document.fullscreenElement) await document.exitFullscreen(); else await frame.requestFullscreen(); } catch {}
});
document.querySelector("#aboutButton").addEventListener("click", () => document.querySelector("#aboutModal").classList.add("open"));
document.querySelector("#closeAbout").addEventListener("click", () => document.querySelector("#aboutModal").classList.remove("open"));
document.querySelector("#modalOkay").addEventListener("click", () => document.querySelector("#aboutModal").classList.remove("open"));
document.addEventListener("keydown", e => { if (e.key === "Escape") { closePlayer(); document.querySelector("#aboutModal").classList.remove("open"); } });
renderGames();