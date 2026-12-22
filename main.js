(function () {
  const games = window.GAMES || [];
  const n = games.length;
  const ring = document.getElementById('ring');
  const nameEl = document.getElementById('name');
  const glow = document.getElementById('glow');
  const loader = document.getElementById('loader');
  const fill = document.getElementById('fill');
  const pct = document.getElementById('pct');
  const player = document.getElementById('player');
  const frame = document.getElementById('frame');
  const lname = document.getElementById('lname');

  // Radius so cards sit evenly around a circle (grows as you add games)
  const R = n <= 1 ? 0 : Math.max(280, 240 / (2 * Math.tan(Math.PI / n)));
  const STEP = n ? 360 / n : 0;
  let idx = 0, timer = null;

  function symbolHTML(g) {
    if (!g.symbol) return '<span class="letter">' + g.title.charAt(0) + '</span>';
    if (g.symbol.trim().charAt(0) === '<') return g.symbol;
    return '<img src="' + g.symbol + '" alt="">';
  }

  function build() {
    if (!n) { nameEl.textContent = 'NO GAMES YET'; return; }
    ring.innerHTML = games.map((g, i) =>
      '<div class="card" data-i="' + i + '">' +
        '<div class="thumb">' + symbolHTML(g) + '</div>' +
        '<div class="ctitle">' + g.title + '</div>' +
        '<div class="cdesc">' + (g.desc || '') + '</div>' +
      '</div>'
    ).join('');
    ring.querySelectorAll('.card').forEach(card => {
      card.addEventListener('click', () => {
        const i = +card.dataset.i;
        if (i === idx) launch(); else select(i);
      });
    });
    update();
  }

  function update() {
    ring.style.transform = 'rotateY(' + (-idx * STEP) + 'deg)';
    ring.querySelectorAll('.card').forEach((card, i) => {
      card.style.transform = 'rotateY(' + (i * STEP) + 'deg) translateZ(' + R + 'px)';
      card.classList.toggle('front', i === idx);
    });
    nameEl.textContent = games[idx].title.toUpperCase();
  }

  function select(i) { idx = (i + n) % n; update(); }
  function step(dir) { if (n > 1) select(idx + dir); }

  function launch() {
    if (!n) return;
    const card = ring.querySelector('.card.front');
    if (card) card.classList.add('launch');
    setTimeout(() => glow.classList.add('show'), 450);
    setTimeout(() => runLoader(games[idx]), 900);
  }

  function runLoader(game) {
    lname.textContent = game.title.toUpperCase();
    loader.classList.add('show');
    let p = 0;
    clearInterval(timer);
    timer = setInterval(() => {
      p = Math.min(100, p + 3 + Math.random() * 6);
      fill.style.width = p + '%';
      pct.textContent = Math.floor(p) + '%';
      if (p >= 100) {
        clearInterval(timer); timer = null;
        setTimeout(() => {
          loader.classList.remove('show');
          frame.src = game.path;
          player.classList.add('show');
        }, 300);
      }
    }, 90);
  }

  function closeGame() {
    player.classList.remove('show');
    frame.src = 'about:blank';
    glow.classList.remove('show');
    ring.querySelectorAll('.card.launch').forEach(c => c.classList.remove('launch'));
    update();
  }

  document.getElementById('prev').addEventListener('click', () => step(-1));
  document.getElementById('next').addEventListener('click', () => step(1));
  document.getElementById('play').addEventListener('click', launch);
  document.getElementById('exit').addEventListener('click', closeGame);

  document.addEventListener('keydown', e => {
    if (player.classList.contains('show')) return;
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'Enter') launch();
  });

  build();
})();
