const boardInput = document.getElementById("boardSize");
const startBtn = document.getElementById("startGame");
const resetBtn = document.getElementById("resetGame");
const undoBtn = document.getElementById("undo");
const hintBtn = document.getElementById("hint");
const boardEl = document.getElementById("gameBoard");
const messageEl = document.getElementById("message");
const hudEl = document.getElementById("hud");
const actionsEl = document.getElementById("actions");
const queenCountEl = document.getElementById("queenCount");
const moveCountEl = document.getElementById("moveCount");
const timerEl = document.getElementById("timer");

const MIN_N = 4;
const MAX_N = 12;

let n = 0;
let queens = [];    // one [row, col] pair per placed queen
let history = [];   // { type: "add" | "remove", row, col }
let cells = [];     // DOM squares, index = row * n + col
let hintCell = null;
let seconds = 0;
let timerId = null;
let won = false;

startBtn.addEventListener("click", startGame);
resetBtn.addEventListener("click", resetGame);
undoBtn.addEventListener("click", undo);
hintBtn.addEventListener("click", showHint);
boardInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") startGame();
});
window.addEventListener("resize", () => {
  if (n) setCellSize();
});

/* ---------- Setup ---------- */

function startGame() {
  const size = Number(boardInput.value);
  if (!Number.isInteger(size) || size < MIN_N || size > MAX_N) {
    showMessage(`Please enter a whole number from ${MIN_N} to ${MAX_N}.`, true);
    return;
  }

  n = size;
  queens = [];
  history = [];
  hintCell = null;
  won = false;
  seconds = 0;

  buildBoard();
  setCellSize();
  boardEl.classList.remove("won");
  hudEl.classList.remove("hidden");
  actionsEl.classList.remove("hidden");
  startTimer();
  refresh();
  showMessage("Place your first queen. Click any square!");
}

function buildBoard() {
  boardEl.innerHTML = "";
  boardEl.style.setProperty("--n", n);
  cells = [];

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const square = document.createElement("div");
      // Checkerboard by row + column, so it stays correct for any N
      square.className = "square " + ((r + c) % 2 === 0 ? "light" : "dark");
      square.addEventListener("click", () => handleClick(r, c));
      boardEl.appendChild(square);
      cells.push(square);
    }
  }
}

function setCellSize() {
  const available = Math.min(window.innerWidth - 80, 560);
  const size = Math.max(26, Math.min(64, Math.floor(available / n)));
  boardEl.style.setProperty("--cell", size + "px");
}

function resetGame() {
  clearInterval(timerId);
  timerId = null;
  n = 0;
  queens = [];
  history = [];
  cells = [];
  hintCell = null;
  won = false;
  seconds = 0;

  boardEl.innerHTML = "";
  boardEl.classList.remove("won");
  hudEl.classList.add("hidden");
  actionsEl.classList.add("hidden");
  showMessage("Choose a board size and press Start to play again.");
}

/* ---------- Gameplay ---------- */

function handleClick(r, c) {
  if (won) return;
  hintCell = null;

  // Clicking a placed queen removes it
  const existing = indexOfQueenAt(r, c);
  if (existing !== -1) {
    queens.splice(existing, 1);
    history.push({ type: "remove", row: r, col: c });
    showMessage("Queen removed.");
    refresh();
    return;
  }

  // Refuse squares that a queen already attacks, and explain why
  const attacker = attackingQueen(r, c);
  if (attacker) {
    shake(r, c);
    showMessage(
      `Not here! That square is attacked by the queen at row ${attacker[0] + 1}, column ${attacker[1] + 1}.`,
      true
    );
    refresh();
    return;
  }

  queens.push([r, c]);
  history.push({ type: "add", row: r, col: c });

  if (queens.length === n) {
    won = true;
    showMessage(
      `Solved! All ${n} queens are safe after ${history.length} moves in ${formatTime(seconds)}.`
    );
  } else {
    showMessage(`Queen placed. ${n - queens.length} left to place.`);
  }
  refresh();
}

function undo() {
  if (history.length === 0) {
    showMessage("Nothing to undo.", true);
    return;
  }

  const last = history.pop();
  if (last.type === "add") {
    queens = queens.filter(([r, c]) => !(r === last.row && c === last.col));
  } else {
    queens.push([last.row, last.col]);
  }

  won = false;
  hintCell = null;
  boardEl.classList.remove("won");
  showMessage("Last move undone.");
  refresh();
}

function showHint() {
  if (won) return;

  const solution = findSolution(queens);
  if (!solution) {
    showMessage("Your current queens block every solution. Try Undo.", true);
    return;
  }

  // First row that still has no queen
  const row = [...Array(n).keys()].find((r) => !queens.some(([qr]) => qr === r));
  hintCell = [row, solution[row]];
  showMessage(`Hint: try row ${row + 1}, column ${solution[row] + 1}.`);
  refresh();
}

/* ---------- Helpers ---------- */

function indexOfQueenAt(r, c) {
  return queens.findIndex(([qr, qc]) => qr === r && qc === c);
}

// Returns the first queen that attacks (r, c), or undefined
function attackingQueen(r, c) {
  return queens.find(([qr, qc]) =>
    qr === r || qc === c || Math.abs(qr - r) === Math.abs(qc - c)
  );
}

// Finds one full solution that includes the already-placed queens.
// Returns an array where solution[row] = column, or null.
function findSolution(placed) {
  const cols = Array(n).fill(-1);
  const fixedRow = Array(n).fill(false);
  placed.forEach(([r, c]) => {
    cols[r] = c;
    fixedRow[r] = true;
  });

  const safe = (r, c) => {
    for (let p = 0; p < r; p++) {
      const pc = cols[p];
      if (pc === c || Math.abs(pc - c) === r - p) return false;
    }
    return true;
  };

  const solve = (r) => {
    if (r === n) return true;
    if (fixedRow[r]) return safe(r, cols[r]) && solve(r + 1);

    for (let c = 0; c < n; c++) {
      if (safe(r, c)) {
        cols[r] = c;
        if (solve(r + 1)) return true;
      }
    }
    cols[r] = -1;
    return false;
  };

  return solve(0) ? cols : null;
}

// Updates squares, counters, and buttons to match the current state
function refresh() {
  cells.forEach((cell, i) => {
    const r = Math.floor(i / n);
    const c = i % n;
    const qi = indexOfQueenAt(r, c);
    const isHint = !!hintCell && hintCell[0] === r && hintCell[1] === c;

    cell.classList.toggle("attacked", qi === -1 && !!attackingQueen(r, c));
    cell.classList.toggle("hint", isHint);

    // Only touch the DOM when a queen appears or leaves, so the drop animation plays once
    if (qi !== -1 && !cell.firstChild) {
      cell.innerHTML = '<span class="queen">&#9819;</span>';
    } else if (qi === -1 && cell.firstChild) {
      cell.innerHTML = "";
    }
  });

  queenCountEl.textContent = `${queens.length}/${n}`;
  moveCountEl.textContent = history.length;
  timerEl.textContent = formatTime(seconds);
  boardEl.classList.toggle("won", won);
  undoBtn.disabled = history.length === 0;
  hintBtn.disabled = won;
}

function shake(r, c) {
  const cell = cells[r * n + c];
  cell.classList.remove("shake");
  void cell.offsetWidth; // restart the animation
  cell.classList.add("shake");
  cell.addEventListener("animationend", () => cell.classList.remove("shake"), { once: true });
}

function startTimer() {
  clearInterval(timerId);
  timerId = setInterval(() => {
    if (!won) {
      seconds++;
      timerEl.textContent = formatTime(seconds);
    }
  }, 1000);
}

function formatTime(total) {
  const m = String(Math.floor(total / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function showMessage(text, isError = false) {
  messageEl.textContent = text;
  messageEl.classList.toggle("error", isError);
}
