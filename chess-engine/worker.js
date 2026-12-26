importScripts('engine.js');

const engine = new ChessEngine();

self.onmessage = function (e) {
  const { type, state, depth } = e.data;
  if (type === 'search') {
    engine.restoreState({
      board: new Int8Array(state.board),
      turn: state.turn,
      castling: state.castling,
      ep: state.ep,
      halfmove: state.halfmove,
      fullmove: state.fullmove
    });

    const result = engine.search(depth || 7, (progress) => {
      self.postMessage({ type: 'progress', ...progress });
    });

    self.postMessage({ type: 'result', ...result });
  }
};
