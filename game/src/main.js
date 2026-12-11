// main.js — boot: seed from ?seed= (default a daily mountain), wire input to
// the turn engine, render after every action, save best run locally.
import { newRun, playerMove, endTurn } from './world.js';
import { applyChoice, applyVerb } from './combat.js';
import { render } from './render.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';
import { sfx } from './audio.js';

const els = {};
for (const id of ['seedline', 'regiontitle', 'map', 'legend', 'side', 'choicetitle', 'choices', 'log', 'credits', 'overlay', 'overlaycard'])
  els[id] = document.getElementById(id);

const params = new URLSearchParams(location.search);
let seed = params.get('seed') || String(20261211);
let state = newRun(seed);
const shot = params.get('shot');
if (shot) stageShot(state, shot);

function draw() {
  render(state, els);
  if (state.outcome) {
    (state.outcome.won ? sfx.win : sfx.lose)();
    try {
      const best = JSON.parse(localStorage.getItem('nine-bells-best') || 'null');
      if (!best || state.turn < best.turn) localStorage.setItem('nine-bells-best', JSON.stringify({ seed, turn: state.turn, won: state.outcome.won }));
    } catch { /* private mode */ }
  }
}
function after(acted, sound) { if (acted) { sound && sound(); draw(); } }

bindInput({
  move: (dx, dy) => after(playerMove(state, dx, dy), sfx.move),
  choice: (id) => after(applyChoice(state, id), id === 'pin' ? sfx.quiet : sfx.strike),
  verb: (i) => { const g = state.player.pack[i]; if (g) after(applyVerb(state, g.id), sfx.quiet); },
  wait: () => after(endTurn(state), sfx.move),
  restart: () => { state = newRun(seed); if (shot) stageShot(state, shot); draw(); },
  newSeed: () => { seed = String(Math.floor(Math.random() * 900000) + 100000); state = newRun(seed); draw(); },
});

draw();
window.__game = state;
window.__shotReady = true;
