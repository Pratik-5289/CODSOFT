/**
 * TicTacToe AI - Main Application Logic
 * Implements game state, UI render loops, screen transitions,
 * and AI behaviors (Easy, Medium, Hard/Minimax).
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- Game State Variables ---
  let board = Array(9).fill(null);
  let isPlayerTurn = true; // Player is always 'X'
  let currentDifficulty = 'medium';
  let isGameActive = false;
  let winningCombination = null;

  // Persisted scores per session (reset on difficulty change)
  const scores = {
    easy: { player: 0, ai: 0, draws: 0 },
    medium: { player: 0, ai: 0, draws: 0 },
    hard: { player: 0, ai: 0, draws: 0 }
  };

  // Winning lines mapping
  const WINNING_COMBOS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
    [0, 4, 8], [2, 4, 6]             // Diagonals
  ];

  // --- DOM Elements ---
  const screenLanding = document.getElementById('screen-landing');
  const screenDifficulty = document.getElementById('screen-difficulty');
  const screenGame = document.getElementById('screen-game');

  const btnStart = document.getElementById('btn-start');
  const btnBackLanding = document.getElementById('btn-back-landing');
  const btnRestart = document.getElementById('btn-restart');
  const btnMenu = document.getElementById('btn-menu');

  const difficultyCards = document.querySelectorAll('.difficulty-card');
  const cells = document.querySelectorAll('.cell');
  
  const badgeDifficulty = document.getElementById('game-difficulty-badge');
  const turnIndicator = document.getElementById('turn-indicator');
  
  const scorePlayerEl = document.getElementById('score-player');
  const scoreDrawsEl = document.getElementById('score-draws');
  const scoreAiEl = document.getElementById('score-ai');

  // --- SVG Templates for X and O ---
  const SVG_X = `
    <svg class="symbol-x" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M5 5L19 19" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
      <path d="M19 5L5 19" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
    </svg>
  `;

  const SVG_O = `
    <svg class="symbol-o" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="7" stroke="currentColor" stroke-width="3" fill="none"/>
    </svg>
  `;

  // --- Screen Navigation ---
  function changeScreen(fromScreen, toScreen) {
    fromScreen.classList.remove('active');
    // Allow a small delay for CSS transition
    setTimeout(() => {
      toScreen.classList.add('active');
    }, 150);
  }

  // Go to Difficulty Selection
  btnStart.addEventListener('click', () => {
    changeScreen(screenLanding, screenDifficulty);
  });

  // Go back to Landing Screen
  btnBackLanding.addEventListener('click', () => {
    changeScreen(screenDifficulty, screenLanding);
  });

  // Go to Menu (Difficulty Selection Screen)
  btnMenu.addEventListener('click', () => {
    isGameActive = false;
    changeScreen(screenGame, screenDifficulty);
  });

  // Handle Difficulty Selection
  difficultyCards.forEach(card => {
    card.addEventListener('click', () => {
      // Remove selection from all cards
      difficultyCards.forEach(c => c.classList.remove('selected'));
      
      // Select clicked card
      card.classList.add('selected');
      currentDifficulty = card.getAttribute('data-difficulty');

      // Subtle animation delay so user sees selection card click effect
      setTimeout(() => {
        initGame(currentDifficulty);
        changeScreen(screenDifficulty, screenGame);
      }, 350);
    });
  });

  // --- Game Mechanics ---
  
  // Initialize/Reset Game
  function initGame(diff) {
    board.fill(null);
    isPlayerTurn = true;
    isGameActive = true;
    winningCombination = null;

    // Reset cell DOM states
    cells.forEach(cell => {
      cell.innerHTML = '';
      cell.classList.remove('filled', 'winning-cell');
    });

    // Update Difficulty Header UI
    badgeDifficulty.textContent = `${diff.charAt(0).toUpperCase() + diff.slice(1)} Mode`;
    // Update badge styling class for difficulty
    badgeDifficulty.className = 'badge';
    badgeDifficulty.classList.add(`badge-${diff}`);

    updateTurnUI();
    updateScoreboardUI();
  }

  // Update Turn Indicator Text
  function updateTurnUI() {
    if (!isGameActive) return;
    
    if (isPlayerTurn) {
      turnIndicator.textContent = 'Your Turn (X)';
      turnIndicator.style.opacity = '1';
    } else {
      turnIndicator.textContent = 'AI is thinking...';
      // Subtle visual pulse for AI thinking
      turnIndicator.style.opacity = '0.6';
    }
  }

  // Update Stats / Scores UI
  function updateScoreboardUI() {
    const diffScores = scores[currentDifficulty];
    scorePlayerEl.textContent = diffScores.player;
    scoreDrawsEl.textContent = diffScores.draws;
    scoreAiEl.textContent = diffScores.ai;
  }

  // Cell Clicks (Player Move)
  cells.forEach(cell => {
    cell.addEventListener('click', () => {
      const idx = parseInt(cell.getAttribute('data-index'));
      
      // Prevent clicking if not player's turn, game is inactive, or cell is filled
      if (!isGameActive || !isPlayerTurn || board[idx] !== null) return;

      makeMove(idx, 'X');
    });
  });

  // Make a Move (Player or AI)
  function makeMove(index, symbol) {
    board[index] = symbol;
    
    const cellEl = document.getElementById(`cell-${index}`);
    cellEl.innerHTML = symbol === 'X' ? SVG_X : SVG_O;
    cellEl.classList.add('filled');

    // Check Win/Draw
    const winner = checkWinner(board);
    if (winner) {
      handleGameOver(winner);
    } else if (board.every(cell => cell !== null)) {
      handleGameOver('draw');
    } else {
      // Toggle turns
      isPlayerTurn = !isPlayerTurn;
      updateTurnUI();

      if (!isPlayerTurn) {
        // Trigger AI move with a natural delayed feel
        const aiDelay = currentDifficulty === 'hard' ? 600 : 500;
        setTimeout(playAIMove, aiDelay);
      }
    }
  }

  // Restart Button Handler
  btnRestart.addEventListener('click', () => {
    initGame(currentDifficulty);
  });

  // Check Board Winner
  function checkWinner(grid) {
    for (let combo of WINNING_COMBOS) {
      const [a, b, c] = combo;
      if (grid[a] && grid[a] === grid[b] && grid[a] === grid[c]) {
        winningCombination = combo;
        return grid[a];
      }
    }
    return null;
  }

  // Handles End Game States
  function handleGameOver(result) {
    isGameActive = false;
    const diffScores = scores[currentDifficulty];

    if (result === 'draw') {
      diffScores.draws += 1;
      turnIndicator.textContent = "It's a Draw!";
      turnIndicator.style.opacity = '1';
    } else {
      if (result === 'X') {
        diffScores.player += 1;
        turnIndicator.textContent = 'You Won!';
      } else {
        diffScores.ai += 1;
        turnIndicator.textContent = 'AI Won!';
      }
      turnIndicator.style.opacity = '1';

      // Highlight winning combination cells
      if (winningCombination) {
        winningCombination.forEach(idx => {
          document.getElementById(`cell-${idx}`).classList.add('winning-cell');
        });
      }
    }

    updateScoreboardUI();
  }

  // --- AI Logic Algorithms ---

  function playAIMove() {
    if (!isGameActive) return;

    let targetIndex;

    switch (currentDifficulty) {
      case 'easy':
        targetIndex = getEasyMove();
        break;
      case 'medium':
        targetIndex = getMediumMove();
        break;
      case 'hard':
        targetIndex = getHardMove();
        break;
      default:
        targetIndex = getEasyMove();
    }

    if (targetIndex !== undefined && targetIndex !== -1) {
      makeMove(targetIndex, 'O');
    }
  }

  // Easy Mode: Select any random available cell
  function getEasyMove() {
    const emptyIndices = getEmptyIndices(board);
    if (emptyIndices.length === 0) return -1;
    return emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
  }

  // Medium Mode: Smart but beatable AI
  // 1. If AI can win, play win move (100% of the time).
  // 2. If Player can win, block (80% of the time).
  // 3. Center square bias (50% of the time).
  // 4. Otherwise, pick a random cell.
  function getMediumMove() {
    const emptyIndices = getEmptyIndices(board);
    if (emptyIndices.length === 0) return -1;

    // 1. Check for immediate winning move for AI (O)
    for (let i of emptyIndices) {
      const tempBoard = [...board];
      tempBoard[i] = 'O';
      if (checkWinner(tempBoard) === 'O') {
        return i;
      }
    }

    // 2. Check to block Player's (X) immediate win
    if (Math.random() < 0.8) {
      for (let i of emptyIndices) {
        const tempBoard = [...board];
        tempBoard[i] = 'X';
        if (checkWinner(tempBoard) === 'X') {
          return i;
        }
      }
    }

    // 3. Bias to choose center square (4) if available
    if (board[4] === null && Math.random() < 0.5) {
      return 4;
    }

    // 4. Fallback: random move
    return emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
  }

  // Hard Mode: Optimal Minimax
  function getHardMove() {
    let bestScore = -Infinity;
    let move = -1;

    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = 'O';
        let score = minimax(board, 0, false);
        board[i] = null;
        
        if (score > bestScore) {
          bestScore = score;
          move = i;
        }
      }
    }
    return move;
  }

  // Minimax Algorithm
  function minimax(tempBoard, depth, isMaximizing) {
    const winner = checkWinnerForMinimax(tempBoard);
    
    if (winner === 'O') return 10 - depth;
    if (winner === 'X') return depth - 10;
    if (tempBoard.every(cell => cell !== null)) return 0;

    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (tempBoard[i] === null) {
          tempBoard[i] = 'O';
          let score = minimax(tempBoard, depth + 1, false);
          tempBoard[i] = null;
          bestScore = Math.max(score, bestScore);
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < 9; i++) {
        if (tempBoard[i] === null) {
          tempBoard[i] = 'X';
          let score = minimax(tempBoard, depth + 1, true);
          tempBoard[i] = null;
          bestScore = Math.min(score, bestScore);
        }
      }
      return bestScore;
    }
  }

  // Simplified winner check for minimax without setting winning combo state
  function checkWinnerForMinimax(grid) {
    for (let combo of WINNING_COMBOS) {
      const [a, b, c] = combo;
      if (grid[a] && grid[a] === grid[b] && grid[a] === grid[c]) {
        return grid[a];
      }
    }
    return null;
  }

  // Helper: Get list of empty cell indices
  function getEmptyIndices(grid) {
    const list = [];
    grid.forEach((val, idx) => {
      if (val === null) list.push(idx);
    });
    return list;
  }
});
