const PIECE_UNICODE = {
  1: '♙', 2: '♘', 3: '♗', 4: '♖', 5: '♕', 6: '♔',
  7: '♟', 8: '♞', 9: '♝', 10: '♜', 11: '♛', 12: '♚'
};

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

const game = new ChessEngine();
let worker = null;

let mode = 'human-ai'; // 'human-ai' or 'ai-ai'
let humanColor = WHITE;
let flipped = false;
let selectedSq = -1;
let legalMovesForSelected = [];
let lastMove = null;
let isThinking = false;
let aiPlaying = false;
let moveList = [];
let undoStack = [];

const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status-bar');
const evalFillEl = document.getElementById('eval-bar-fill');
const evalTextEl = document.getElementById('eval-text');
const moveHistoryEl = document.getElementById('move-history');
const depthSelect = document.getElementById('depth-select');
const statDepthEl = document.getElementById('stat-depth');
const statNodesEl = document.getElementById('stat-nodes');
const statTimeEl = document.getElementById('stat-time');

const btnHumanAi = document.getElementById('btn-human-ai');
const btnAiAi = document.getElementById('btn-ai-ai');
const aiAiControls = document.getElementById('ai-ai-controls');
const btnTogglePlay = document.getElementById('btn-toggle-play');

function initWorker() {
  if (worker) worker.terminate();
  worker = new Worker('worker.js');
  worker.onmessage = (e) => {
    const data = e.data;
    if (data.type === 'progress') {
      updateEvalBar(data.score);
      statDepthEl.textContent = data.depth;
      statNodesEl.textContent = data.nodes.toLocaleString('tr-TR');
      statTimeEl.textContent = `${(data.time / 1000).toFixed(2)}s`;
    } else if (data.type === 'result') {
      isThinking = false;
      updateEvalBar(data.score);
      statNodesEl.textContent = data.nodes.toLocaleString('tr-TR');
      statTimeEl.textContent = `${(data.time / 1000).toFixed(2)}s`;

      if (data.move) {
        executeMove(data.move);
      }

      if (mode === 'ai-ai' && aiPlaying && !isGameOver()) {
        setTimeout(() => {
          if (aiPlaying && !isGameOver()) triggerEngineMove();
        }, 250);
      }
    }
  };
}

function updateEvalBar(whiteCentipawns) {
  if (Math.abs(whiteCentipawns) > 40000) {
    const mateIn = Math.ceil((50000 - Math.abs(whiteCentipawns)) / 2);
    const sign = whiteCentipawns > 0 ? '+' : '-';
    evalTextEl.textContent = `${sign}M${Math.max(1, mateIn)}`;
    evalFillEl.style.width = whiteCentipawns > 0 ? '100%' : '0%';
    return;
  }

  const pawns = whiteCentipawns / 100;
  const sign = pawns > 0 ? '+' : '';
  evalTextEl.textContent = `${sign}${pawns.toFixed(2)}`;

  // Sigmoid mapping to 5%..95%
  const winProb = 1 / (1 + Math.exp(-0.4 * pawns));
  const pct = Math.max(4, Math.min(96, winProb * 100));
  evalFillEl.style.width = `${pct.toFixed(1)}%`;
}

function sqToAlg(sq) {
  const r = 8 - (sq >> 3);
  const c = FILES[sq & 7];
  return `${c}${r}`;
}

function formatMove(move, piece) {
  if (move.castle === 'WK' || move.castle === 'BK') return 'O-O';
  if (move.castle === 'WQ' || move.castle === 'BQ') return 'O-O-O';
  const type = pieceType(piece);
  const letters = ['', '', 'A', 'F', 'K', 'V', 'Ş'];
  const cap = move.capture ? 'x' : '';
  const promo = move.promo ? '=V' : '';
  return `${letters[type]}${cap}${sqToAlg(move.to)}${promo}`;
}

function executeMove(move) {
  undoStack.push({
    state: game.cloneState(),
    lastMove,
    moveListLen: moveList.length
  });

  const movedPiece = game.board[move.from];
  const notation = formatMove(move, movedPiece);
  game.makeMove(move);
  lastMove = move;
  moveList.push(notation);
  selectedSq = -1;
  legalMovesForSelected = [];

  renderBoard();
  renderHistory();
  updateStatus();
}

function isGameOver() {
  return game.generateLegalMoves(false).length === 0 || game.halfmove >= 100;
}

function updateStatus() {
  const legal = game.generateLegalMoves(false);
  if (legal.length === 0) {
    if (game.inCheck()) {
      const winner = game.turn === WHITE ? 'Siyah' : 'Beyaz';
      statusEl.textContent = `Şah Mat! ${winner} kazandı.`;
    } else {
      statusEl.textContent = 'Pat! Oyun berabere.';
    }
    aiPlaying = false;
    btnTogglePlay.textContent = 'Başlat';
    return;
  }
  if (game.halfmove >= 100) {
    statusEl.textContent = '50 hamle kuralı! Berabere.';
    aiPlaying = false;
    btnTogglePlay.textContent = 'Başlat';
    return;
  }

  const side = game.turn === WHITE ? 'Beyaz' : 'Siyah';
  const checkText = game.inCheck() ? ' (ŞAH!)' : '';
  const thinkText = isThinking ? ' — Motor düşünüyor...' : '';
  statusEl.textContent = `Sıra: ${side}${checkText}${thinkText}`;
}

function triggerEngineMove() {
  if (isThinking || isGameOver()) return;
  isThinking = true;
  updateStatus();

  const depth = parseInt(depthSelect.value, 10) || 7;
  worker.postMessage({
    type: 'search',
    depth,
    state: {
      board: Array.from(game.board),
      turn: game.turn,
      castling: game.castling,
      ep: game.ep,
      halfmove: game.halfmove,
      fullmove: game.fullmove
    }
  });
}

function onSquareClick(sq) {
  if (isThinking || mode === 'ai-ai' || game.turn !== humanColor || isGameOver()) return;

  const move = legalMovesForSelected.find((m) => m.to === sq);
  if (move) {
    executeMove(move);
    if (!isGameOver()) {
      setTimeout(triggerEngineMove, 50);
    }
    return;
  }

  const p = game.board[sq];
  if (p !== 0 && pieceColor(p) === humanColor) {
    selectedSq = sq;
    const allLegal = game.generateLegalMoves(false);
    legalMovesForSelected = allLegal.filter((m) => m.from === sq);
  } else {
    selectedSq = -1;
    legalMovesForSelected = [];
  }
  renderBoard();
}

function renderBoard() {
  boardEl.innerHTML = '';
  const inCheckSq = game.inCheck() ? game.findKing(game.turn) : -1;

  for (let i = 0; i < 64; i++) {
    const sq = flipped ? 63 - i : i;
    const r = sq >> 3, c = sq & 7;
    const isLight = (r + c) % 2 === 0;

    const div = document.createElement('div');
    div.className = `square ${isLight ? 'light' : 'dark'}`;

    if (sq === selectedSq) div.classList.add('selected');
    if (lastMove && (sq === lastMove.from || sq === lastMove.to)) div.classList.add('last-move');
    if (sq === inCheckSq) div.classList.add('in-check');

    const legalTarget = legalMovesForSelected.find((m) => m.to === sq);
    if (legalTarget) {
      div.classList.add(game.board[sq] !== 0 || legalTarget.epCapture ? 'legal-capture' : 'legal-dot');
    }

    const p = game.board[sq];
    if (p !== 0) {
      const span = document.createElement('span');
      span.textContent = PIECE_UNICODE[p];
      span.className = isWhitePiece(p) ? 'piece-white' : 'piece-black';
      div.appendChild(span);
    }

    div.addEventListener('click', () => onSquareClick(sq));
    boardEl.appendChild(div);
  }
}

function renderHistory() {
  moveHistoryEl.innerHTML = '';
  for (let i = 0; i < moveList.length; i += 2) {
    const num = document.createElement('span');
    num.className = 'move-num';
    num.textContent = `${i / 2 + 1}.`;

    const wMove = document.createElement('span');
    wMove.textContent = moveList[i] || '';

    const bMove = document.createElement('span');
    bMove.textContent = moveList[i + 1] || '';

    moveHistoryEl.appendChild(num);
    moveHistoryEl.appendChild(wMove);
    moveHistoryEl.appendChild(bMove);
  }
  moveHistoryEl.scrollTop = moveHistoryEl.scrollHeight;
}

function resetGame() {
  aiPlaying = false;
  isThinking = false;
  initWorker();
  game.reset();
  selectedSq = -1;
  legalMovesForSelected = [];
  lastMove = null;
  moveList = [];
  undoStack = [];
  btnTogglePlay.textContent = 'Başlat';
  updateEvalBar(0);
  statDepthEl.textContent = '-';
  statNodesEl.textContent = '-';
  statTimeEl.textContent = '-';
  renderBoard();
  renderHistory();
  updateStatus();
}

btnHumanAi.addEventListener('click', () => {
  mode = 'human-ai';
  aiPlaying = false;
  btnHumanAi.classList.add('active');
  btnAiAi.classList.remove('active');
  aiAiControls.classList.add('hidden');
  btnTogglePlay.textContent = 'Başlat';
});

btnAiAi.addEventListener('click', () => {
  mode = 'ai-ai';
  btnAiAi.classList.add('active');
  btnHumanAi.classList.remove('active');
  aiAiControls.classList.remove('hidden');
});

btnTogglePlay.addEventListener('click', () => {
  if (isGameOver()) return;
  aiPlaying = !aiPlaying;
  btnTogglePlay.textContent = aiPlaying ? 'Duraklat' : 'Devam Et';
  if (aiPlaying && !isThinking) {
    triggerEngineMove();
  }
});

document.getElementById('btn-new-game').addEventListener('click', resetGame);

document.getElementById('btn-flip').addEventListener('click', () => {
  flipped = !flipped;
  renderBoard();
});

document.getElementById('btn-undo').addEventListener('click', () => {
  if (isThinking || undoStack.length === 0) return;
  const steps = mode === 'human-ai' && undoStack.length >= 2 ? 2 : 1;
  for (let i = 0; i < steps; i++) {
    const snap = undoStack.pop();
    if (!snap) break;
    game.restoreState(snap.state);
    lastMove = snap.lastMove;
    moveList.length = snap.moveListLen;
  }
  selectedSq = -1;
  legalMovesForSelected = [];
  renderBoard();
  renderHistory();
  updateStatus();
});

initWorker();
renderBoard();
updateStatus();
