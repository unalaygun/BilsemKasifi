// Chess Engine with Alpha-Beta Pruning, Iterative Deepening, Transposition Table,
// Move Ordering (MVV-LVA, Killer Moves), and Quiescence Search.

const EMPTY = 0;
const WP = 1, WN = 2, WB = 3, WR = 4, WQ = 5, WK = 6;
const BP = 7, BN = 8, BB = 9, BR = 10, BQ = 11, BK = 12;

const WHITE = 0;
const BLACK = 1;

const PIECE_VALUES = [0, 100, 320, 330, 500, 900, 20000, -100, -320, -330, -500, -900, -20000];
const ABS_VALUES = [0, 100, 320, 330, 500, 900, 20000, 100, 320, 330, 500, 900, 20000];

// Piece-Square Tables (from White's perspective, index 0 = a8, 63 = h1)
const PST_P = [
   0,  0,  0,  0,  0,  0,  0,  0,
  50, 50, 50, 50, 50, 50, 50, 50,
  10, 10, 20, 30, 30, 20, 10, 10,
   5,  5, 10, 25, 25, 10,  5,  5,
   0,  0,  0, 20, 20,  0,  0,  0,
   5, -5,-10,  0,  0,-10, -5,  5,
   5, 10, 10,-20,-20, 10, 10,  5,
   0,  0,  0,  0,  0,  0,  0,  0
];

const PST_N = [
  -50,-40,-30,-30,-30,-30,-40,-50,
  -40,-20,  0,  0,  0,  0,-20,-40,
  -30,  0, 10, 15, 15, 10,  0,-30,
  -30,  5, 15, 20, 20, 15,  5,-30,
  -30,  0, 15, 20, 20, 15,  0,-30,
  -30,  5, 10, 15, 15, 10,  5,-30,
  -40,-20,  0,  5,  5,  0,-20,-40,
  -50,-40,-30,-30,-30,-30,-40,-50
];

const PST_B = [
  -20,-10,-10,-10,-10,-10,-10,-20,
  -10,  0,  0,  0,  0,  0,  0,-10,
  -10,  0,  5, 10, 10,  5,  0,-10,
  -10,  5,  5, 10, 10,  5,  5,-10,
  -10,  0, 10, 10, 10, 10,  0,-10,
  -10, 10, 10, 10, 10, 10, 10,-10,
  -10,  5,  0,  0,  0,  0,  5,-10,
  -20,-10,-10,-10,-10,-10,-10,-20
];

const PST_R = [
   0,  0,  0,  0,  0,  0,  0,  0,
   5, 10, 10, 10, 10, 10, 10,  5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
  -5,  0,  0,  0,  0,  0,  0, -5,
   0,  0,  0,  5,  5,  0,  0,  0
];

const PST_Q = [
  -20,-10,-10, -5, -5,-10,-10,-20,
  -10,  0,  0,  0,  0,  0,  0,-10,
  -10,  0,  5,  5,  5,  5,  0,-10,
   -5,  0,  5,  5,  5,  5,  0, -5,
    0,  0,  5,  5,  5,  5,  0, -5,
  -10,  5,  5,  5,  5,  5,  0,-10,
  -10,  0,  5,  0,  0,  0,  0,-10,
  -20,-10,-10, -5, -5,-10,-10,-20
];

const PST_K = [
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -30,-40,-40,-50,-50,-40,-40,-30,
  -20,-30,-30,-40,-40,-30,-30,-20,
  -10,-20,-20,-20,-20,-20,-20,-10,
   20, 20,  0,  0,  0,  0, 20, 20,
   20, 30, 10,  0,  0, 10, 30, 20
];

const PST_BY_TYPE = [null, PST_P, PST_N, PST_B, PST_R, PST_Q, PST_K];

function isWhitePiece(p) { return p >= 1 && p <= 6; }
function isBlackPiece(p) { return p >= 7 && p <= 12; }
function pieceColor(p) { return p === 0 ? -1 : (p <= 6 ? WHITE : BLACK); }
function pieceType(p) { return p === 0 ? 0 : (p <= 6 ? p : p - 6); }

// Zobrist Hashing
const ZOBRIST_PIECES = new Uint32Array(13 * 64 * 2);
const ZOBRIST_SIDE = new Uint32Array(2);
const ZOBRIST_CASTLE = new Uint32Array(16 * 2);
const ZOBRIST_EP = new Uint32Array(65 * 2);

(function initZobrist() {
  let seed = 0x9e3779b9;
  function rand32() {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return seed >>> 0;
  }
  for (let i = 0; i < ZOBRIST_PIECES.length; i++) ZOBRIST_PIECES[i] = rand32();
  ZOBRIST_SIDE[0] = rand32(); ZOBRIST_SIDE[1] = rand32();
  for (let i = 0; i < ZOBRIST_CASTLE.length; i++) ZOBRIST_CASTLE[i] = rand32();
  for (let i = 0; i < ZOBRIST_EP.length; i++) ZOBRIST_EP[i] = rand32();
})();

class ChessEngine {
  constructor() {
    this.board = new Int8Array(64);
    this.turn = WHITE;
    this.castling = 0b1111; // WK=1, WQ=2, BK=4, BQ=8
    this.ep = -1;
    this.halfmove = 0;
    this.fullmove = 1;
    this.history = [];
    this.tt = new Map();
    this.killers = Array.from({ length: 32 }, () => [0, 0]);
    this.nodes = 0;
    this.reset();
  }

  reset() {
    const start = [
      BR, BN, BB, BQ, BK, BB, BN, BR,
      BP, BP, BP, BP, BP, BP, BP, BP,
      0,  0,  0,  0,  0,  0,  0,  0,
      0,  0,  0,  0,  0,  0,  0,  0,
      0,  0,  0,  0,  0,  0,  0,  0,
      0,  0,  0,  0,  0,  0,  0,  0,
      WP, WP, WP, WP, WP, WP, WP, WP,
      WR, WN, WB, WQ, WK, WB, WN, WR
    ];
    this.board.set(start);
    this.turn = WHITE;
    this.castling = 0b1111;
    this.ep = -1;
    this.halfmove = 0;
    this.fullmove = 1;
    this.history = [];
    this.tt.clear();
  }

  cloneState() {
    return {
      board: new Int8Array(this.board),
      turn: this.turn,
      castling: this.castling,
      ep: this.ep,
      halfmove: this.halfmove,
      fullmove: this.fullmove
    };
  }

  restoreState(s) {
    this.board.set(s.board);
    this.turn = s.turn;
    this.castling = s.castling;
    this.ep = s.ep;
    this.halfmove = s.halfmove;
    this.fullmove = s.fullmove;
  }

  getHash() {
    let h1 = 0, h2 = 0;
    for (let sq = 0; sq < 64; sq++) {
      const p = this.board[sq];
      if (p !== 0) {
        const idx = (p * 64 + sq) * 2;
        h1 ^= ZOBRIST_PIECES[idx];
        h2 ^= ZOBRIST_PIECES[idx + 1];
      }
    }
    if (this.turn === BLACK) {
      h1 ^= ZOBRIST_SIDE[0];
      h2 ^= ZOBRIST_SIDE[1];
    }
    h1 ^= ZOBRIST_CASTLE[this.castling * 2];
    h2 ^= ZOBRIST_CASTLE[this.castling * 2 + 1];
    const epIdx = (this.ep === -1 ? 64 : this.ep) * 2;
    h1 ^= ZOBRIST_EP[epIdx];
    h2 ^= ZOBRIST_EP[epIdx + 1];
    return `${h1}_${h2}`;
  }

  findKing(color) {
    const k = color === WHITE ? WK : BK;
    for (let i = 0; i < 64; i++) {
      if (this.board[i] === k) return i;
    }
    return -1;
  }

  isSquareAttacked(sq, byColor) {
    const r = sq >> 3, c = sq & 7;
    const oppP = byColor === WHITE ? WP : BP;
    const oppN = byColor === WHITE ? WN : BN;
    const oppB = byColor === WHITE ? WB : BB;
    const oppR = byColor === WHITE ? WR : BR;
    const oppQ = byColor === WHITE ? WQ : BQ;
    const oppK = byColor === WHITE ? WK : BK;

    // Pawns
    const pDir = byColor === WHITE ? 1 : -1;
    const pr = r + pDir;
    if (pr >= 0 && pr < 8) {
      if (c - 1 >= 0 && this.board[pr * 8 + c - 1] === oppP) return true;
      if (c + 1 < 8 && this.board[pr * 8 + c + 1] === oppP) return true;
    }

    // Knights
    const nOffsets = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
    for (let i = 0; i < 8; i++) {
      const nr = r + nOffsets[i][0], nc = c + nOffsets[i][1];
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && this.board[nr * 8 + nc] === oppN) return true;
    }

    // King
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const kr = r + dr, kc = c + dc;
        if (kr >= 0 && kr < 8 && kc >= 0 && kc < 8 && this.board[kr * 8 + kc] === oppK) return true;
      }
    }

    // Orthogonal (Rook / Queen)
    const orth = [[-1,0],[1,0],[0,-1],[0,1]];
    for (let d = 0; d < 4; d++) {
      let nr = r + orth[d][0], nc = c + orth[d][1];
      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const p = this.board[nr * 8 + nc];
        if (p !== 0) {
          if (p === oppR || p === oppQ) return true;
          break;
        }
        nr += orth[d][0]; nc += orth[d][1];
      }
    }

    // Diagonal (Bishop / Queen)
    const diag = [[-1,-1],[-1,1],[1,-1],[1,1]];
    for (let d = 0; d < 4; d++) {
      let nr = r + diag[d][0], nc = c + diag[d][1];
      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const p = this.board[nr * 8 + nc];
        if (p !== 0) {
          if (p === oppB || p === oppQ) return true;
          break;
        }
        nr += diag[d][0]; nc += diag[d][1];
      }
    }

    return false;
  }

  inCheck(color = this.turn) {
    const kSq = this.findKing(color);
    if (kSq === -1) return false;
    return this.isSquareAttacked(kSq, color ^ 1);
  }

  generatePseudoMoves(capturesOnly = false) {
    const moves = [];
    const us = this.turn;
    const them = us ^ 1;

    for (let sq = 0; sq < 64; sq++) {
      const p = this.board[sq];
      if (p === 0 || pieceColor(p) !== us) continue;
      const type = pieceType(p);
      const r = sq >> 3, c = sq & 7;

      if (type === 1) { // Pawn
        const dir = us === WHITE ? -1 : 1;
        const startRow = us === WHITE ? 6 : 1;
        const promoRow = us === WHITE ? 0 : 7;

        // Forward
        if (!capturesOnly) {
          const f1 = (r + dir) * 8 + c;
          if (r + dir >= 0 && r + dir < 8 && this.board[f1] === 0) {
            if (r + dir === promoRow) {
              moves.push({ from: sq, to: f1, promo: us === WHITE ? WQ : BQ });
              moves.push({ from: sq, to: f1, promo: us === WHITE ? WN : BN });
            } else {
              moves.push({ from: sq, to: f1 });
              if (r === startRow) {
                const f2 = (r + 2 * dir) * 8 + c;
                if (this.board[f2] === 0) {
                  moves.push({ from: sq, to: f2, doublePush: true });
                }
              }
            }
          }
        }

        // Captures
        for (const dc of [-1, 1]) {
          const nc = c + dc, nr = r + dir;
          if (nc >= 0 && nc < 8 && nr >= 0 && nr < 8) {
            const targetSq = nr * 8 + nc;
            const target = this.board[targetSq];
            if (target !== 0 && pieceColor(target) === them) {
              if (nr === promoRow) {
                moves.push({ from: sq, to: targetSq, capture: target, promo: us === WHITE ? WQ : BQ });
                moves.push({ from: sq, to: targetSq, capture: target, promo: us === WHITE ? WN : BN });
              } else {
                moves.push({ from: sq, to: targetSq, capture: target });
              }
            } else if (targetSq === this.ep) {
              moves.push({ from: sq, to: targetSq, epCapture: true, capture: us === WHITE ? BP : WP });
            }
          }
        }
      } else if (type === 2) { // Knight
        const offsets = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
        for (let i = 0; i < 8; i++) {
          const nr = r + offsets[i][0], nc = c + offsets[i][1];
          if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
            const tSq = nr * 8 + nc;
            const target = this.board[tSq];
            if (target === 0) {
              if (!capturesOnly) moves.push({ from: sq, to: tSq });
            } else if (pieceColor(target) === them) {
              moves.push({ from: sq, to: tSq, capture: target });
            }
          }
        }
      } else if (type === 3 || type === 4 || type === 5) { // Bishop, Rook, Queen
        const dirs = [];
        if (type === 3 || type === 5) dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
        if (type === 4 || type === 5) dirs.push([-1,0],[1,0],[0,-1],[0,1]);
        for (let d = 0; d < dirs.length; d++) {
          let nr = r + dirs[d][0], nc = c + dirs[d][1];
          while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
            const tSq = nr * 8 + nc;
            const target = this.board[tSq];
            if (target === 0) {
              if (!capturesOnly) moves.push({ from: sq, to: tSq });
            } else {
              if (pieceColor(target) === them) {
                moves.push({ from: sq, to: tSq, capture: target });
              }
              break;
            }
            nr += dirs[d][0]; nc += dirs[d][1];
          }
        }
      } else if (type === 6) { // King
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
              const tSq = nr * 8 + nc;
              const target = this.board[tSq];
              if (target === 0) {
                if (!capturesOnly) moves.push({ from: sq, to: tSq });
              } else if (pieceColor(target) === them) {
                moves.push({ from: sq, to: tSq, capture: target });
              }
            }
          }
        }
        // Castling
        if (!capturesOnly && !this.inCheck(us)) {
          if (us === WHITE && sq === 60) {
            if ((this.castling & 1) && this.board[61] === 0 && this.board[62] === 0 &&
                !this.isSquareAttacked(61, BLACK) && !this.isSquareAttacked(62, BLACK)) {
              moves.push({ from: 60, to: 62, castle: 'WK' });
            }
            if ((this.castling & 2) && this.board[59] === 0 && this.board[58] === 0 && this.board[57] === 0 &&
                !this.isSquareAttacked(59, BLACK) && !this.isSquareAttacked(58, BLACK)) {
              moves.push({ from: 60, to: 58, castle: 'WQ' });
            }
          } else if (us === BLACK && sq === 4) {
            if ((this.castling & 4) && this.board[5] === 0 && this.board[6] === 0 &&
                !this.isSquareAttacked(5, WHITE) && !this.isSquareAttacked(6, WHITE)) {
              moves.push({ from: 4, to: 6, castle: 'BK' });
            }
            if ((this.castling & 8) && this.board[3] === 0 && this.board[2] === 0 && this.board[1] === 0 &&
                !this.isSquareAttacked(3, WHITE) && !this.isSquareAttacked(2, WHITE)) {
              moves.push({ from: 4, to: 2, castle: 'BQ' });
            }
          }
        }
      }
    }
    return moves;
  }

  makeMove(move) {
    const prev = {
      ep: this.ep,
      castling: this.castling,
      halfmove: this.halfmove,
      captured: this.board[move.to],
      movedPiece: this.board[move.from]
    };

    const p = this.board[move.from];
    this.board[move.from] = 0;
    this.board[move.to] = move.promo ? move.promo : p;

    if (move.epCapture) {
      const capSq = this.turn === WHITE ? move.to + 8 : move.to - 8;
      prev.epCapSq = capSq;
      prev.epCapPiece = this.board[capSq];
      this.board[capSq] = 0;
    }

    if (move.castle === 'WK') { this.board[61] = WR; this.board[63] = 0; }
    else if (move.castle === 'WQ') { this.board[59] = WR; this.board[56] = 0; }
    else if (move.castle === 'BK') { this.board[5] = BR; this.board[7] = 0; }
    else if (move.castle === 'BQ') { this.board[3] = BR; this.board[0] = 0; }

    this.ep = move.doublePush ? (this.turn === WHITE ? move.to + 8 : move.to - 8) : -1;

    // Update castling rights
    if (p === WK) this.castling &= ~3;
    else if (p === BK) this.castling &= ~12;
    if (move.from === 63 || move.to === 63) this.castling &= ~1;
    if (move.from === 56 || move.to === 56) this.castling &= ~2;
    if (move.from === 7 || move.to === 7) this.castling &= ~4;
    if (move.from === 0 || move.to === 0) this.castling &= ~8;

    this.halfmove = (pieceType(p) === 1 || move.capture) ? 0 : this.halfmove + 1;
    if (this.turn === BLACK) this.fullmove++;
    this.turn ^= 1;

    return prev;
  }

  unmakeMove(move, prev) {
    this.turn ^= 1;
    if (this.turn === BLACK) this.fullmove--;
    this.ep = prev.ep;
    this.castling = prev.castling;
    this.halfmove = prev.halfmove;

    this.board[move.from] = prev.movedPiece;
    this.board[move.to] = prev.captured;

    if (move.epCapture) {
      this.board[prev.epCapSq] = prev.epCapPiece;
    }
    if (move.castle === 'WK') { this.board[63] = WR; this.board[61] = 0; }
    else if (move.castle === 'WQ') { this.board[56] = WR; this.board[59] = 0; }
    else if (move.castle === 'BK') { this.board[7] = BR; this.board[5] = 0; }
    else if (move.castle === 'BQ') { this.board[0] = BR; this.board[3] = 0; }
  }

  generateLegalMoves(capturesOnly = false) {
    const pseudo = this.generatePseudoMoves(capturesOnly);
    const legal = [];
    const us = this.turn;
    for (let i = 0; i < pseudo.length; i++) {
      const m = pseudo[i];
      const prev = this.makeMove(m);
      if (!this.inCheck(us)) legal.push(m);
      this.unmakeMove(m, prev);
    }
    return legal;
  }

  evaluate() {
    let score = 0;
    for (let sq = 0; sq < 64; sq++) {
      const p = this.board[sq];
      if (p === 0) continue;
      score += PIECE_VALUES[p];
      const type = pieceType(p);
      const pst = PST_BY_TYPE[type];
      if (isWhitePiece(p)) {
        score += pst[sq];
      } else {
        const mirrorSq = (7 - (sq >> 3)) * 8 + (sq & 7);
        score -= pst[mirrorSq];
      }
    }
    return this.turn === WHITE ? score : -score;
  }

  scoreMove(move, ttMove, ply) {
    if (ttMove && move.from === ttMove.from && move.to === ttMove.to) return 1000000;
    if (move.capture) {
      const victim = ABS_VALUES[move.capture];
      const attacker = ABS_VALUES[this.board[move.from]];
      return 100000 + victim * 10 - attacker;
    }
    if (move.promo) return 90000 + ABS_VALUES[move.promo];
    const code = (move.from << 6) | move.to;
    if (this.killers[ply] && this.killers[ply][0] === code) return 80000;
    if (this.killers[ply] && this.killers[ply][1] === code) return 70000;
    return 0;
  }

  orderMoves(moves, ttMove, ply) {
    for (let i = 0; i < moves.length; i++) {
      moves[i]._score = this.scoreMove(moves[i], ttMove, ply);
    }
    moves.sort((a, b) => b._score - a._score);
  }

  quiescence(alpha, beta) {
    this.nodes++;
    const standPat = this.evaluate();
    if (standPat >= beta) return beta;
    if (alpha < standPat) alpha = standPat;

    const captures = this.generateLegalMoves(true);
    this.orderMoves(captures, null, 31);

    for (let i = 0; i < captures.length; i++) {
      const prev = this.makeMove(captures[i]);
      const score = -this.quiescence(-beta, -alpha);
      this.unmakeMove(captures[i], prev);

      if (score >= beta) return beta;
      if (score > alpha) alpha = score;
    }
    return alpha;
  }

  alphaBeta(depth, alpha, beta, ply) {
    this.nodes++;
    if (this.halfmove >= 100) return 0;

    const hash = this.getHash();
    const ttEntry = this.tt.get(hash);
    if (ttEntry && ttEntry.depth >= depth) {
      if (ttEntry.flag === 0) return ttEntry.score;
      if (ttEntry.flag === 1 && ttEntry.score >= beta) return ttEntry.score;
      if (ttEntry.flag === 2 && ttEntry.score <= alpha) return ttEntry.score;
    }

    if (depth <= 0) {
      return this.quiescence(alpha, beta);
    }

    const moves = this.generateLegalMoves(false);
    if (moves.length === 0) {
      if (this.inCheck()) return -50000 + ply;
      return 0; // Stalemate
    }

    this.orderMoves(moves, ttEntry ? ttEntry.bestMove : null, ply);

    let bestMove = null;
    let origAlpha = alpha;
    let bestScore = -Infinity;

    for (let i = 0; i < moves.length; i++) {
      const m = moves[i];
      const prev = this.makeMove(m);
      const score = -this.alphaBeta(depth - 1, -beta, -alpha, ply + 1);
      this.unmakeMove(m, prev);

      if (score > bestScore) {
        bestScore = score;
        bestMove = m;
      }
      if (score > alpha) {
        alpha = score;
      }
      if (alpha >= beta) {
        if (!m.capture && ply < 32) {
          const code = (m.from << 6) | m.to;
          if (this.killers[ply][0] !== code) {
            this.killers[ply][1] = this.killers[ply][0];
            this.killers[ply][0] = code;
          }
        }
        break;
      }
    }

    let flag = 0;
    if (bestScore <= origAlpha) flag = 2; // Upper bound
    else if (bestScore >= beta) flag = 1; // Lower bound

    if (this.tt.size > 200000) this.tt.clear();
    this.tt.set(hash, { depth, score: bestScore, flag, bestMove });

    return bestScore;
  }

  search(maxDepth = 7, onProgress = null) {
    this.nodes = 0;
    const startTime = Date.now();
    let bestMove = null;
    let bestScore = 0;

    const legal = this.generateLegalMoves(false);
    if (legal.length === 0) return { move: null, score: 0, nodes: 0, time: 0 };
    if (legal.length === 1) {
      return { move: legal[0], score: this.evaluate(), nodes: 1, time: 0 };
    }

    for (let d = 1; d <= maxDepth; d++) {
      const score = this.alphaBeta(d, -100000, 100000, 0);
      const ttEntry = this.tt.get(this.getHash());
      if (ttEntry && ttEntry.bestMove) {
        bestMove = ttEntry.bestMove;
        bestScore = score;
      }
      if (onProgress) {
        const whiteScore = this.turn === WHITE ? bestScore : -bestScore;
        onProgress({
          depth: d,
          score: whiteScore,
          nodes: this.nodes,
          time: Date.now() - startTime
        });
      }
      // Stop early if forced mate is found
      if (Math.abs(bestScore) > 45000) break;
    }

    const whiteScore = this.turn === WHITE ? bestScore : -bestScore;
    return {
      move: bestMove || legal[0],
      score: whiteScore,
      nodes: this.nodes,
      time: Date.now() - startTime
    };
  }
}

if (typeof module !== 'undefined') {
  module.exports = { ChessEngine, WHITE, BLACK };
}
