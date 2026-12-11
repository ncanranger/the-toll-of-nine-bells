// input.js — keyboard (arrows/WASD/vi-keys, 1-4 choices, Q-P gear verbs)
// and touch buttons. Translates events into game actions; no rules here.
const MOVES = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
  k: [0, -1], j: [0, 1], h: [-1, 0], l: [1, 0], y: [-1, -1], u: [1, -1], b: [-1, 1], n: null,
};
const CHOICES = { 1: 'strike', 2: 'shove', 3: 'pin', 4: 'step' };
export const VERB_KEYS = 'qetyuiopfg';

export function bindInput(handlers) {
  window.addEventListener('keydown', (e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (key === 'r') return handlers.restart();
    if (key === 'n' && e.shiftKey === false && handlers.newSeed && e.key === 'N') return handlers.newSeed();
    if (CHOICES[key]) return handlers.choice(CHOICES[key]);
    if (key === '.' || key === ' ') { e.preventDefault(); return handlers.wait(); }
    const verbIdx = VERB_KEYS.indexOf(key);
    // WASD are movement first; gear verbs use the remaining Q-P letters.
    if (verbIdx >= 0) return handlers.verb(verbIdx);
    const move = MOVES[key] || MOVES[e.key];
    if (move) { e.preventDefault(); handlers.move(move[0], move[1]); }
  });
  document.addEventListener('click', (e) => {
    const moveBtn = e.target.closest('[data-move]');
    const choiceBtn = e.target.closest('[data-choice]');
    if (moveBtn) { const [dx, dy] = moveBtn.dataset.move.split(',').map(Number); handlers.move(dx, dy); }
    if (choiceBtn) handlers.choice(choiceBtn.dataset.choice);
  });
}
