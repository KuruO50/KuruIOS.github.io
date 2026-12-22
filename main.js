    /* =========================
       WIGGLE PAINT FILTER (~120ms)
       ========================= */
    const wiggleTurbulence = document.getElementById('wiggle-turbulence');
    let wiggleSeed = 1;
    setInterval(() => {
      if (wiggleTurbulence) {
        wiggleSeed = (wiggleSeed % 99) + 1;
        wiggleTurbulence.setAttribute('seed', String(wiggleSeed));
      }
    }, 120);

    /* =========================
       CUSTOM WIGGLE HAND CURSOR
       ========================= */
    const customCursor = document.getElementById('custom-cursor');
    let isPointerDown = false;
    let isDraggingWindow = false;

    function updateCursorMode(target) {
      if (isDraggingWindow || isPointerDown) {
        customCursor.setAttribute('data-mode', 'grab');
        return;
      }
      if (!target || !target.closest) {
        customCursor.setAttribute('data-mode', 'default');
        return;
      }
      if (target.closest('input, textarea, select')) {
        customCursor.setAttribute('data-mode', 'text');
        return;
      }
      if (target.closest('button, a, .ctrl-btn, .side-app, .site-card, #crt-screen, .tab-btn, .ttt-cell')) {
        customCursor.setAttribute('data-mode', 'pointer');
        return;
      }
      customCursor.setAttribute('data-mode', 'default');
    }

    document.addEventListener('mousemove', (e) => {
      customCursor.classList.add('visible');
      customCursor.style.left = e.clientX + 'px';
      customCursor.style.top = e.clientY + 'px';
      updateCursorMode(e.target);
    });
    document.addEventListener('mousedown', (e) => {
      isPointerDown = true;
      updateCursorMode(e.target);
    });
    document.addEventListener('mouseup', (e) => {
      isPointerDown = false;
      isDraggingWindow = false;
      updateCursorMode(e.target);
    });
    document.addEventListener('mouseleave', () => {
      customCursor.classList.remove('visible');
    });

    /* =========================
       BOOT SEQUENCE
       ========================= */
    const crtScreen = document.getElementById('crt-screen');
    const blueCodeEl = document.getElementById('blue-code');
    const computerWrapper = document.getElementById('computer-wrapper');
    const bootStage = document.getElementById('boot-stage');
    const loadingStage = document.getElementById('loading-stage');
    const loadingLog = document.getElementById('loading-log');
    const osDesktop = document.getElementById('os-desktop');
    let bootStarted = false;

    const blueCodeLines = [
      '0x001F4A MOV EAX, 0xKURU',
      '0x001F50 INIT CRT_SCAN_60HZ... OK',
      '0x001F58 MEM_TEST 640KB / 640KB PASS',
      '0x001F62 LOAD MONOCHROME_PALETTE [0px]',
      '0x001F6C BIND WIGGLE_FILTER_SEED=120ms',
      '0x001F74 MOUNT /dev/notes -> localStorage',
      '0x001F80 START KURU.NET_ENGINE',
      '0x001F8C EXEC KURU_IOS_LOADER.BIN',
      '0x001F94 >>> TRANSFERRING VIDEO BUFFER...'
    ];

    const osLoadingLines = [
      '[0.01] Initializing KuruIOS kernel...',
      '[0.18] Configuring monochrome display driver (0px edge mode)...',
      '[0.42] Loading font subsystem: Arial...',
      '[0.69] Mounting left-side app rail...',
      '[0.95] Starting window compositor & wiggle hand cursor...',
      '[1.24] Initializing Browser, Games, kuruChat, kuruGram...',
      '[1.61] Connecting hourly community scheduler...',
      '[1.98] Launching desktop interface...',
      '[2.20] System ready.'
    ];

    function startBootSequence() {
      if (bootStarted) return;
      bootStarted = true;
      crtScreen.classList.add('blue-mode');
      blueCodeEl.textContent = '';

      let lineIdx = 0;
      const blueInterval = setInterval(() => {
        if (lineIdx < blueCodeLines.length) {
          blueCodeEl.textContent += blueCodeLines[lineIdx] + '\n';
          lineIdx++;
        } else {
          clearInterval(blueInterval);
          setTimeout(() => {
            computerWrapper.classList.add('zoom-in');
            setTimeout(() => {
              bootStage.classList.add('hidden');
              startLoadingLog();
            }, 680);
          }, 260);
        }
      }, 95);
    }

    function startLoadingLog() {
      loadingStage.classList.add('active');
      loadingLog.textContent = '';
      let i = 0;
      let charIdx = 0;

      function typeNextChar() {
        if (i >= osLoadingLines.length) {
          setTimeout(() => {
            loadingStage.classList.add('fade-out');
            osDesktop.classList.add('visible');
            setTimeout(() => {
              loadingStage.style.display = 'none';
            }, 420);
          }, 420);
          return;
        }
        const line = osLoadingLines[i];
        if (charIdx < line.length) {
          loadingLog.textContent += line[charIdx];
          charIdx++;
          setTimeout(typeNextChar, 14);
        } else {
          loadingLog.textContent += '\n';
          i++;
          charIdx = 0;
          setTimeout(typeNextChar, 110);
        }
      }
      typeNextChar();
    }

    crtScreen.addEventListener('click', startBootSequence);
    crtScreen.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') startBootSequence();
    });

    /* =========================
       CLOCK & WINDOW MANAGER
       ========================= */
    let topZ = 10;

    function formatTime() {
      const now = new Date();
      let h = now.getHours();
      const m = String(now.getMinutes()).padStart(2, '0');
      const ampm = h >= 12 ? 'PM' : 'AM';
      h = h % 12 || 12;
      return `${h}:${m} ${ampm}`;
    }

    function updateClock() {
      const el = document.getElementById('clock');
      if (el) el.textContent = formatTime();
    }
    updateClock();
    setInterval(updateClock, 15000);

    function focusWindow(win) {
      if (!win) return;
      topZ++;
      win.style.zIndex = topZ;
      renderTaskbarTabs();
    }

    function renderTaskbarTabs() {
      const bar = document.getElementById('taskbar-windows');
      if (!bar) return;
      const openWins = Array.from(document.querySelectorAll('.window.open'));
      bar.innerHTML = openWins.map(win => {
        const id = win.id.replace('win-', '');
        const titleEl = win.querySelector('.title');
        const label = titleEl ? titleEl.textContent : id;
        const active = !win.classList.contains('minimized') && Number(win.style.zIndex || 0) === topZ;
        return `<button type="button" class="taskbar-tab${active ? ' active' : ''}" onclick="toggleApp('${id}')">${label}</button>`;
      }).join('');
    }

    function toggleApp(id) {
      const win = document.getElementById('win-' + id);
      const dock = document.getElementById('dock-' + id);
      if (!win) return;
      if (!win.classList.contains('open')) {
        win.classList.add('open');
        win.classList.remove('minimized');
        if (dock) dock.classList.add('running');
        focusWindow(win);
      } else if (win.classList.contains('minimized')) {
        win.classList.remove('minimized');
        focusWindow(win);
      } else {
        focusWindow(win);
      }
      if (id === 'games' && typeof drawSnake === 'function') drawSnake();
      if (id === 'terminal') {
        const tIn = document.getElementById('term-input');
        if (tIn) setTimeout(() => tIn.focus(), 60);
      }
      renderTaskbarTabs();
    }

    function closeApp(id) {
      const win = document.getElementById('win-' + id);
      const dock = document.getElementById('dock-' + id);
      if (!win) return;
      win.classList.remove('open', 'minimized', 'maximized');
      if (dock) dock.classList.remove('running');
      renderTaskbarTabs();
    }

    function minimizeApp(id) {
      const win = document.getElementById('win-' + id);
      if (!win) return;
      win.classList.add('minimized');
      renderTaskbarTabs();
    }

    function maximizeApp(id) {
      const win = document.getElementById('win-' + id);
      if (!win) return;
      win.classList.toggle('maximized');
      focusWindow(win);
    }

    function toggleStartMenu() {
      const menu = document.getElementById('start-menu');
      const btn = document.getElementById('start-btn');
      if (!menu) return;
      const open = menu.classList.toggle('open');
      if (btn) btn.classList.toggle('active', open);
    }

    function closeStartMenu() {
      const menu = document.getElementById('start-menu');
      const btn = document.getElementById('start-btn');
      if (menu) menu.classList.remove('open');
      if (btn) btn.classList.remove('active');
    }

    document.addEventListener('click', (e) => {
      const menu = document.getElementById('start-menu');
      const btn = document.getElementById('start-btn');
      if (!menu || !menu.classList.contains('open')) return;
      if (!menu.contains(e.target) && (!btn || !btn.contains(e.target))) {
        closeStartMenu();
      }
    });

    document.querySelectorAll('.window').forEach(win => {
      win.addEventListener('mousedown', () => focusWindow(win));
    });

    document.querySelectorAll('.titlebar').forEach(bar => {
      bar.addEventListener('mousedown', (e) => {
        if (e.target.closest('.ctrl-btn')) return;
        const win = document.getElementById(bar.dataset.window);
        if (win.classList.contains('maximized')) return;

        focusWindow(win);
        const startX = e.clientX;
        const startY = e.clientY;
        const parentRect = win.parentElement.getBoundingClientRect();
        const rect = win.getBoundingClientRect();
        win.classList.add('dragging');
        isDraggingWindow = true;
        updateCursorMode(e.target);

        function onMove(ev) {
          const nextLeft = Math.max(0, (rect.left - parentRect.left) + (ev.clientX - startX));
          const nextTop = Math.max(0, (rect.top - parentRect.top) + (ev.clientY - startY));
          win.style.left = nextLeft + 'px';
          win.style.top = nextTop + 'px';
        }

        function onUp() {
          win.classList.remove('dragging');
          isDraggingWindow = false;
          document.removeEventListener('mousemove', onMove);
          document.removeEventListener('mouseup', onUp);
        }

        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
      });
    });

    /* =========================
       NOTES & SETTINGS
       ========================= */
    const notesInput = document.getElementById('notes-input');
    try {
      notesInput.value = localStorage.getItem('kuru-ios-notes') || '';
      notesInput.addEventListener('input', () => {
        localStorage.setItem('kuru-ios-notes', notesInput.value);
      });
    } catch (_) {}

    function toggleTheme() {
      document.body.classList.toggle('inverted');
      drawSnake();
    }

    /* =========================
       CALCULATOR
       ========================= */
    const calcDisplay = document.getElementById('calc-display');
    function calcInput(val) {
      if (calcDisplay.value === '0' || calcDisplay.value === 'Error') calcDisplay.value = val;
      else calcDisplay.value += val;
    }
    function calcClear() { calcDisplay.value = '0'; }
    function calcEqual() {
      try { calcDisplay.value = String(Function('return (' + calcDisplay.value + ')')()); }
      catch (_) { calcDisplay.value = 'Error'; }
    }

    /* =========================
       SHARED WIGGLE SVG ART
       ========================= */
    const svgArt = {
      cat: `<svg class="wiggle-art" viewBox="0 0 120 90" width="120" height="90" xmlns="http://www.w3.org/2000/svg">
        <polygon points="28,40 34,14 52,32" fill="none" stroke="currentColor" stroke-width="3"/>
        <polygon points="92,40 86,14 68,32" fill="none" stroke="currentColor" stroke-width="3"/>
        <rect x="28" y="32" width="64" height="46" fill="none" stroke="currentColor" stroke-width="3"/>
        <circle cx="48" cy="50" r="4" fill="currentColor"/>
        <circle cx="72" cy="50" r="4" fill="currentColor"/>
        <path d="M54 62 L60 66 L66 62" fill="none" stroke="currentColor" stroke-width="2.5"/>
        <line x1="16" y1="56" x2="36" y2="56" stroke="currentColor" stroke-width="2"/>
        <line x1="84" y1="56" x2="104" y2="56" stroke="currentColor" stroke-width="2"/>
      </svg>`,
      mountain: `<svg class="wiggle-art" viewBox="0 0 120 90" width="120" height="90" xmlns="http://www.w3.org/2000/svg">
        <rect x="6" y="6" width="108" height="78" fill="none" stroke="currentColor" stroke-width="2.5"/>
        <polygon points="10,78 46,24 80,78" fill="none" stroke="currentColor" stroke-width="3"/>
        <polygon points="50,78 82,36 110,78" fill="none" stroke="currentColor" stroke-width="3"/>
        <circle cx="92" cy="22" r="7" fill="none" stroke="currentColor" stroke-width="2.5"/>
      </svg>`,
      moon: `<svg class="wiggle-art" viewBox="0 0 120 90" width="120" height="90" xmlns="http://www.w3.org/2000/svg">
        <rect x="6" y="6" width="108" height="78" fill="none" stroke="currentColor" stroke-width="2.5"/>
        <path d="M68 20 A24 24 0 1 0 68 68 A18 18 0 1 1 68 20 Z" fill="none" stroke="currentColor" stroke-width="3"/>
        <line x1="22" y1="22" x2="28" y2="22" stroke="currentColor" stroke-width="2.5"/>
        <line x1="25" y1="19" x2="25" y2="25" stroke="currentColor" stroke-width="2.5"/>
        <circle cx="94" cy="34" r="2" fill="currentColor"/>
        <circle cx="88" cy="64" r="2" fill="currentColor"/>
      </svg>`,
      smile: `<svg class="wiggle-art" viewBox="0 0 120 90" width="120" height="90" xmlns="http://www.w3.org/2000/svg">
        <rect x="30" y="15" width="60" height="60" fill="none" stroke="currentColor" stroke-width="3"/>
        <rect x="44" y="31" width="8" height="10" fill="currentColor"/>
        <rect x="68" y="31" width="8" height="10" fill="currentColor"/>
        <path d="M44 54 L52 60 L68 60 L76 54" fill="none" stroke="currentColor" stroke-width="3"/>
      </svg>`
    };

    /* =========================
       GAMES: SNAKE & TIC-TAC-TOE
       ========================= */
    function switchGameTab(tab) { openGame(tab); }
    showGameLibrary();

    function showGameLibrary() {
      document.getElementById('games-library').style.display = 'block';
      document.getElementById('games-back').style.display = 'none';
      ['game-snake','game-ttt','game-neon'].forEach(id => document.getElementById(id).style.display = 'none');
    }
    function openGame(tab) {
      const panels = { snake: 'game-snake', ttt: 'game-ttt', neon: 'game-neon' };
      if (!panels[tab]) return;
      document.getElementById('games-library').style.display = 'none';
      document.getElementById('games-back').style.display = 'block';
      for (const k in panels) document.getElementById(panels[k]).style.display = k === tab ? 'flex' : 'none';
      if (tab === 'snake') drawSnake();
      else if (tab === 'ttt') renderTTT();
      else drawNeon();
    }
    function setGameCat(btn) {
      document.querySelectorAll('.gchip').forEach(b => b.classList.toggle('active', b === btn));
      filterGames();
    }
    function filterGames() {
      const cat = document.querySelector('.gchip.active').dataset.cat;
      const q = document.getElementById('games-search').value.trim().toLowerCase();
      let shown = 0;
      document.querySelectorAll('#games-grid .gcard').forEach(c => {
        const ok = (cat === 'All' || c.dataset.cat === cat) && c.dataset.title.includes(q);
        c.style.display = ok ? '' : 'none';
        if (ok) shown++;
      });
      document.getElementById('games-empty').style.display = shown ? 'none' : 'block';
    }

    /* =========================
       NEON DASH (from OFFGRID arcade)
       ========================= */
    const nCanvas = document.getElementById('neon-canvas');
    const nCtx = nCanvas.getContext('2d');
    let neon = null, neonTimer = null, neonKeys = { left: false, right: false };
    function neonReset() {
      neon = { x: 100, y: 205, w: 40, h: 14, blocks: [], score: 0, spawn: 0, alive: true, running: true };
    }
    function drawNeon(msg) {
      nCtx.clearRect(0, 0, nCanvas.width, nCanvas.height);
      nCtx.strokeStyle = '#1d2b1d'; nCtx.lineWidth = 1;
      for (let i = 0; i < 8; i++) { nCtx.beginPath(); nCtx.moveTo(i * 35, 0); nCtx.lineTo(i * 35, nCanvas.height); nCtx.stroke(); }
      if (!neon) {
        nCtx.fillStyle = '#c5f467'; nCtx.font = '14px monospace'; nCtx.textAlign = 'center';
        nCtx.fillText('PRESS START', 120, 120); return;
      }
      nCtx.fillStyle = '#c5f467'; nCtx.fillRect(neon.x, neon.y, neon.w, neon.h);
      nCtx.fillStyle = '#79b64a';
      for (const b of neon.blocks) nCtx.fillRect(b.x, b.y, b.w, b.h);
      if (msg) {
        nCtx.fillStyle = '#e9f4df'; nCtx.font = 'bold 20px monospace'; nCtx.textAlign = 'center';
        nCtx.fillText('GAME OVER', 120, 110);
        nCtx.font = '11px monospace'; nCtx.fillText('PRESS START TO RETRY', 120, 130);
      }
    }
    function neonTick() {
      if (!neon || !neon.running) return;
      if (neonKeys.left || neonKeys.right) {
        neon.x += (neonKeys.right ? 4 : -4);
      }
      neon.x = Math.max(0, Math.min(nCanvas.width - neon.w, neon.x));
      neon.spawn++;
      if (neon.spawn > 22) {
        neon.blocks.push({ x: Math.random() * (nCanvas.width - 30), y: -20, w: 20 + Math.random() * 30, h: 14 + Math.random() * 14, s: 2 + Math.min(neon.score / 120, 3) });
        neon.spawn = 0;
      }
      for (const b of neon.blocks) {
        b.y += b.s;
        if (neon.x < b.x + b.w && neon.x + neon.w > b.x && neon.y < b.y + b.h && neon.y + neon.h > b.y) {
          neon.running = false; clearInterval(neonTimer); neonTimer = null;
          drawNeon(true); return;
        }
      }
      neon.blocks = neon.blocks.filter(b => b.y < nCanvas.height + 20);
      neon.score += 0.12;
      document.getElementById('neon-score').textContent = Math.floor(neon.score);
      drawNeon(false);
    }
    function startNeon() {
      neonReset();
      document.getElementById('neon-score').textContent = 0;
      if (neonTimer) clearInterval(neonTimer);
      neonTimer = setInterval(neonTick, 16);
      drawNeon(false);
    }
    function neonMove(dir) {
      if (!neon || !neon.running) return;
      neon.x += dir * 14;
      neon.x = Math.max(0, Math.min(nCanvas.width - neon.w, neon.x));
    }
    addEventListener('keydown', e => {
      if (document.getElementById('game-neon').style.display !== 'flex') return;
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') { neonKeys.left = true; e.preventDefault(); }
      if (k === 'arrowright' || k === 'd') { neonKeys.right = true; e.preventDefault(); }
    });
    addEventListener('keyup', e => {
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') neonKeys.left = false;
      if (k === 'arrowright' || k === 'd') neonKeys.right = false;
    });

    const sCanvas = document.getElementById('snake-canvas');
    const sCtx = sCanvas.getContext('2d');
    const gridSize = 15;
    const tileCount = sCanvas.width / gridSize;
    let snake = [{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }];
    let sDir = { x: 1, y: 0 };
    let sFood = { x: 12, y: 8 };
    let sScore = 0;
    let sTimer = null;
    let sGameOver = false;

    function placeFood() {
      let fx, fy;
      do {
        fx = Math.floor(Math.random() * tileCount);
        fy = Math.floor(Math.random() * tileCount);
      } while (snake.some(p => p.x === fx && p.y === fy));
      sFood = { x: fx, y: fy };
    }

    function drawSnake() {
      if (!sCtx) return;
      const inverted = document.body.classList.contains('inverted');
      const bg = inverted ? '#000000' : '#ffffff';
      const fg = inverted ? '#ffffff' : '#000000';
      const gridColor = inverted ? '#222222' : '#e6e6e6';

      sCtx.fillStyle = bg;
      sCtx.fillRect(0, 0, sCanvas.width, sCanvas.height);

      sCtx.strokeStyle = gridColor;
      sCtx.lineWidth = 1;
      for (let i = 0; i <= tileCount; i++) {
        const pos = i * gridSize + 0.5;
        sCtx.beginPath();
        sCtx.moveTo(pos, 0);
        sCtx.lineTo(pos, sCanvas.height);
        sCtx.stroke();
        sCtx.beginPath();
        sCtx.moveTo(0, pos);
        sCtx.lineTo(sCanvas.width, pos);
        sCtx.stroke();
      }

      sCtx.fillStyle = fg;
      sCtx.fillRect(sFood.x * gridSize + 2, sFood.y * gridSize + 2, gridSize - 4, gridSize - 4);

      snake.forEach((part, idx) => {
        sCtx.fillStyle = fg;
        sCtx.fillRect(part.x * gridSize + 1, part.y * gridSize + 1, gridSize - 2, gridSize - 2);
        if (idx === 0) {
          sCtx.fillStyle = bg;
          sCtx.fillRect(part.x * gridSize + 5, part.y * gridSize + 5, 3, 3);
        }
      });

      if (sGameOver) {
        sCtx.fillStyle = inverted ? 'rgba(0,0,0,0.75)' : 'rgba(255,255,255,0.85)';
        sCtx.fillRect(0, 92, sCanvas.width, 56);
        sCtx.fillStyle = fg;
        sCtx.font = 'bold 16px Arial';
        sCtx.textAlign = 'center';
        sCtx.fillText('GAME OVER', sCanvas.width / 2, 118);
        sCtx.font = '12px Arial';
        sCtx.fillText('Press Restart to play again', sCanvas.width / 2, 136);
      }
    }

    function stepSnake() {
      const head = { x: snake[0].x + sDir.x, y: snake[0].y + sDir.y };
      if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount ||
          snake.some(p => p.x === head.x && p.y === head.y)) {
        clearInterval(sTimer);
        sTimer = null;
        sGameOver = true;
        document.getElementById('snake-start-btn').textContent = 'Restart';
        drawSnake();
        return;
      }
      snake.unshift(head);
      if (head.x === sFood.x && head.y === sFood.y) {
        sScore++;
        document.getElementById('snake-score').textContent = sScore;
        placeFood();
      } else {
        snake.pop();
      }
      drawSnake();
    }

    function startSnake() {
      if (sTimer) clearInterval(sTimer);
      snake = [{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }];
      sDir = { x: 1, y: 0 };
      sScore = 0;
      sGameOver = false;
      document.getElementById('snake-score').textContent = sScore;
      document.getElementById('snake-start-btn').textContent = 'Restart';
      placeFood();
      drawSnake();
      sTimer = setInterval(stepSnake, 130);
    }

    function setSnakeDir(dx, dy) {
      if (dx === -sDir.x && dy === -sDir.y) return;
      sDir = { x: dx, y: dy };
    }

    document.addEventListener('keydown', (e) => {
      const gamesWin = document.getElementById('win-games');
      if (!gamesWin.classList.contains('open') || gamesWin.classList.contains('minimized')) return;
      if (document.getElementById('game-snake').style.display === 'none') return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault();
      const k = e.key.toLowerCase();
      if (k === 'arrowup' || k === 'w') setSnakeDir(0, -1);
      if (k === 'arrowdown' || k === 's') setSnakeDir(0, 1);
      if (k === 'arrowleft' || k === 'a') setSnakeDir(-1, 0);
      if (k === 'arrowright' || k === 'd') setSnakeDir(1, 0);
    });

    let tttBoard = Array(9).fill('');
    let tttOver = false;
    const tttWins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

    function checkTTTWin(p) {
      return tttWins.some(([a,b,c]) => tttBoard[a] === p && tttBoard[b] === p && tttBoard[c] === p);
    }

    function renderTTT() {
      const boardEl = document.getElementById('ttt-board');
      boardEl.innerHTML = '';
      tttBoard.forEach((val, idx) => {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'ttt-cell';
        cell.textContent = val;
        cell.onclick = () => playTTT(idx);
        boardEl.appendChild(cell);
      });
    }

    function playTTT(idx) {
      if (tttOver || tttBoard[idx]) return;
      tttBoard[idx] = 'X';
      if (checkTTTWin('X')) {
        document.getElementById('ttt-status').textContent = 'You win!';
        tttOver = true;
        renderTTT();
        return;
      }
      if (!tttBoard.includes('')) {
        document.getElementById('ttt-status').textContent = 'Draw!';
        tttOver = true;
        renderTTT();
        return;
      }
      const empty = tttBoard.map((v, i) => v === '' ? i : -1).filter(i => i !== -1);
      const aiMove = empty[Math.floor(Math.random() * empty.length)];
      tttBoard[aiMove] = 'O';
      if (checkTTTWin('O')) {
        document.getElementById('ttt-status').textContent = 'CPU wins!';
        tttOver = true;
      } else if (!tttBoard.includes('')) {
        document.getElementById('ttt-status').textContent = 'Draw!';
        tttOver = true;
      } else {
        document.getElementById('ttt-status').textContent = 'Your turn (X)';
      }
      renderTTT();
    }

    function resetTTT() {
      tttBoard = Array(9).fill('');
      tttOver = false;
      document.getElementById('ttt-status').textContent = 'Your turn (X)';
      renderTTT();
    }

    /* =========================
       ACTUAL BROWSER (kuru.net)
       ========================= */
    const bHistory = [];
    let bIndex = -1;

    const internalPages = {
      'kuru.net/downloads': () => `
        <div class="browser-internal">
          <h3 style="margin-bottom:6px;">kuru.net/downloads — Software</h3>
          <p style="font-size:12px;margin-bottom:10px;">Notes, Terminal, Settings, kuru.net, and Tapes are built in. Download any extra apps you want:</p>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${optionalApps.map(app => {
              const installed = installedApps.includes(app.id);
              return `<div style="display:flex;justify-content:space-between;align-items:center;border:1px solid var(--border);padding:8px;">
                <div><strong>${app.label}</strong><div style="font-size:11px;opacity:0.75;">${app.desc}</div></div>
                <button type="button" class="bw-btn" onclick="${installed ? `uninstallApp('${app.id}')` : `installApp('${app.id}')`}">${installed ? 'Uninstall' : 'Download'}</button>
              </div>`;
            }).join('')}
          </div>
        </div>
      `,
      'kuru.net/home': () => `
        <div class="browser-internal">
          <h3 style="margin-bottom:6px;">kuru.net Search & Directory</h3>
          <form onsubmit="browserSearchSubmit(event)" style="display:flex;gap:6px;margin-bottom:10px;">
            <input type="text" id="kuru-search-input" class="bw-input" style="flex:1;" placeholder="Search kuru.net or type a web URL..." />
            <button type="submit" class="bw-btn">Search</button>
          </form>
          <div class="site-grid">
            <div class="site-card" onclick="browserNavigate('kuru.net/art')">${svgArt.cat}<div><strong>kuru.net/art</strong></div></div>
            <div class="site-card" onclick="browserNavigate('kuru.net/radio')">${svgArt.moon}<div><strong>kuru.net/radio</strong></div></div>
            <div class="site-card" onclick="browserNavigate('kuru.net/zine')">${svgArt.mountain}<div><strong>kuru.net/zine</strong></div></div>
            <div class="site-card" onclick="browserNavigate('kuru.net/guestbook')">${svgArt.smile}<div><strong>kuru.net/guestbook</strong></div></div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;">
            <button type="button" class="bw-btn" onclick="browserNavigate('kuru.net/wiki')">wiki</button>
            <button type="button" class="bw-btn" onclick="browserNavigate('kuru.net/arcade')">arcade</button>
            <button type="button" class="bw-btn" onclick="browserNavigate('kuru.net/webring')">webring</button>
            <button type="button" class="bw-btn" onclick="browserNavigate('https://example.com')">example.com</button>
          </div>
        </div>
      `,
      'kuru.net/art': () => `
        <div class="browser-internal" style="text-align:center;">
          <h3>kuru.net/art — Monochrome Gallery</h3>
          <div class="site-grid">
            <div class="site-card">${svgArt.cat}<div>Wiggle Cat</div></div>
            <div class="site-card">${svgArt.mountain}<div>Ink Peaks</div></div>
            <div class="site-card">${svgArt.moon}<div>Night CRT</div></div>
            <div class="site-card">${svgArt.smile}<div>Pixel Face</div></div>
          </div>
        </div>
      `,
      'kuru.net/wiki': () => `
        <div class="browser-internal">
          <h3>kuru.net/wiki — Quick Guide</h3>
          <p style="margin:8px 0;font-size:12px;">
            Welcome to the minimal encyclopedia inside KuruIOS. You can type any real URL (like <strong>example.com</strong> or <strong>en.wikipedia.org</strong>) into the address bar above.
          </p>
          <p style="font-size:12px;">
            If a site blocks embedding with X-Frame-Options, use the <strong>Open in New Tab ↗</strong> button in the bottom bar.
          </p>
          <p style="font-size:11px;margin-top:10px;opacity:0.75;">
            note: stray links sometimes lead to <em>kuru.net/404</em>.
          </p>
        </div>
      `,
      'kuru.net/404': () => `
        <div class="browser-internal" style="text-align:center;padding:22px 12px;">
          <h2 style="letter-spacing:1px;margin-bottom:8px;">YOU ARE NOT SUPPOSED TO BE HERE</h2>
          <p style="font-size:12px;margin-bottom:12px;">
            the index missed this page. listen to the <strong>static</strong>.
          </p>
          <div style="border:1px dashed var(--border);padding:8px;font-size:11px;display:inline-block;">
            fragment recovered: <strong>/log_01</strong>
          </div>
        </div>
      `,
      'kuru.net/log_01': () => `
        <div class="browser-internal">
          <h3 style="margin-bottom:6px;">[ARCHIVED] kuru.net/log_01</h3>
          <div style="text-align:center;margin:8px 0;">${svgArt.moon}</div>
          <p style="font-size:12px;line-height:1.5;margin-bottom:8px;">
            <em>entry 01 — 03:14 AM</em><br/>
            The monitor kept humming even after I unplugged the keyboard. Someone left a locked folder called <strong>.hidden</strong> inside the Files app.
          </p>
          <p style="font-size:12px;margin-bottom:10px;">
            I wrote the password on the back of the cassette case: <strong>KURU</strong>.
          </p>
          <div style="border:1px dashed var(--border);padding:8px;text-align:center;margin-bottom:8px;">
            <button type="button" class="bw-btn" onclick="collectTape(0)">${discoveredTapes.includes(0) ? '✓ Tape 01 Collected' : 'Take Tape 01: First Boot'}</button>
          </div>
          <p style="font-size:11px;opacity:0.8;">
            (Also check <em>kuru.net/signal</em> when the clock turns.)
          </p>
        </div>
      `,
      'kuru.net/signal': () => `
        <div class="browser-internal" style="text-align:center;">
          <h3 style="margin-bottom:6px;">kuru.net/signal</h3>
          <div style="font-size:34px;font-weight:700;letter-spacing:2px;margin:10px 0;">104.7</div>
          <p style="font-size:12px;margin-bottom:10px;">
            Carrier wave detected. Low voice repeating three words beneath the tape hum.
          </p>
          <div style="border:1px dashed var(--border);padding:8px;text-align:center;margin-bottom:10px;">
            <button type="button" class="bw-btn" onclick="collectTape(1)">${discoveredTapes.includes(1) ? '✓ Tape 02 Collected' : 'Take Tape 02: Late Signal'}</button>
          </div>
          <div style="border:1px solid var(--border);padding:8px;font-size:12px;display:inline-block;">
            Open <strong>Terminal</strong> and run: <strong>decrypt</strong>
          </div>
        </div>
      `,
      'kuru.net/vault': () => `
        <div class="browser-internal" style="text-align:center;">
          <h3 style="margin-bottom:6px;">ARCHIVE_04 — UNLOCKED</h3>
          <svg class="wiggle-art" viewBox="0 0 180 90" width="180" height="90" xmlns="http://www.w3.org/2000/svg" style="margin:8px auto;display:block;">
            <rect x="10" y="10" width="160" height="70" fill="none" stroke="currentColor" stroke-width="2.5"/>
            <rect x="30" y="24" width="44" height="42" fill="none" stroke="currentColor" stroke-width="2"/>
            <rect x="106" y="24" width="44" height="42" fill="none" stroke="currentColor" stroke-width="2"/>
            <line x1="74" y1="45" x2="106" y2="45" stroke="currentColor" stroke-width="2.5"/>
            <circle cx="90" cy="45" r="5" fill="currentColor"/>
          </svg>
          <p style="font-size:12px;line-height:1.5;margin-bottom:10px;">
            You found the archive. Every tape, every hidden file, and every slow reply inside kuruChat was a breadcrumb left for the next person who clicked the CRT.
          </p>
          <div style="border:1px dashed var(--border);padding:8px;text-align:center;margin-bottom:8px;">
            <button type="button" class="bw-btn" onclick="collectTape(2)">${discoveredTapes.includes(2) ? '✓ Tape 03 Collected' : 'Take Tape 03: Archive 04'}</button>
          </div>
          <p style="font-size:11px;font-weight:700;">
            STATUS: TRANSMISSION COMPLETE
          </p>
        </div>
      `,
      'kuru.net/radio': () => `
        <div class="browser-internal">
          <h3>kuru.net/radio — late night fm</h3>
          <p style="font-size:12px;margin:4px 0 8px;">Tune into a monochrome synth loop straight from the CRT.</p>
          <div class="radio-box">
            <div style="font-size:28px;font-weight:700;letter-spacing:2px;" id="radio-freq">${radioPlaying ? radioFreq : '98.3 FM'}</div>
            <div style="font-size:11px;margin:4px 0 10px;" id="radio-status">${radioPlaying ? 'ON AIR — AMBIENT DRONE' : 'OFFLINE'}</div>
            <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;">
              <button type="button" class="bw-btn" onclick="toggleRadio()">${radioPlaying ? '■ Stop' : '▶ Tune In'}</button>
              <button type="button" class="bw-btn" onclick="switchRadioFreq('98.3 FM', 110)">98.3</button>
              <button type="button" class="bw-btn" onclick="switchRadioFreq('101.1 FM', 146.8)">101.1</button>
              <button type="button" class="bw-btn" onclick="switchRadioFreq('104.7 FM', 82.4)">104.7</button>
            </div>
          </div>
          <p style="font-size:11px;margin-top:8px;opacity:0.75;">(104.7 sounds strange after midnight...)</p>
        </div>
      `,
      'kuru.net/guestbook': () => `
        <div class="browser-internal">
          <h3>kuru.net/guestbook</h3>
          <form onsubmit="signGuestbook(event)" style="display:flex;flex-direction:column;gap:6px;margin:8px 0;">
            <input type="text" id="gb-name" class="bw-input" placeholder="Handle..." />
            <input type="text" id="gb-msg" class="bw-input" placeholder="Leave a message..." />
            <button type="submit" class="bw-btn" style="align-self:flex-start;">Sign Guestbook</button>
          </form>
          <div>
            ${guestbookEntries.map(g => `<div class="guestbook-entry"><strong>${g.name}</strong> <span style="opacity:0.65;font-size:10px;">${g.time}</span><div>${g.msg}</div></div>`).join('')}
          </div>
        </div>
      `,
      'kuru.net/zine': () => `
        <div class="browser-internal">
          <h3>kuru.net/zine — issue #01</h3>
          <p style="font-size:11px;margin-bottom:8px;">monochrome micro-zines written on a 0px screen.</p>
          <div class="zine-card">
            <strong>[01] why no rounded corners?</strong>
            <p style="margin-top:4px;">sharp edges make every pixel feel intentional. like paper cut with scissors.</p>
          </div>
          <div class="zine-card">
            <strong>[02] late night note</strong>
            <p style="margin-top:4px;">not every page is listed on the home screen. sometimes the radio knows more than the directory.</p>
          </div>
        </div>
      `,
      'kuru.net/arcade': () => `
        <div class="browser-internal" style="text-align:center;">
          <h3>kuru.net/arcade — mini luck box</h3>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0;">
            <div style="border:1px solid var(--border);padding:10px;">
              <div style="font-size:11px;font-weight:700;">COIN FLIP</div>
              <div id="arcade-coin" style="font-size:20px;font-weight:700;margin:8px 0;">---</div>
              <button type="button" class="bw-btn" onclick="flipCoin()">Flip</button>
            </div>
            <div style="border:1px solid var(--border);padding:10px;">
              <div style="font-size:11px;font-weight:700;">DICE ROLL</div>
              <div id="arcade-dice" style="font-size:20px;font-weight:700;margin:8px 0;">[ ? ]</div>
              <button type="button" class="bw-btn" onclick="rollDice()">Roll</button>
            </div>
          </div>
          <p style="font-size:11px;">Want full games? Open <strong>Games</strong> in the left app rail for Snake & Tic-Tac-Toe.</p>
        </div>
      `,
      'kuru.net/webring': () => `
        <div class="browser-internal">
          <h3>kuru.net/webring</h3>
          <p style="font-size:12px;margin-bottom:8px;">Surf connected monochrome pages:</p>
          <div style="display:flex;flex-direction:column;gap:6px;">
            <button type="button" class="bw-btn" style="text-align:left;" onclick="browserNavigate('kuru.net/art')">→ kuru.net/art — Wiggle SVG Gallery</button>
            <button type="button" class="bw-btn" style="text-align:left;" onclick="browserNavigate('kuru.net/radio')">→ kuru.net/radio — Late Night FM</button>
            <button type="button" class="bw-btn" style="text-align:left;" onclick="browserNavigate('kuru.net/zine')">→ kuru.net/zine — Issue #01</button>
            <button type="button" class="bw-btn" style="text-align:left;" onclick="browserNavigate('kuru.net/guestbook')">→ kuru.net/guestbook — Sign & Read</button>
            <button type="button" class="bw-btn" style="text-align:left;" onclick="browserNavigate('kuru.net/arcade')">→ kuru.net/arcade — Coin Flip & Dice</button>
          </div>
        </div>
      `
    };

    function renderBrowserUrl(rawUrl) {
      const viewport = document.getElementById('browser-viewport');
      const urlInput = document.getElementById('browser-url');
      const statusText = document.getElementById('browser-status-text');
      const extLink = document.getElementById('browser-external-link');
      urlInput.value = rawUrl;

      if (internalPages[rawUrl]) {
        viewport.innerHTML = internalPages[rawUrl]();
        statusText.textContent = 'Internal page loaded: ' + rawUrl;
        extLink.style.display = 'none';
        return;
      }

      if (rawUrl.startsWith('kuru.net/search?q=')) {
        const q = decodeURIComponent(rawUrl.replace('kuru.net/search?q=', ''));
        viewport.innerHTML = `
          <div class="browser-internal">
            <h3 style="margin-bottom:8px;">Search results for "${q.replace(/</g, '&lt;')}"</h3>
            <div class="activity-item"><button type="button" class="bw-btn" onclick="browserNavigate('kuru.net/art')">kuru.net/art</button> — Wiggle SVG gallery</div>
            <div class="activity-item"><button type="button" class="bw-btn" onclick="browserNavigate('kuru.net/radio')">kuru.net/radio</button> — Late night FM synth</div>
            <div class="activity-item"><button type="button" class="bw-btn" onclick="browserNavigate('kuru.net/zine')">kuru.net/zine</button> — Monochrome micro-zine</div>
            <div class="activity-item"><button type="button" class="bw-btn" onclick="browserNavigate('kuru.net/guestbook')">kuru.net/guestbook</button> — Sign the guestbook</div>
            <div class="activity-item"><button type="button" class="bw-btn" onclick="browserNavigate('kuru.net/arcade')">kuru.net/arcade</button> — Coin flip & dice roller</div>
            <div class="activity-item"><button type="button" class="bw-btn" onclick="browserNavigate('https://en.wikipedia.org/wiki/${encodeURIComponent(q)}')">wikipedia.org/wiki/${q.replace(/</g, '&lt;')}</button> — Try loading Wikipedia</div>
          </div>
        `;
        statusText.textContent = 'Search results for: ' + q;
        extLink.style.display = 'none';
        return;
      }

      const fullUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : 'https://' + rawUrl;
      viewport.innerHTML = `<iframe class="browser-iframe" src="${fullUrl}" sandbox="allow-scripts allow-same-origin allow-forms"></iframe>`;
      statusText.textContent = 'Loading external site (may block embedding)...';
      extLink.href = fullUrl;
      extLink.style.display = 'inline';
    }

    function browserNavigate(rawUrl, skipHistory = false) {
      let url = (rawUrl || '').trim();
      if (!url) return;
      if (!url.startsWith('kuru.net/') && !url.includes('.') && !/^https?:\/\//i.test(url)) {
        url = 'kuru.net/search?q=' + encodeURIComponent(url);
      }
      if (!skipHistory) {
        bHistory.splice(bIndex + 1);
        bHistory.push(url);
        bIndex = bHistory.length - 1;
      } else if (bIndex === -1) {
        bHistory.push(url);
        bIndex = 0;
      }
      renderBrowserUrl(url);
    }

    function browserGoFromBar(e) {
      e.preventDefault();
      browserNavigate(document.getElementById('browser-url').value);
    }

    function browserSearchSubmit(e) {
      e.preventDefault();
      browserNavigate(document.getElementById('kuru-search-input').value);
    }

    function browserBack() {
      if (bIndex > 0) {
        bIndex--;
        renderBrowserUrl(bHistory[bIndex]);
      }
    }

    function browserForward() {
      if (bIndex < bHistory.length - 1) {
        bIndex++;
        renderBrowserUrl(bHistory[bIndex]);
      }
    }

    function browserReload() {
      if (bIndex >= 0) renderBrowserUrl(bHistory[bIndex]);
    }

    /* =========================
       OPTIONAL APPS (DOWNLOADS)
       ========================= */
    const coreApps = ['notes', 'terminal', 'settings', 'browser', 'tapes'];
    const optionalApps = [
      { id: 'about', label: 'My Computer', desc: 'System info & OS details' },
      { id: 'files', label: 'Files', desc: 'File explorer & hidden folders' },
      { id: 'games', label: 'Games', desc: 'Snake & Tic-Tac-Toe' },
      { id: 'chat', label: 'kuruChat', desc: 'Chat room with slow NPCs' },
      { id: 'gram', label: 'kuruGram', desc: 'Community feed & hourly drops' },
      { id: 'weather', label: 'Weather', desc: 'Local forecasts' },
      { id: 'calc', label: 'Calculator', desc: 'Basic arithmetic' }
    ];
    let installedApps = [];

    function renderInstalledApps() {
      const allIds = [...coreApps, ...optionalApps.map(a => a.id)];
      allIds.forEach(id => {
        const icon = document.getElementById('dock-' + id);
        if (icon) {
          icon.style.display = (coreApps.includes(id) || installedApps.includes(id)) ? 'flex' : 'none';
        }
      });

      const menuList = document.getElementById('start-menu-items');
      if (!menuList) return;
      const appLabels = {
        notes: 'N  Notes',
        terminal: '>_ Terminal',
        settings: 'S  Settings',
        browser: 'W  kuru.net',
        tapes: '▮▮ Tapes',
        about: 'i  My Computer',
        files: 'F  Files',
        games: 'G  Games',
        chat: 'C  kuruChat',
        gram: '@  kuruGram',
        weather: '☀  Weather',
        calc: '=  Calculator'
      };
      const visible = [...coreApps, ...installedApps];
      menuList.innerHTML = visible.map(id =>
        `<button type="button" class="start-menu-item" onclick="toggleApp('${id}'); closeStartMenu();">${appLabels[id] || id}</button>`
      ).join('') + `<button type="button" class="start-menu-item" onclick="toggleApp('browser'); browserNavigate('kuru.net/downloads'); closeStartMenu();">+  Get More Apps...</button>`;
    }

    function installApp(id) {
      if (!installedApps.includes(id)) installedApps.push(id);
      renderInstalledApps();
      if (bIndex >= 0) renderBrowserUrl(bHistory[bIndex]);
    }

    function uninstallApp(id) {
      installedApps = installedApps.filter(a => a !== id);
      closeApp(id);
      renderInstalledApps();
      if (bIndex >= 0) renderBrowserUrl(bHistory[bIndex]);
    }

    /* =========================
       PHYSICAL DESKTOP TAPES
       ========================= */
    const tapes = [
      {
        title: 'Tape 01: First Boot',
        lines: [
          'recording started... 03:14 AM.',
          'the CRT hums even with the power cable out.',
          'if you find this, check the hidden folder in Files.',
          'password is written on the back: K U R U.'
        ]
      },
      {
        title: 'Tape 02: Late Signal',
        lines: [
          'tuning to 104.7 FM...',
          'can you hear the voice underneath the static?',
          'open Terminal and type: decrypt.'
        ]
      },
      {
        title: 'Tape 03: Archive 04',
        lines: [
          'archive zero four verified.',
          'every slow reply in kuruChat was a breadcrumb.',
          'thank you for booting KuruIOS.'
        ]
      }
    ];
    let discoveredTapes = [];
    let tapeIndex = -1;
    let tapePlaying = false;
    let tapePaused = false;
    let tapeLineIdx = 0;
    let waveTimer = null;
    let tapeFallbackTimer = null;
    let audioCtx = null;
    let humSource = null;
    let humGain = null;

    function updateTapeDropdown() {
      const sel = document.getElementById('tape-select');
      if (!sel) return;
      if (discoveredTapes.length === 0) {
        sel.innerHTML = '<option value="-1">[ Empty Slot ]</option>';
        sel.value = '-1';
        return;
      }
      sel.innerHTML = discoveredTapes
        .map(idx => `<option value="${idx}">${tapes[idx].title}</option>`)
        .join('');
      if (discoveredTapes.includes(tapeIndex)) {
        sel.value = String(tapeIndex);
      } else {
        tapeIndex = discoveredTapes[0];
        sel.value = String(tapeIndex);
      }
    }

    function renderDesktopTapes() {
      const layer = document.getElementById('desktop-tapes-layer');
      if (!layer) return;
      layer.innerHTML = '';
      discoveredTapes.forEach((idx, pos) => {
        const el = document.createElement('div');
        el.className = 'desktop-tape';
        el.style.right = '22px';
        el.style.top = (22 + pos * 74) + 'px';
        el.innerHTML = `<div class="desktop-tape-icon">[▮▮]</div><div>${tapes[idx].title.split(':')[0]}</div>`;
        el.title = 'Drag into the Tapes recorder to play';

        let dragging = false;
        let offsetX = 0;
        let offsetY = 0;

        el.addEventListener('pointerdown', (e) => {
          dragging = true;
          const rect = el.getBoundingClientRect();
          offsetX = e.clientX - rect.left;
          offsetY = e.clientY - rect.top;
          el.style.right = 'auto';
          el.style.left = rect.left + 'px';
          el.style.top = rect.top + 'px';
          el.style.zIndex = 2000;
          el.setPointerCapture(e.pointerId);
        });

        el.addEventListener('pointermove', (e) => {
          if (!dragging) return;
          el.style.left = (e.clientX - offsetX) + 'px';
          el.style.top = (e.clientY - offsetY) + 'px';
          const deck = document.getElementById('tape-deck');
          const win = document.getElementById('win-tapes');
          if (deck && win && win.classList.contains('open') && !win.classList.contains('minimized')) {
            const dr = deck.getBoundingClientRect();
            const over = e.clientX >= dr.left && e.clientX <= dr.right && e.clientY >= dr.top && e.clientY <= dr.bottom;
            deck.classList.toggle('drag-over', over);
          }
        });

        el.addEventListener('pointerup', (e) => {
          if (!dragging) return;
          dragging = false;
          el.style.zIndex = 8;
          const deck = document.getElementById('tape-deck');
          const win = document.getElementById('win-tapes');
          if (deck) deck.classList.remove('drag-over');
          if (deck && win && win.classList.contains('open') && !win.classList.contains('minimized')) {
            const dr = deck.getBoundingClientRect();
            const over = e.clientX >= dr.left && e.clientX <= dr.right && e.clientY >= dr.top && e.clientY <= dr.bottom;
            if (over) {
              tapeIndex = idx;
              updateTapeDropdown();
              document.getElementById('tape-drop-hint').textContent = `Inserted: ${tapes[idx].title}`;
              document.getElementById('tape-subtitle').textContent = `[ Ready: ${tapes[idx].title} — Press Play ]`;
              playTape();
            }
          }
        });

        layer.appendChild(el);
      });
    }

    function collectTape(idx) {
      if (!discoveredTapes.includes(idx)) {
        discoveredTapes.push(idx);
        discoveredTapes.sort((a, b) => a - b);
      }
      markDiscovery('tape_found');
      tapeIndex = idx;
      updateTapeDropdown();
      renderDesktopTapes();
      const sub = document.getElementById('tape-subtitle');
      if (sub) sub.textContent = `[ Found ${tapes[idx].title} on Desktop — Drag it into the recorder! ]`;
      if (bIndex >= 0) renderBrowserUrl(bHistory[bIndex]);
    }

    function startWaveAnim() {
      stopWaveAnim();
      const bars = document.querySelectorAll('#waveform-bars .wave-bar');
      waveTimer = setInterval(() => {
        bars.forEach(b => {
          b.style.height = (4 + Math.floor(Math.random() * 18)) + 'px';
        });
      }, 120);
    }

    function stopWaveAnim() {
      if (waveTimer) clearInterval(waveTimer);
      waveTimer = null;
      document.querySelectorAll('#waveform-bars .wave-bar').forEach(b => {
        b.style.height = '4px';
      });
    }

    function startTapeHum() {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!audioCtx) audioCtx = new AC();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        stopTapeHum();

        const bufferSize = audioCtx.sampleRate * 2;
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * 0.04;
        }
        const noise = audioCtx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;

        humGain = audioCtx.createGain();
        humGain.gain.value = 0.25;

        noise.connect(humGain);
        humGain.connect(audioCtx.destination);
        noise.start();
        humSource = noise;
      } catch (_) {}
    }

    function stopTapeHum() {
      try {
        if (humSource) {
          humSource.stop();
          humSource.disconnect();
        }
      } catch (_) {}
      humSource = null;
    }

    function selectTape() {
      stopTape();
      const val = Number(document.getElementById('tape-select').value);
      if (val < 0 || !discoveredTapes.includes(val)) {
        document.getElementById('tape-subtitle').textContent = '[ No tapes inserted yet — search kuru.net to find them ]';
        return;
      }
      tapeIndex = val;
      document.getElementById('tape-subtitle').textContent = `[ Ready: ${tapes[tapeIndex].title} ]`;
    }

    function speakNextTapeLine() {
      if (!tapePlaying || tapePaused) return;
      const lines = tapes[tapeIndex].lines;
      if (tapeLineIdx >= lines.length) {
        stopTape();
        document.getElementById('tape-subtitle').textContent = '[ End of tape ]';
        return;
      }

      const line = lines[tapeLineIdx];
      document.getElementById('tape-subtitle').textContent = `"${line}"`;

      const canSpeak = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
      if (canSpeak) {
        try {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(line);
          utter.rate = 0.88;
          utter.pitch = 0.72;
          utter.onend = () => {
            if (!tapePlaying || tapePaused) return;
            tapeLineIdx++;
            tapeFallbackTimer = setTimeout(speakNextTapeLine, 450);
          };
          utter.onerror = () => {
            if (!tapePlaying || tapePaused) return;
            tapeLineIdx++;
            tapeFallbackTimer = setTimeout(speakNextTapeLine, 3200);
          };
          window.speechSynthesis.speak(utter);
          return;
        } catch (_) {}
      }

      // Fallback timer if SpeechSynthesis is unavailable
      tapeFallbackTimer = setTimeout(() => {
        if (!tapePlaying || tapePaused) return;
        tapeLineIdx++;
        speakNextTapeLine();
      }, 3600);
    }

    function playTape() {
      if (discoveredTapes.length === 0 || !discoveredTapes.includes(tapeIndex)) {
        document.getElementById('tape-subtitle').textContent = '[ Empty deck! Find tapes on kuru.net/log_01, /signal, or /vault ]';
        return;
      }
      const deck = document.getElementById('tape-deck');
      const status = document.getElementById('tape-status');
      if (tapePaused) {
        tapePaused = false;
        tapePlaying = true;
        deck.classList.add('playing');
        status.textContent = 'PLAYING';
        startWaveAnim();
        startTapeHum();
        if ('speechSynthesis' in window) window.speechSynthesis.resume();
        speakNextTapeLine();
        return;
      }
      if (tapePlaying) return;
      tapePlaying = true;
      tapePaused = false;
      tapeLineIdx = 0;
      deck.classList.add('playing');
      status.textContent = 'PLAYING';
      startWaveAnim();
      startTapeHum();
      speakNextTapeLine();
    }

    function pauseTape() {
      if (!tapePlaying) return;
      tapePaused = true;
      document.getElementById('tape-deck').classList.remove('playing');
      document.getElementById('tape-status').textContent = 'PAUSED';
      stopWaveAnim();
      stopTapeHum();
      if (tapeFallbackTimer) clearTimeout(tapeFallbackTimer);
      try {
        if ('speechSynthesis' in window) window.speechSynthesis.pause();
      } catch (_) {}
    }

    function stopTape() {
      tapePlaying = false;
      tapePaused = false;
      tapeLineIdx = 0;
      document.getElementById('tape-deck').classList.remove('playing');
      document.getElementById('tape-status').textContent = 'STOPPED';
      stopWaveAnim();
      stopTapeHum();
      if (tapeFallbackTimer) clearTimeout(tapeFallbackTimer);
      try {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      } catch (_) {}
      document.getElementById('tape-subtitle').textContent = discoveredTapes.length
        ? `[ Select a tape and press Play ]`
        : `[ No tapes inserted yet — search kuru.net to find them ]`;
    }

    /* =========================
       BROWSER EXTRA SITES LOGIC
       ========================= */
    const guestbookEntries = [
      { name: 'milo_99', time: '11:42 PM', msg: 'first!! this guestbook looks straight out of 1999.' },
      { name: 'sara.exe', time: '12:08 AM', msg: 'try tuning kuru.net/radio to 104.7 FM.' },
      { name: 'ghost_kid', time: '02:19 AM', msg: 'left a tape on /log_01 for whoever checks next.' }
    ];

    function signGuestbook(e) {
      e.preventDefault();
      const name = (document.getElementById('gb-name')?.value || '').trim() || 'anon';
      const msg = (document.getElementById('gb-msg')?.value || '').trim();
      if (!msg) return;
      guestbookEntries.unshift({
        name: name.replace(/</g, '&lt;'),
        time: formatTime(),
        msg: msg.replace(/</g, '&lt;')
      });
      renderBrowserUrl('kuru.net/guestbook');
    }

    function flipCoin() {
      const el = document.getElementById('arcade-coin');
      if (el) el.textContent = Math.random() < 0.5 ? 'HEADS' : 'TAILS';
    }

    function rollDice() {
      const el = document.getElementById('arcade-dice');
      if (el) el.textContent = `[ ${1 + Math.floor(Math.random() * 6)} ]`;
    }

    let radioPlaying = false;
    let radioFreq = '98.3 FM';
    let radioPitch = 110;
    let radioOsc = null;
    let radioGain = null;

    function startRadioTone(freqHz) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!audioCtx) audioCtx = new AC();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        stopRadioTone();
        radioOsc = audioCtx.createOscillator();
        radioGain = audioCtx.createGain();
        radioOsc.type = freqHz < 90 ? 'sawtooth' : 'sine';
        radioOsc.frequency.value = freqHz;
        radioGain.gain.value = 0.03;
        radioOsc.connect(radioGain);
        radioGain.connect(audioCtx.destination);
        radioOsc.start();
      } catch (_) {}
    }

    function stopRadioTone() {
      try {
        if (radioOsc) {
          radioOsc.stop();
          radioOsc.disconnect();
        }
      } catch (_) {}
      radioOsc = null;
    }

    function toggleRadio() {
      radioPlaying = !radioPlaying;
      if (radioPlaying) startRadioTone(radioPitch);
      else stopRadioTone();
      renderBrowserUrl('kuru.net/radio');
    }

    function switchRadioFreq(label, hz) {
      radioFreq = label;
      radioPitch = hz;
      if (label === '104.7 FM') markDiscovery('radio_1047');
      if (radioPlaying) startRadioTone(radioPitch);
      renderBrowserUrl('kuru.net/radio');
    }

    /* =========================
       WEATHER
       ========================= */
    const weatherData = {
      'Haledon, NJ': { temp: '38°F', cond: 'Cloudy', hum: '62%', wind: '9 mph', days: ['Mon 38°', 'Tue 41°', 'Wed 35°', 'Thu 33°', 'Fri 39°'] },
      'Tokyo': { temp: '49°F', cond: 'Clear', hum: '48%', wind: '6 mph', days: ['Mon 49°', 'Tue 52°', 'Wed 50°', 'Thu 47°', 'Fri 51°'] },
      'London': { temp: '44°F', cond: 'Rainy', hum: '84%', wind: '14 mph', days: ['Mon 44°', 'Tue 46°', 'Wed 43°', 'Thu 45°', 'Fri 47°'] },
      'New York': { temp: '39°F', cond: 'Breezy', hum: '58%', wind: '12 mph', days: ['Mon 39°', 'Tue 42°', 'Wed 36°', 'Thu 34°', 'Fri 40°'] }
    };

    function renderWeather() {
      const cityEl = document.getElementById('weather-city');
      if (!cityEl) return;
      const d = weatherData[cityEl.value] || weatherData['Haledon, NJ'];
      document.getElementById('weather-temp').textContent = d.temp;
      document.getElementById('weather-cond').textContent = d.cond;
      document.getElementById('weather-humidity').textContent = d.hum;
      document.getElementById('weather-wind').textContent = d.wind;
      document.getElementById('weather-icon').innerHTML = svgArt.moon;
      document.getElementById('weather-forecast').innerHTML = d.days
        .map(day => `<div class="forecast-day">${day}</div>`).join('');
    }

    /* =========================
       kuruChat (SLOW NPCs)
       ========================= */
    const chatMessages = [
      { user: 'milo_99', text: 'yo welcome to kuruChat', time: '6:12 PM' },
      { user: 'sara.exe', text: 'has anyone else checked kuru.net/radio lately?', time: '6:18 PM' },
      { user: 'ghost_kid', text: '104.7 FM sounds weird at night.', time: '6:24 PM' }
    ];
    const npcHandles = ['milo_99', 'sara.exe', 'ghost_kid', 'pixel_art'];
    const npcReplies = [
      'wait that is actually real',
      'i swear my CRT hums louder after midnight',
      'did you check the Downloads page yet?',
      'someone left a tape near /log_01 i think',
      'lol classic KuruIOS'
    ];

    function renderChat() {
      const box = document.getElementById('chat-messages');
      if (!box) return;
      box.innerHTML = chatMessages.map(m =>
        `<div class="chat-msg"><strong>${m.user}</strong><span class="chat-meta">${m.time}</span><div>${m.text}</div></div>`
      ).join('');
      box.scrollTop = box.scrollHeight;
    }

    function sendChatMessage(e) {
      e.preventDefault();
      const input = document.getElementById('chat-input');
      const text = (input?.value || '').trim();
      if (!text) return;
      chatMessages.push({ user: 'you', text: text.replace(/</g, '&lt;'), time: formatTime() });
      input.value = '';
      markDiscovery('chat_talked');
      renderChat();

      const npc = npcHandles[Math.floor(Math.random() * npcHandles.length)];
      const typingEl = document.getElementById('chat-typing');
      setTimeout(() => {
        if (typingEl) typingEl.textContent = `${npc} is typing...`;
        setTimeout(() => {
          if (typingEl) typingEl.textContent = '';
          let reply = npcReplies[Math.floor(Math.random() * npcReplies.length)];
          if (kuruState.phase >= 2 && Math.random() < 0.5) {
            const driftReplies = [
              'wait did your Notes app just add a line on its own?',
              'i saw a new file show up in my Files list too.',
              '104.7 FM is definitely not empty.'
            ];
            reply = driftReplies[Math.floor(Math.random() * driftReplies.length)];
          }
          chatMessages.push({ user: npc, text: reply, time: formatTime() });
          renderChat();
        }, 2200 + Math.random() * 1800);
      }, 1500 + Math.random() * 1500);
    }

    /* =========================
       SLOW-BURN PROGRESSION & DRIFT
       ========================= */
    const kuruState = {
      phase: 0,
      flags: new Set()
    };

    function markDiscovery(flag) {
      if (kuruState.flags.has(flag)) return;
      kuruState.flags.add(flag);
      const count = kuruState.flags.size;
      const prevPhase = kuruState.phase;
      if (count >= 5) kuruState.phase = 3;
      else if (count >= 3) kuruState.phase = 2;
      else if (count >= 1) kuruState.phase = 1;
      if (kuruState.phase > prevPhase) {
        applySystemDrift(kuruState.phase);
      }
    }

    function applySystemDrift(phase) {
      if (phase === 1) {
        if (!vfs['unsent_draft.txt']) {
          vfs['unsent_draft.txt'] = 'did you leave the radio on?\n\n— s.';
          renderFiles();
        }
        if (notesInput && !notesInput.value.includes('who else is using this desktop')) {
          notesInput.value += (notesInput.value ? '\n\n' : '') + 'who else is using this desktop?';
          try { localStorage.setItem('kuru-ios-notes', notesInput.value); } catch (_) {}
        }
      } else if (phase === 2) {
        if (!vfs['milo_cache.log']) {
          vfs['milo_cache.log'] = '[cached from kuruChat]\nmilo_99: stop opening files you werent sent\nsara.exe: no let them look';
          renderFiles();
        }
        const wm = document.querySelector('.desktop-watermark-sub');
        if (wm) wm.textContent = 'SYSTEM 95 ?';
      } else if (phase === 3) {
        if (!vfs['last_entry.txt']) {
          vfs['last_entry.txt'] = 'the screen was already warm before you clicked it.\ncheck the terminal one more time.';
          renderFiles();
        }
        if (notesInput && !notesInput.value.includes('dont turn it off')) {
          notesInput.value += (notesInput.value ? '\n\n' : '') + 'dont turn it off.';
          try { localStorage.setItem('kuru-ios-notes', notesInput.value); } catch (_) {}
        }
      }
    }

    /* =========================
       FILES APP (.hidden FOLDER)
       ========================= */
    const vfs = {
      'readme.txt': 'KuruIOS SYSTEM 95\n\nWelcome. Core apps are pre-installed.\nExtra apps can be downloaded from kuru.net/downloads.',
      'notes_backup.txt': 'reminder: listen to 104.7 FM on kuru.net/radio.',
      'system_log.dat': '[03:14] CRT scan nominal\n[03:15] detected folder: .hidden (LOCKED)'
    };
    const hiddenVfs = {
      'do_not_open.txt': 'if you are reading this, you found the hidden partition.\ncheck kuru.net/vault for Tape 03.',
      'tape_note.txt': 'Tape 01 -> kuru.net/log_01\nTape 02 -> kuru.net/signal\nTape 03 -> kuru.net/vault'
    };
    let hiddenUnlocked = false;

    function renderFiles() {
      const list = document.getElementById('files-list');
      const viewer = document.getElementById('files-viewer');
      if (!list || !viewer) return;

      let html = Object.keys(vfs).map(name =>
        `<button type="button" class="file-item" onclick="openFile('${name}', false)"><span>${name}</span></button>`
      ).join('');

      if (hiddenUnlocked) {
        html += `<div style="font-size:10px;font-weight:700;margin-top:6px;">.hidden/</div>`;
        html += Object.keys(hiddenVfs).map(name =>
          `<button type="button" class="file-item" onclick="openFile('${name}', true)"><span>${name}</span></button>`
        ).join('');
      } else {
        html += `
          <div class="files-unlock-box">
            <div style="font-size:11px;font-weight:700;">.hidden/ (Locked)</div>
            <input type="password" id="hidden-pass" class="bw-input" placeholder="Password..." />
            <button type="button" class="bw-btn" onclick="unlockHidden()">Unlock</button>
          </div>
        `;
      }
      list.innerHTML = html;
    }

    function openFile(name, isHidden) {
      const viewer = document.getElementById('files-viewer');
      if (!viewer) return;
      viewer.textContent = isHidden ? hiddenVfs[name] : vfs[name];
      markDiscovery('file_read');
    }

    function unlockHidden() {
      const input = document.getElementById('hidden-pass');
      const val = (input?.value || '').trim().toUpperCase();
      if (val === 'KURU') {
        hiddenUnlocked = true;
        markDiscovery('hidden_unlocked');
        renderFiles();
        document.getElementById('files-viewer').textContent = '.hidden/ unlocked.';
      } else {
        document.getElementById('files-viewer').textContent = 'Access denied.';
      }
    }

    /* =========================
       TERMINAL APP
       ========================= */
    const termOut = document.getElementById('term-output');
    if (termOut) {
      termOut.textContent = 'KuruIOS Terminal [v1.0]\nType "help" for commands.\n\n';
    }

    function printTerm(text) {
      if (!termOut) return;
      termOut.textContent += text + '\n';
      termOut.scrollTop = termOut.scrollHeight;
    }

    function handleTerminalSubmit(e) {
      e.preventDefault();
      const input = document.getElementById('term-input');
      const raw = (input?.value || '').trim();
      if (!raw) return;
      printTerm(`kuru@kuruios:~$ ${raw}`);
      input.value = '';

      const cmd = raw.toLowerCase();
      if (cmd === 'help') {
        printTerm('Commands: help, ls, ls -a, whoami, date, clear, open <app>, decrypt, signal');
      } else if (cmd === 'ls') {
        printTerm(Object.keys(vfs).join('  '));
      } else if (cmd === 'ls -a') {
        printTerm([...Object.keys(vfs), '.hidden/'].join('  '));
      } else if (cmd === 'whoami') {
        printTerm('guest (KuruIOS)');
      } else if (cmd === 'date') {
        printTerm(new Date().toString());
      } else if (cmd === 'clear') {
        termOut.textContent = '';
      } else if (cmd === 'decrypt') {
        document.body.classList.add('glitch-flicker');
        setTimeout(() => document.body.classList.remove('glitch-flicker'), 600);
        markDiscovery('decrypt_run');
        printTerm('DECRYPTING... archive unlocked: kuru.net/vault');
      } else if (cmd === 'signal') {
        printTerm('CARRIER WAVE: 104.7 FM — check kuru.net/signal');
      } else if (cmd.startsWith('open ')) {
        const app = cmd.slice(5).trim();
        toggleApp(app);
        printTerm(`Opening ${app}...`);
      } else {
        printTerm(`Unknown command: ${raw}`);
      }
    }

    /* =========================
       kuruGram COMMUNITY HUB
       ========================= */
    let activeChannel = 'general';
    let gramCountdownSec = 3599;

    const gramPosts = [
      {
        id: 1,
        user: 'milo_99',
        time: '1h ago',
        art: 'cat',
        caption: 'sketched this on the CRT before going to sleep',
        likes: 4,
        liked: false,
        comments: [{ user: 'sara.exe', text: 'clean lines tbh' }]
      },
      {
        id: 2,
        user: 'ghost_kid',
        time: '2h ago',
        art: 'moon',
        caption: '104.7 FM sounds different tonight.',
        likes: 7,
        liked: false,
        comments: []
      }
    ];

    const gramChannels = {
      'general': [
        { user: 'milo_99', time: '6:02 PM', text: 'welcome to #general' },
        { user: 'pixel_art', time: '6:14 PM', text: 'anyone else messing with the Terminal?' }
      ],
      'art': [
        { user: 'sara.exe', time: '5:40 PM', text: 'strictly black & white wiggle art only' }
      ],
      'games': [
        { user: 'milo_99', time: '4:55 PM', text: 'my Snake high score is 14' }
      ],
      'late-night': [
        { user: 'ghost_kid', time: '3:14 AM', text: 'did anyone else hear the tape hum?' }
      ]
    };

    const gramActivity = [
      'milo_99 posted a new Wiggle Cat sketch',
      'ghost_kid updated #late-night',
      'sara.exe liked your last session'
    ];

    function switchGramTab(tab) {
      ['feed', 'channels', 'activity'].forEach(t => {
        const btn = document.getElementById('gtab-' + t);
        const panel = document.getElementById('gram-panel-' + t);
        if (btn) btn.classList.toggle('active', t === tab);
        if (panel) panel.style.display = t === tab ? 'block' : 'none';
      });
    }

    function renderGram() {
      const feed = document.getElementById('gram-feed');
      if (!feed) return;
      feed.innerHTML = gramPosts.map(p => `
        <div class="gram-post">
          <div class="gram-header">
            <span>@${p.user}</span>
            <span style="font-weight:400;opacity:0.7;">${p.time}</span>
          </div>
          <div class="gram-image">${svgArt[p.art] || svgArt.smile}</div>
          <div class="gram-body">
            <div style="margin-bottom:6px;">${p.caption}</div>
            <button type="button" class="bw-btn" style="padding:2px 6px;font-size:11px;" onclick="toggleLike(${p.id})">
              ${p.liked ? '♥' : '♡'} ${p.likes}
            </button>
            <div class="gram-comments">
              ${p.comments.map(c => `<div><strong>${c.user}:</strong> ${c.text}</div>`).join('')}
            </div>
            <form class="gram-comment-form" onsubmit="addComment(event, ${p.id})">
              <input type="text" class="bw-input" style="flex:1;padding:3px 6px;font-size:11px;" placeholder="Add comment..." />
              <button type="submit" class="bw-btn" style="padding:2px 6px;font-size:11px;">Reply</button>
            </form>
          </div>
        </div>
      `).join('');
    }

    function createGramPost() {
      const capEl = document.getElementById('gram-caption');
      const pickEl = document.getElementById('gram-image-pick');
      const caption = (capEl?.value || '').trim();
      if (!caption) return;
      gramPosts.unshift({
        id: Date.now(),
        user: 'you',
        time: formatTime(),
        art: pickEl ? pickEl.value : 'smile',
        caption: caption.replace(/</g, '&lt;'),
        likes: 1,
        liked: true,
        comments: []
      });
      gramActivity.unshift('you posted on kuruGram');
      if (capEl) capEl.value = '';
      renderGram();
      renderActivity();
    }

    function toggleLike(id) {
      const post = gramPosts.find(p => p.id === id);
      if (!post) return;
      post.liked = !post.liked;
      post.likes += post.liked ? 1 : -1;
      renderGram();
    }

    function addComment(e, id) {
      e.preventDefault();
      const input = e.target.querySelector('input');
      const text = (input?.value || '').trim();
      if (!text) return;
      const post = gramPosts.find(p => p.id === id);
      if (!post) return;
      post.comments.push({ user: 'you', text: text.replace(/</g, '&lt;') });
      input.value = '';
      renderGram();
    }

    function switchChannel(ch) {
      activeChannel = ch;
      ['general', 'art', 'games', 'late-night'].forEach(c => {
        const btn = document.getElementById('ch-' + c);
        if (btn) {
          btn.style.background = c === ch ? 'var(--invert-bg)' : 'var(--surface)';
          btn.style.color = c === ch ? 'var(--invert-fg)' : 'var(--fg)';
        }
      });
      const thread = document.getElementById('channel-thread');
      if (!thread) return;
      const list = gramChannels[ch] || [];
      thread.innerHTML = list.map(m =>
        `<div class="chat-msg"><strong>${m.user}</strong><span class="chat-meta">${m.time}</span><div>${m.text}</div></div>`
      ).join('');
      thread.scrollTop = thread.scrollHeight;
    }

    function sendChannelMessage(e) {
      e.preventDefault();
      const input = document.getElementById('channel-input');
      const text = (input?.value || '').trim();
      if (!text) return;
      if (!gramChannels[activeChannel]) gramChannels[activeChannel] = [];
      gramChannels[activeChannel].push({
        user: 'you',
        time: formatTime(),
        text: text.replace(/</g, '&lt;')
      });
      input.value = '';
      switchChannel(activeChannel);
    }

    function renderActivity() {
      const list = document.getElementById('gram-activity-list');
      if (!list) return;
      list.innerHTML = gramActivity.map(item =>
        `<div class="activity-item">${item}</div>`
      ).join('');
    }

    function triggerHourlyDrop(manual = false) {
      const drops = [
        { user: 'sara.exe', art: 'mountain', caption: 'hourly drop: fresh monochrome peaks.' },
        { user: 'pixel_art', art: 'smile', caption: 'hourly drop: checking in from the grid.' },
        { user: 'ghost_kid', art: 'moon', caption: 'hourly drop: did you check kuru.net/radio yet?' }
      ];
      const pick = drops[Math.floor(Math.random() * drops.length)];
      gramPosts.unshift({
        id: Date.now(),
        user: pick.user,
        time: 'just now',
        art: pick.art,
        caption: pick.caption,
        likes: 1,
        liked: false,
        comments: []
      });
      gramActivity.unshift(`${pick.user} dropped a new post${manual ? ' (fast-forwarded)' : ''}`);
      gramCountdownSec = 3599;
      renderGram();
      renderActivity();
    }

    setInterval(() => {
      const el = document.getElementById('gram-countdown');
      if (!el) return;
      gramCountdownSec--;
      if (gramCountdownSec <= 0) {
        triggerHourlyDrop(false);
      }
      const m = String(Math.floor(gramCountdownSec / 60)).padStart(2, '0');
      const s = String(gramCountdownSec % 60).padStart(2, '0');
      el.textContent = `${m}:${s}`;
    }, 1000);

    // Initial renders
    drawSnake();
    renderTTT();
    updateTapeDropdown();
    renderDesktopTapes();
    renderInstalledApps();
    browserNavigate('kuru.net/home', true);
    renderChat();
    renderGram();
    switchChannel('general');
    renderActivity();
    renderWeather();
    renderFiles();
    renderTaskbarTabs();
  
