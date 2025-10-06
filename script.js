(() => {
  // --- KONFIGURASI ---
  const ROWS = 3;
  const COLS = 3;
  const TILE_SIZE = 100;
  const CANVAS_SIZE = ROWS * TILE_SIZE;
  const SHUFFLE_STEPS = 300;
  const BLANK_TILE_COLOR = "#0a0a0a";
  const BLANK_TILE_BORDER = "#00aaff";
  const ACCENT_COLOR = "#ffb700";

  // --- STATE & ELEMEN ---
  const canvas = document.getElementById("puzzle");
  const ctx = canvas.getContext("2d");
  const movesEl = document.getElementById("moves");
  const timerEl = document.getElementById("timer");
  const splashEl = document.getElementById("splash");
  const winEl = document.getElementById("win");
  const winStatsEl = document.getElementById("win-stats");
  const btnStart = document.getElementById("btn-start");
  const startBtnS = document.getElementById("start-btn-s");
  const img = new Image();
  img.src = "images/rialoo.png";

  let board = [];
  let blank = { r: ROWS - 1, c: COLS - 1 };
  let moves = 0;
  let startTime = 0;
  let isPlaying = false;
  let animationFrameId = null;

  let touchStartX = 0;
  let touchStartY = 0;

  // --- FUNGSI LOGIKA ---
  function initSolved() {
    board = [];
    for (let r = 0; r < ROWS; r++) {
      let row = [];
      for (let c = 0; c < COLS; c++) {
        if (r === ROWS - 1 && c === COLS - 1) {
          row.push(null);
        } else {
          row.push({ origR: r, origC: c });
        }
      }
      board.push(row);
    }
    blank = { r: ROWS - 1, c: COLS - 1 };
    moves = 0;
  }

  function randomMove() {
    const r = blank.r,
      c = blank.c;
    const options = [];
    if (r > 0) options.push({ r: r - 1, c });
    if (r < ROWS - 1) options.push({ r: r + 1, c });
    if (c > 0) options.push({ r, c: c - 1 });
    if (c < COLS - 1) options.push({ r, c: c + 1 });
    const choice = options[Math.floor(Math.random() * options.length)];
    board[blank.r][blank.c] = board[choice.r][choice.c];
    board[choice.r][choice.c] = null;
    blank = { r: choice.r, c: choice.c };
  }

  function shuffleBoard(steps = SHUFFLE_STEPS) {
    initSolved();
    for (let i = 0; i < steps; i++) randomMove();
  }

  function canMove(r, c) {
    const dr = Math.abs(r - blank.r);
    const dc = Math.abs(c - blank.c);
    return dr + dc === 1;
  }

  function moveTile(r, c) {
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS || board[r][c] === null)
      return false;
    if (!canMove(r, c)) return false;
    board[blank.r][blank.c] = board[r][c];
    board[r][c] = null;
    blank = { r, c };
    moves++;
    if (isSolved()) endGame();
    return true;
  }

  function isSolved() {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const tile = board[r][c];
        if (r === ROWS - 1 && c === COLS - 1) {
          if (tile !== null) return false;
        } else {
          if (!tile || tile.origR !== r || tile.origC !== c) return false;
        }
      }
    }
    return true;
  }

  // --- KONTROL GAME ---
  function startGame() {
    shuffleBoard();
    startTime = performance.now();
    isPlaying = true;
    splashEl.style.display = "none";
    winEl.style.display = "none";
  }

  function endGame() {
    isPlaying = false;
    const elapsed = (performance.now() - startTime) / 1000;
    draw();
    winStatsEl.textContent = `Langkah: ${moves} • Waktu: ${elapsed.toFixed(
      1
    )}s`;
    winEl.style.display = "flex";
  }

  function quitToMenu() {
    isPlaying = false;
    winEl.style.display = "none";
    splashEl.style.display = "flex";
    initSolved();
    draw();
  }

  // --- RENDERING ---
  function draw() {
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const tile = board[r][c];
        const x = c * TILE_SIZE;
        const y = r * TILE_SIZE;
        if (tile !== null) {
          ctx.drawImage(
            img,
            tile.origC * TILE_SIZE,
            tile.origR * TILE_SIZE,
            TILE_SIZE,
            TILE_SIZE,
            x,
            y,
            TILE_SIZE,
            TILE_SIZE
          );
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, TILE_SIZE - 1, TILE_SIZE - 1);
          const num = tile.origR * COLS + tile.origC + 1;
          ctx.font = "14px Inter, Arial";
          ctx.fillStyle = "#000";
          ctx.textAlign = "left";
          ctx.textBaseline = "alphabetic";
          ctx.fillText(String(num), x + 6, y + TILE_SIZE - 6);
        } else {
          ctx.fillStyle = BLANK_TILE_COLOR;
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = BLANK_TILE_BORDER;
          ctx.lineWidth = 3;
          ctx.strokeRect(x + 1.5, y + 1.5, TILE_SIZE - 3, TILE_SIZE - 3);
        }
      }
    }
    movesEl.textContent = "Langkah: " + moves;
    if (isPlaying) {
      const elapsed = (performance.now() - startTime) / 1000;
      timerEl.textContent = "Waktu: " + elapsed.toFixed(1) + "s";
    } else if (winEl.style.display === "none") {
      timerEl.textContent = "Waktu: 0.0s";
    }
  }

  function gameLoop() {
    draw();
    animationFrameId = requestAnimationFrame(gameLoop);
  }

  // --- EVENT HANDLERS ---
  function getTileIndexFromEvent(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.clientX || e.touches[0].clientX;
    const clientY = e.clientY || e.touches[0].clientY;
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const c = Math.floor(x / TILE_SIZE);
    const r = Math.floor(y / TILE_SIZE);
    if (r >= 0 && r < ROWS && c >= 0 && c < COLS) return { r, c };
    return null;
  }

  canvas.addEventListener("click", (e) => {
    if (!isPlaying || !img.complete) return;
    const index = getTileIndexFromEvent(e);
    if (index) moveTile(index.r, index.c);
  });

  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key))
      e.preventDefault();
    if (splashEl.style.display !== "none") {
      if (e.code === "Space") startGame();
      return;
    }
    if (winEl.style.display === "flex") {
      if (e.key.toLowerCase() === "r") startGame();
      if (e.key.toLowerCase() === "q") quitToMenu();
      return;
    }
    if (!isPlaying) return;
    const r = blank.r,
      c = blank.c;
    let moved = false;
    if (e.key === "ArrowUp" && r < ROWS - 1) {
      board[blank.r][blank.c] = board[r + 1][c];
      board[r + 1][c] = null;
      blank = { r: r + 1, c };
      moved = true;
    } else if (e.key === "ArrowDown" && r > 0) {
      board[blank.r][blank.c] = board[r - 1][c];
      board[r - 1][c] = null;
      blank = { r: r - 1, c };
      moved = true;
    } else if (e.key === "ArrowLeft" && c < COLS - 1) {
      board[blank.r][blank.c] = board[r][c + 1];
      board[r][c + 1] = null;
      blank = { r, c: c + 1 };
      moved = true;
    } else if (e.key === "ArrowRight" && c > 0) {
      board[blank.r][blank.c] = board[r][c - 1];
      board[r][c - 1] = null;
      blank = { r, c: c - 1 };
      moved = true;
    }
    if (moved) {
      moves++;
      if (isSolved()) endGame();
    }
  });

  canvas.addEventListener(
    "touchstart",
    (e) => {
      if (!isPlaying) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  canvas.addEventListener("touchend", (e) => {
    if (!isPlaying) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    const isHorizontal = Math.abs(dx) > Math.abs(dy);
    const SWIPE_THRESHOLD = 30;
    const r = blank.r,
      c = blank.c;
    let targetR = r,
      targetC = c;
    if (Math.abs(isHorizontal ? dx : dy) < SWIPE_THRESHOLD) return;
    if (isHorizontal) {
      if (dx > 0 && c > 0) targetC = c - 1;
      else if (dx < 0 && c < COLS - 1) targetC = c + 1;
    } else {
      if (dy > 0 && r > 0) targetR = r - 1;
      else if (dy < 0 && r < ROWS - 1) targetR = r + 1;
    }
    if (targetR !== r || targetC !== c) moveTile(targetR, targetC);
  });

  btnStart.addEventListener("click", startGame);
  startBtnS.addEventListener("click", startGame);

  // --- INISIALISASI ---
  canvas.width = CANVAS_SIZE;
  canvas.height = CANVAS_SIZE;
  img.onload = () => {
    initSolved();
    gameLoop();
  };
  img.onerror = () => {
    initSolved();
    gameLoop();
  };
  window.addEventListener("beforeunload", () => {
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
  });
})();
