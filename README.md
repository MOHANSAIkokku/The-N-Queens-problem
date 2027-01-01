# ♛ N-Queens Game

An interactive browser game built around the classic **N-Queens problem**, a backtracking puzzle I learned in my 2nd year of B.Tech (ADSAA). The goal is to place N queens on an N×N chessboard so that no two queens attack each other. This project turns that algorithm idea into a playable, practical web app.

**Author:** Mohan Sai

---

## Table of Contents
- [About the Problem](#about-the-problem)
- [Features](#features)
- [Demo](#demo)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [How to Play](#how-to-play)
- [How It Works](#how-it-works)
- [Complexity](#complexity)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## About the Problem

Two queens attack each other if they share:
- the **same row**
- the **same column**
- the **same diagonal**

The task is to place N queens on an N×N board with none of them attacking another.

| N | Number of distinct solutions |
|---|------------------------------|
| 4 | 2 |
| 6 | 4 |
| 8 | 92 |

The problem is solved with **backtracking**: place a queen row by row, and when a placement leads to a dead end, undo it and try the next column.

---

## Features

- 🎯 **Interactive board** for any size from 4 to 12
- 🚫 **Instant conflict detection**: squares attacked by a queen are tinted red, and clicking one explains which queen is attacking it
- ↩️ **Undo** any move, including removed queens
- 💡 **Hint system** that uses backtracking to find a square that still leads to a full solution
- ⏱️ **Live timer** and move counter
- 🎉 **Win animation** when all queens are placed safely
- 📱 **Responsive layout** that scales the board for phones and desktops
- ♿ **Reduced-motion support** for users who prefer fewer animations

---

## Demo

> Add a screenshot or GIF here, for example `docs/demo.gif`.

---

## Project Structure

```
n-queens-game/
├── M.html      # Page layout and controls
├── M.css       # Styling, theme, and animations
├── M.js        # Game logic and backtracking solver
└── README.md   # Project documentation
```

---

## Getting Started

No build tools or dependencies are needed.

1. Clone the repository:
   ```bash
   git clone https://github.com/<your-username>/n-queens-game.git
   cd n-queens-game
   ```
2. Open `M.html` in any modern browser.

   Or double-click the file in your file explorer.

---

## How to Play

1. Enter a board size N between 4 and 12.
2. Press **Start Game** (or hit Enter).
3. Click a square to place a queen.
4. Click a placed queen to remove it.
5. Red-tinted squares are under attack. You can't place a queen there.
6. Use **Undo** to step back, or **Hint** if you get stuck.
7. Place all N queens to win.

---

## How It Works

### Conflict check
A square `(r, c)` is attacked by a queen at `(qr, qc)` when:

```js
qr === r || qc === c || Math.abs(qr - r) === Math.abs(qc - c)
```

This covers the row, column, and both diagonals.

### Hint solver (backtracking)
The hint finds a full solution that includes the queens already on the board:

1. Fix the rows that already have queens.
2. For each remaining row, try every column that is safe.
3. Recurse to the next row. If no column works, backtrack and try a different one.
4. Return the first complete solution found.

The solver keeps the player's existing choices and suggests the next square from that solution.

---

## Complexity

| Approach | Time | Space |
|----------|------|-------|
| Brute force (all N² placements) | O(N^N) | O(N) |
| Backtracking with pruning (used here) | Much faster in practice, roughly O(N!) worst case | O(N) |

Backtracking prunes a branch as soon as a conflict appears, so it avoids exploring most of the search space.

---

## Roadmap

- [ ] Show all solutions for a given N
- [ ] Count solutions for each board size
- [ ] Animated auto-solver using backtracking, with step-by-step playback
- [ ] Sound effects for placing and removing queens
- [ ] Save best time in local storage
- [ ] Keyboard controls for accessibility

---

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push the branch: `git push origin feature/your-feature`
5. Open a Pull Request.

---

## License

This project is licensed under the MIT License. See the `LICENSE` file for details.
