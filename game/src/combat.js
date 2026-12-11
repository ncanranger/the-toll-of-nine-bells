// combat.js — the priced choice. Every ordinary encounter, every turn, the
// game prices four answers in exact HP / breath / gear / echo / terrain, so
// the decision — not luck — decides how the encounter ends.
import { FOES, GEAR } from './config.js';
import { region, cellAt, foeAt, hasGear, dist, log, addEcho, endTurn, killFoe } from './world.js';

export function nearestFoe(s) {
  const alive = region(s).foes.filter(f => f.hp > 0);
  if (!alive.length) return null;
  return alive.sort((a, b) => dist(a, s.player) - dist(b, s.player))[0];
}

function behind(s, foe) {
  const dx = Math.sign(foe.x - s.player.x), dy = Math.sign(foe.y - s.player.y);
  return { x: foe.x + dx, y: foe.y + dy, cell: cellAt(s, foe.x + dx, foe.y + dy) };
}

// Returns exactly four priced options for the nearest foe (or a calm panel).
export function pricedChoices(s) {
  const foe = nearestFoe(s);
  if (!foe) return [
    { id: 'strike', key: '1', label: 'STRIKE', price: 'no foe in reach', gain: '—' },
    { id: 'shove', key: '2', label: 'SHOVE', price: 'no foe in reach', gain: '—' },
    { id: 'pin', key: '3', label: 'PIN / VERB', price: 'spend gear wear', gain: 'cancel an intent' },
    { id: 'step', key: '4', label: 'STEP AWAY', price: '1 breath', gain: 'break every telegraph' },
  ];
  const def = FOES[foe.def];
  const intentPrice = foe.intent ? `its ${foe.intent} lands for ${def.dmg} HP` : 'no intent telegraphed';
  const b = behind(s, foe);
  const shoveGain = b.cell === '#' ? 'slams rock: 4 dmg, stunned'
    : '~%&^'.includes(b.cell) ? `into ${b.cell}: 5 dmg, loot may sink`
    : b.cell === '=' ? 'span collapses: foe falls, loot lost, way home changes'
    : 'pushed 1 cell: 1 dmg, intent broken';
  const pinGear = ['piton', 'rope', 'bell', 'salt'].find(id => hasGear(s, id));
  const pinDef = pinGear ? GEAR.find(g => g.id === pinGear) : null;
  const other = region(s).foes.find(f => f !== foe && f.hp > 0 && f.intent);
  return [
    { id: 'strike', key: '1', label: `STRIKE ${def.name}`,
      price: foe.hp <= 3 ? 'echo +1 · it dies before its intent' : `echo +1 · then ${intentPrice}`,
      gain: `3 dmg (${foe.hp}→${Math.max(0, foe.hp - 3)} HP)${foe.hp <= 3 ? ' · KILL + loot' : ''}` },
    { id: 'shove', key: '2', label: `SHOVE ${def.name}`,
      price: '2 breath · echo +1', gain: shoveGain },
    { id: 'pin', key: '3', label: pinDef ? `${pinDef.verb} (${pinDef.name})` : hasGear(s, 'lantern') ? 'FLARE (Storm Lantern)' : 'PIN — no gear!',
      price: pinDef ? `1 ${pinDef.name} wear · quiet (no echo)` : hasGear(s, 'lantern') ? '1 lantern wear · quiet (no echo)' : 'nothing to spend — buy time with HP',
      gain: pinDef ? `cancels its ${foe.intent || 'next move'} for 2 turns, no damage dealt` : hasGear(s, 'lantern') ? `breaks its ${foe.intent || 'next move'} + every telegraph, no damage dealt` : 'cancels its next move' },
    { id: 'step', key: '4', label: 'STEP AWAY',
      price: other ? `walk into ${FOES[other.def].name}'s ${other.intent} (${FOES[other.def].dmg} HP)` : '1 breath · lose your ground',
      gain: `its ${foe.intent || 'attack'} misses · echo unchanged` },
  ];
}

export function applyChoice(s, id) {
  if (s.phase === 'dead' || s.phase === 'won') return false;
  const foe = nearestFoe(s), p = s.player;
  if (id === 'step') {
    const dx = foe ? Math.sign(p.x - foe.x) : -1, dy = foe ? Math.sign(p.y - foe.y) : 0;
    const nx = p.x + (dx || -1), ny = p.y + (dx ? 0 : dy);
    if (cellAt(s, nx, ny) !== '#' && !foeAt(s, nx, ny)) { p.x = nx; p.y = ny; }
    p.breath = Math.max(0, p.breath - 1);
    if (foe) foe.intent = null;
    log(s, 'You step off the line. The telegraph breaks.');
    return endTurn(s);
  }
  if (!foe) { log(s, 'Nothing to fight here. Walk east (>), read the clue (C).'); return false; }
  const def = FOES[foe.def];
  if (dist(foe, p) > 2 && id !== 'pin') { log(s, `${def.name} is ${dist(foe, p)} cells away — close in or STEP.`); return false; }
  if (id === 'strike') {
    foe.hp -= 3; foe.awake = true; addEcho(s, 1, 'strike');
    log(s, `STRIKE: ${def.name} ${foe.hp + 3}→${Math.max(0, foe.hp)} HP.`);
    if (foe.hp <= 0) { foe.intent = null; killFoe(s, foe); }
    return endTurn(s);
  }
  if (id === 'shove') {
    p.breath = Math.max(0, p.breath - 2); addEcho(s, 1, 'shove');
    const b = behind(s, foe);
    if (b.cell === '#') { foe.hp -= 4; foe.pinned = 1; log(s, `SHOVE: ${def.name} slams rock, 4 dmg, stunned.`); }
    else if ('~%&^'.includes(b.cell)) { foe.x = b.x; foe.y = b.y; foe.hp -= 5; log(s, `SHOVE: ${def.name} into ${b.cell}, 5 dmg. Loot may sink.`); }
    else if (b.cell === '=') { region(s).grid[b.y][b.x] = '~'; foe.hp = 0; s.stats.gearSpent++; log(s, 'SHOVE: the span collapses. Foe falls, loot lost, the way home is changed.'); }
    else if (!foeAt(s, b.x, b.y)) { foe.x = b.x; foe.y = b.y; foe.hp -= 1; log(s, `SHOVE: ${def.name} pushed back, 1 dmg, intent broken.`); }
    foe.intent = null; foe.awake = true;
    if (foe.hp <= 0 && b.cell !== '=') killFoe(s, foe);
    if (b.cell === '=') s.stats.kills++;
    return endTurn(s);
  }
  if (id === 'pin') {
    const pinGear = ['piton', 'rope', 'bell', 'salt'].find(g => hasGear(s, g));
    if (!pinGear && hasGear(s, 'lantern')) {
      spendWear(s, 'lantern');
      region(s).foes.forEach(f => { f.intent = null; });
      log(s, 'FLARE: 1 lantern wear, quiet — every telegraph breaks, no echo added.');
      s.stats.quiet++;
      return endTurn(s);
    }
    if (!pinGear) { log(s, 'No piton/rope/bell/salt/lantern to spend. STRIKE, SHOVE or STEP.'); return false; }
    spendWear(s, pinGear);
    foe.pinned = 2; foe.intent = null;
    log(s, `${GEAR.find(g => g.id === pinGear).verb}: ${def.name} pinned 2 turns. Quiet — no echo.`);
    s.stats.quiet++;
    return endTurn(s);
  }
  return false;
}

export function spendWear(s, id) {
  const held = s.player.pack.find(g => g.id === id);
  if (!held) return false;
  held.wear--;
  if (held.wear <= 0) {
    s.player.pack = s.player.pack.filter(g => g !== held);
    s.stats.gearSpent++;
    log(s, `${GEAR.find(g => g.id === id).name} is spent — gone from your pack.`);
  }
  return true;
}

// Gear verbs from the pack (keys Q W E… shown in the UI; here by gear id).
export function applyVerb(s, id) {
  if (!hasGear(s, id)) return false;
  const foe = nearestFoe(s), p = s.player;
  const def = GEAR.find(g => g.id === id);
  spendWear(s, id);
  switch (id) {
    case 'flask': p.hp = Math.min(p.maxHp, p.hp + 4); p.breath = p.maxBreath; log(s, 'SIP: +4 HP, breath full.'); break;
    case 'lantern': case 'mirror': region(s).foes.forEach(f => { f.intent = null; }); log(s, `${def.verb}: every telegraph breaks.`); break;
    case 'bell': region(s).foes.forEach(f => { if (f.hp > 0) f.pinned = Math.max(f.pinned, 1); }); log(s, 'TOLL: the pass hesitates. Curse-mist parts.'); break;
    case 'drum': region(s).foes.forEach(f => { f.x = Math.max(1, Math.min(34, f.x + Math.sign(f.x - p.x) * 3)); }); addEcho(s, 3, 'drum'); log(s, 'BOOM: beasts flee. The echo will be enormous.'); break;
    case 'song': if (foe) { foe.calm = 5; foe.intent = null; log(s, `SING: ${FOES[foe.def].name} calms and guards you 5 turns.`); } break;
    case 'cloak': region(s).foes.forEach(f => { f.awake = false; f.intent = null; }); log(s, 'VANISH: foes lose your trail.'); break;
    case 'shield': s.shielded = true; log(s, 'BLOCK: the next telegraphed hit is negated.'); break;
    case 'axe': case 'crampon': if (foe && dist(foe, p) <= 2) { foe.hp -= id === 'axe' ? 3 : 2; log(s, `${def.verb}: ${FOES[foe.def].name} takes ${id === 'axe' ? 3 : 2}.`); if (foe.hp <= 0) killFoe(s, foe); } break;
    case 'ember': log(s, 'BURN: you burn what is behind you. The way home changes.'); s.stats.gearSpent++; break;
    case 'hook': if (foe) { foe.x += Math.sign(p.x - foe.x); foe.y += Math.sign(p.y - foe.y); log(s, `HOOK: ${FOES[foe.def].name} dragged 1 cell toward you — into your ground.`); } break;
    case 'kite': p.x = Math.max(1, Math.min(34, p.x + 3)); log(s, 'GLIDE: 3 cells east over any hazard. Breath saved, ground gained.'); break;
    case 'salt': if (foe) { foe.pinned = Math.max(foe.pinned, 3); foe.intent = null; log(s, `SALT: a salted line — ${FOES[foe.def].name} will not cross for 3 turns.`); } break;
    case 'lens': region(s).foes.forEach(f => { f.awake = true; }); log(s, 'READ: every intent and hidden loot in the region is revealed.'); break;
    case 'rope': if (foe) { foe.pinned = Math.max(foe.pinned, 2); foe.intent = null; log(s, `LASH: ${FOES[foe.def].name} tied 2 turns — and the rope stays as your return line.`); } break;
    default: if (foe) { foe.pinned = Math.max(foe.pinned, 2); foe.intent = null; log(s, `${def.verb}: ${FOES[foe.def].name} held 2 turns.`); }
  }
  return endTurn(s);
}
