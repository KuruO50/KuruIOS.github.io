(() => {
  const $ = (selector) => document.querySelector(selector);
  const grid = $("#gameGrid"), searchInput = $("#searchInput"), emptyState = $("#emptyState"), count = $("#gameCount");
  const arcadeWindow = $("#arcadeWindow"), infoWindow = $("#infoWindow"), playerOverlay = $("#playerOverlay");
  const gameFrame = $("#gameFrame"), cursor = $("#customCursor");
  let category = "All", currentGame = null, maximized = false, dragging = false, dragOffsetX = 0, dragOffsetY = 0;

  function renderGames() {
    const query = searchInput.value.trim().toLowerCase();
    const games = (window.GAMES || []).filter(game =>
      (category === "All" || game.category === category) &&
      `${game.title} ${game.description} ${game.category}`.toLowerCase().includes(query)
    );
    count.textContent = String(games.length).padStart(2, "0");
    grid.innerHTML = games.map((game, index) => `
      <article class="game-card" tabindex="0" role="button" aria-label="Play ${game.title}" data-id="${game.id}">
        <div class="game-thumb ${game.theme || ""}">
          <span class="thumb-number">OFFGRID / ${String(index + 1).padStart(2, "0")}</span>
          <span class="thumb-art">${game.symbol || "✦"}</span><span class="thumb-play">▶ LAUNCH</span>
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
  function showWindow(win) {
    win.classList.remove("minimized");
    win.classList.add("open");
    if (win === arcadeWindow) $("#arcadeTask").classList.add("active");
  }
  function openArcade() { showWindow(arcadeWindow); $("#startMenu").classList.remove("open"); }
  function openAbout() { showWindow(infoWindow); $("#startMenu").classList.remove("open"); }
  function launchGame(id) {
    currentGame = (window.GAMES || []).find(game => game.id === id);
    if (!currentGame) return;
    $("#playerName").textContent = currentGame.title + ".EXE";
    $("#playerCategory").textContent = currentGame.category.toUpperCase();
    gameFrame.src = currentGame.path;
    playerOverlay.classList.add("open");
    playerOverlay.setAttribute("aria-hidden", "false");
  }
  function closePlayer() {
    playerOverlay.classList.remove("open");
    playerOverlay.setAttribute("aria-hidden", "true");
    gameFrame.src = "about:blank";
  }
  function closeWindow(win) { win.classList.remove("open","maximized","minimized"); if (win === arcadeWindow) $("#arcadeTask").classList.remove("active"); }
  function updateClock() {
    const now = new Date(), time = now.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});
    $("#systemClock").textContent = time; $("#taskClock").textContent = time;
  }
  searchInput.addEventListener("input", renderGames);
  document.querySelectorAll(".filter").forEach(button => button.addEventListener("click", () => {
    document.querySelector(".filter.active")?.classList.remove("active");
    button.classList.add("active"); category = button.dataset.category; renderGames();
  }));
  document.querySelectorAll("[data-open]").forEach(button => button.addEventListener("click", () => {
    const app = button.dataset.open;
    if (app === "arcade" || app === "library") openArcade();
    if (app === "about") openAbout();
  }));
  document.querySelectorAll("[data-close]").forEach(button => button.addEventListener("click", () => closeWindow($("#"+button.dataset.close))));
  $("#aboutButton").addEventListener("click", openAbout);
  $("#closeButton").addEventListener("click", () => closeWindow(arcadeWindow));
  $("#minimizeButton").addEventListener("click", () => { arcadeWindow.classList.add("minimized"); $("#arcadeTask").classList.remove("active"); });
  $("#arcadeTask").addEventListener("click", openArcade);
  $("#maximizeButton").addEventListener("click", () => {
    maximized = !maximized; arcadeWindow.classList.toggle("maximized", maximized);
    $("#maximizeButton").textContent = maximized ? "❐" : "□";
  });
  $("#startButton").addEventListener("click", () => $("#startMenu").classList.toggle("open"));
  document.addEventListener("click", e => { if (!e.target.closest("#startMenu,#startButton")) $("#startMenu").classList.remove("open"); });
  $("#backButton").addEventListener("click", closePlayer);
  $("#reloadButton").addEventListener("click", () => { if (currentGame) gameFrame.src = currentGame.path; });
  $("#fullscreenButton").addEventListener("click", async () => {
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await gameFrame.requestFullscreen(); } catch (_) {}
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") { closePlayer(); infoWindow.classList.remove("open"); $("#startMenu").classList.remove("open"); }
  });

  // Drag the arcade window by its titlebar. The maximize state stays fixed.
  $("#arcadeTitlebar").addEventListener("pointerdown", e => {
    if (e.target.closest("button") || arcadeWindow.classList.contains("maximized")) return;
    dragging = true;
    const rect = arcadeWindow.getBoundingClientRect();
    dragOffsetX = e.clientX - rect.left; dragOffsetY = e.clientY - rect.top;
    arcadeWindow.style.left = rect.left + "px"; arcadeWindow.style.top = rect.top + "px";
    arcadeWindow.style.transform = "none"; arcadeWindow.setPointerCapture(e.pointerId);
    arcadeWindow.classList.add("dragging");
  });
  $("#arcadeTitlebar").addEventListener("pointermove", e => {
    if (!dragging) return;
    const x = Math.max(0, Math.min(innerWidth - 120, e.clientX - dragOffsetX));
    const y = Math.max(42, Math.min(innerHeight - 80, e.clientY - dragOffsetY));
    arcadeWindow.style.left = x + "px"; arcadeWindow.style.top = y + "px";
  });
  function stopDrag() { if (!dragging) return; dragging = false; arcadeWindow.classList.remove("dragging"); }
  $("#arcadeTitlebar").addEventListener("pointerup", stopDrag);
  $("#arcadeTitlebar").addEventListener("pointercancel", stopDrag);

  // Hand cursor: animated SVG wobble + hand/pointer/grab/text states.
  let pressed = false;
  function setCursorMode(target) {
    if (pressed || dragging) { cursor.dataset.mode = "grab"; return; }
    if (target?.closest?.("input,textarea,select,[contenteditable=true]")) { cursor.dataset.mode = "text"; return; }
    if (target?.closest?.("button,a,[role=button],.game-card")) { cursor.dataset.mode = "pointer"; return; }
    cursor.dataset.mode = "default";
  }
  document.addEventListener("pointermove", e => {
    cursor.classList.add("visible");
    cursor.style.left = e.clientX + "px"; cursor.style.top = e.clientY + "px";
    setCursorMode(e.target);
  });
  document.addEventListener("pointerdown", e => { pressed = true; setCursorMode(e.target); });
  document.addEventListener("pointerup", e => { pressed = false; setCursorMode(e.target); });
  document.addEventListener("pointerleave", () => cursor.classList.remove("visible"));
  document.addEventListener("pointerenter", () => cursor.classList.add("visible"));
  document.addEventListener("mouseover", e => setCursorMode(e.target));
  const turbulence = $("#cursor-noise");
  let seed = 1;
  setInterval(() => { seed = seed % 8 + 1; turbulence.setAttribute("seed", seed); }, 180);
  updateClock(); setInterval(updateClock, 15000);
  renderGames();
})();