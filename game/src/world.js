// world.js — seeded generation of the nine-region pass and the turn engine.
// Pure logic, no DOM: the headless self-test imports this file directly.
import { W, H, REGIONS, QUESTS, GEAR, FOES } from './config.js';
import { makeRng } from './random.js';

// The east gate of region i is gated by a danger; the gear that answers it is
// guaranteed to lie in region i or earlier. Forcing a gate is always possible
// at a priced cost (4 HP + echo), so no seed can soft-lock.
export const GATES = [
  null,
  { danger: 'a sheer ledge',    gear: ['piton', 'hook'] },
  { danger: 'a chasm span',     gear: ['rope', 'kite'] },
  { danger: 'a meltwater ford', gear: ['boots', 'rope'] },
  { danger: 'curse-mist',       gear: ['bell', 'salt'] },
  { danger: 'a scree chute',    gear: ['boots', 'piton'] },
  { danger: 'an icefall wall',  gear: ['crampon', 'axe'] },
  { danger: 'the storm saddle', gear: ['bell', 'shield', 'cloak'] },
  null,
];
const BIOME_TERRAIN = {
  steps: ['.', '.', ':'], pine: ['.', '.', '%'], ledge: [':', '.', '^'],
  river: ['~', '.', '~'], ruin: ['.', '&', '%'], scree: [':', ':', '^'],
  ice: ['*', '*', '.'], storm: ['^', ':', '.'], summit: ['*', '.', '^'],
};
// How each region is changed on the way back (stormfront return journey).
export const RETURN_CHANGES = [
  'Pilgrim Steps: meltwater floods the lower steps (~)',
  'Pine Hollow: wolves den in the pines (+2 wolves)',
  'Goat Ledges: rockfall blocks the old line (^ ^ ^)',
  'The Meltwater: the ford runs twice as wide (~ ~)',
  'Bell Foundry Ruin: embers rekindle (& &), wraiths return',
  'Scree Cathedral: the chute slides — scree everywhere (::)',
  'Icefall Teeth: new ice sheets the path (**)',
  'Storm Saddle: lightning walks the saddle',
  'Summit Shrine: the shrine bell tolls on its own',
];

const key = (x, y) => x + ',' + y;
export const inBounds = (x, y) => x >= 0 && y >= 0 && x < W && y < H;

function genRegion(rng, idx, quest) {
  const meta = REGIONS[idx];
  const grid = Array.from({ length: H }, () => Array(W).fill('#'));
  // Carve a winding west->east path first: connectivity is guaranteed.
  let y = rng.int(4, H - 5);
  const path = [];
  for (let x = 1; x < W - 1; x++) {
    grid[y][x] = '.'; path.push([x, y]);
    if (rng.chance(0.45)) { y = Math.max(2, Math.min(H - 3, y + rng.pick([-1, 1]))); grid[y][x] = '.'; path.push([x, y]); }
  }
  // Open chambers around the path, then dress with biome terrain.
  for (let n = 0; n < 950; n++) {
    const [px, py] = rng.pick(path);
    const x = px + rng.int(-5, 5), yy = py + rng.int(-4, 4);
    if (x > 0 && yy > 0 && x < W - 1 && yy < H - 1 && rng.chance(0.82)) grid[yy][x] = '.';
  }
  const terrain = BIOME_TERRAIN[meta.biome];
  for (let yy = 1; yy < H - 1; yy++) for (let x = 1; x < W - 1; x++)
    if (grid[yy][x] === '.' && rng.chance(0.16)) grid[yy][x] = rng.pick(terrain);
  for (const [x, yy] of path) if ('~%'.includes(grid[yy][x])) grid[yy][x] = '.'; // path stays walkable
  const west = { x: 1, y: path[0][1] }, east = { x: W - 2, y: path[path.length - 1][1] };
  grid[west.y][west.x] = '<'; grid[east.y][east.x] = idx === 8 ? '.' : '>';
  const free = [];
  for (let yy = 1; yy < H - 1; yy++) for (let x = 2; x < W - 2; x++)
    if (grid[yy][x] === '.') free.push({ x, y: yy });
  const spots = rng.shuffle(free);
  const take = () => spots.pop() || { x: 3, y: 3 };
  const region = { idx, meta, grid, west, east, items: [], foes: [], changed: false };
  // Foes: tier-appropriate, more deeper in.
  const pool = FOES.map((f, i) => ({ f, i })).filter(({ f }) => f.tier <= meta.foeTier && f.tier >= meta.foeTier - 1);
  const foeCount = idx === 8 ? 2 : 2 + Math.floor(idx / 2);
  for (let n = 0; n < foeCount; n++) {
    const { f, i } = rng.pick(pool); const s = take();
    region.foes.push({ x: s.x, y: s.y, def: i, hp: f.hp, intent: null, pinned: 0, calm: 0, awake: idx < 2 });
  }
  if (idx === 1) { const s = take(); grid[s.y][s.x] = 'C'; region.clueAt = s; }
  if (idx % 3 === 0) { const s = take(); grid[s.y][s.x] = 'H'; region.hearthAt = s; }
  if (idx === 8) {
    const s = take(); grid[s.y][s.x] = 'T'; region.objectiveAt = s;
    const bossDef = quest.kind === 'beast' ? FOES.findIndex(f => f.name === quest.target.replace('the ', '')) : 17;
    region.foes.push({ x: Math.min(W - 3, s.x + 2), y: s.y, def: bossDef >= 0 ? bossDef : 17, hp: FOES[bossDef >= 0 ? bossDef : 17].hp, intent: null, pinned: 0, calm: 0, awake: true, boss: true });
  }
  region._take = take;
  return region;
}

export function newRun(seed) {
  const rng = makeRng(seed);
  const quest = QUESTS[Math.abs([...String(seed)].reduce((a, c) => a + c.charCodeAt(0), 0)) % QUESTS.length];
  const regions = REGIONS.map((_, i) => genRegion(rng, i, quest));
  // Guaranteed gate gear + a seeded spread of the rest of the 18.
  const placed = new Set();
  GATES.forEach((gate, i) => {
    if (!gate) return;
    const id = gate.gear[0];
    if (!placed.has(id)) { const s = regions[i]._take(); regions[i].items.push({ x: s.x, y: s.y, id }); placed.add(id); }
  });
  for (const g of rng.shuffle(GEAR)) {
    if (placed.has(g.id)) continue;
    const r = regions[rng.int(0, 7)]; const s = r._take();
    r.items.push({ x: s.x, y: s.y, id: g.id }); placed.add(g.id);
  }
  regions.forEach(r => delete r._take);
  const gateGear = GEAR.find(g => g.id === GATES[4].gear[0]);
  const clue = {
    region: 9, kind: quest.kind,
    text: `TRUE CLUE — ${quest.target} waits in region 9/9 (Summit Shrine), east and up. ` +
          `Curse-mist bars region 5/9: carry the ${gateGear.name} (${gateGear.glyph}) or pay 4 HP to force it. ` +
          `Loud deeds echo back in 3 turns. The way home will not be the way you came.`,
  };
  const start = regions[0].west;
  return {
    seed: String(seed), quest, clue, regions, regionIdx: 0,
    player: { x: start.x + 1, y: start.y, hp: 18, maxHp: 18, breath: 10, maxBreath: 10, pack: [{ id: 'piton', wear: 3 }, { id: 'flask', wear: 2 }] },
    turn: 0, echoDebt: 0, echoQueue: [], phase: 'out', stormRegion: 9, stormClock: 0,
    log: [`Seed ${seed} · ${quest.name}. Cross 9 regions, ${quest.verb} ${quest.target}, then come home.`],
    stats: { kills: 0, gearFound: 0, gearSpent: 0, forced: 0, echoes: 0, loud: 0, quiet: 0 },
    outcome: null, rngState: rng,
  };
}

// The clue is a promise the generator keeps; the self-test verifies it.
export function clueIsTrue(state) {
  const summit = state.regions[8];
  return state.clue.region === 9 && !!summit.objectiveAt &&
    state.regions.slice(0, 5).some(r => r.items.some(i => i.id === 'bell') || state.player.pack.some(p => p.id === 'bell'));
}

export const region = (s) => s.regions[s.regionIdx];
export const cellAt = (s, x, y) => inBounds(x, y) ? region(s).grid[y][x] : '#';
export const foeAt = (s, x, y) => region(s).foes.find(f => f.hp > 0 && f.x === x && f.y === y);
export const hasGear = (s, id) => s.player.pack.some(p => p.id === id);
export const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

export function log(s, msg) { s.log.push(msg); if (s.log.length > 60) s.log.shift(); }

export function addEcho(s, amount, why) {
  if (amount <= 0) { s.stats.quiet++; return; }
  s.stats.loud++; s.echoDebt += amount;
  s.echoQueue.push({ at: s.turn + 3, amount, why });
  log(s, `Echo debt +${amount} (${why}) — it returns in 3 turns.`);
}

function hurt(s, dmg, why) {
  s.player.hp -= dmg;
  log(s, `${why} −${dmg} HP (${Math.max(0, s.player.hp)}/${s.player.maxHp}).`);
  if (s.player.hp <= 0 && s.phase !== 'dead') {
    s.phase = 'dead';
    s.outcome = { won: false, title: 'THE MOUNTAIN KEEPS YOU', lines: outcomeLines(s, why) };
  }
}
export function outcomeLines(s, why = '') {
  return [
    `Seed ${s.seed} · Quest: ${s.quest.name} · Turns ${s.turn} · Region reached ${s.regionIdx + 1}/9`,
    `Kills ${s.stats.kills} · Gear found ${s.stats.gearFound} · Gear spent/sacrificed ${s.stats.gearSpent} · Gates forced ${s.stats.forced}`,
    `Echoes returned ${s.stats.echoes} · Loud deeds ${s.stats.loud} · Quiet deeds ${s.stats.quiet}${why ? ' · Fell to: ' + why : ''}`,
  ];
}

function enterRegion(s, idx, fromEast) {
  s.regionIdx = idx;
  const r = region(s);
  const at = fromEast ? r.east : r.west;
  s.player.x = at.x + (fromEast ? -1 : 1); s.player.y = at.y;
  log(s, `Region ${idx + 1}/9 — ${r.meta.name} · ${r.meta.weather}${r.changed ? ' · CHANGED by the storm' : ''}.`);
}

function completeQuest(s) {
  s.phase = 'return'; s.stormRegion = 9; s.stormClock = 0;
  log(s, `QUEST DONE: you ${s.quest.verb} ${s.quest.target}. Now the stormfront walks home behind you — reach region 1 and step west (<).`);
  // The pass changes behind you, region by region, permanently.
  s.regions.forEach((r, i) => { if (i < 8) applyReturnChange(s, i); });
}
export function applyReturnChange(s, idx) {
  const r = s.regions[idx];
  if (r.changed) return;
  r.changed = true;
  const rng = s.rngState;
  const dress = ['~', '%', '^', '~', '&', ':', '*', '^', '.'][idx];
  let n = 0;
  for (let y = 1; y < H - 1 && n < 26; y++) for (let x = 1; x < W - 1 && n < 26; x++)
    if (r.grid[y][x] === '.' && rng.chance(0.14)) { r.grid[y][x] = dress; n++; }
  if (idx === 1 || idx === 4) {
    const def = idx === 1 ? 3 : 9; // wolves / ash wraiths move in
    for (let k = 0; k < 2; k++) r.foes.push({ x: 6 + k * 8, y: 4 + k * 6, def, hp: FOES[def].hp, intent: null, pinned: 0, calm: 0, awake: true });
  }
  log(s, 'Changed pass — ' + RETURN_CHANGES[idx]);
}

// One player action, then the mountain answers. Actions:
// {type:'move',dx,dy} {type:'wait'} — combat verbs live in combat.js and
// call endTurn() themselves.
export function playerMove(s, dx, dy) {
  if (s.phase === 'dead' || s.phase === 'won') return false;
  const p = s.player, nx = p.x + dx, ny = p.y + dy;
  const foe = foeAt(s, nx, ny);
  if (foe) { bumpAttack(s, foe); return endTurn(s); }
  const cell = cellAt(s, nx, ny);
  if (cell === '#') { log(s, 'Rock. The mountain says no.'); return false; }
  if (cell === 'T') { completeQuest(s); return endTurn(s); }
  if (cell === '>' && s.regionIdx < 8) {
    const gate = GATES[s.regionIdx];
    if (gate && !gate.gear.some(id => hasGear(s, id))) {
      s.stats.forced++;
      log(s, `No ${gate.gear.join('/')} for ${gate.danger} — you force it, bleeding.`);
      hurt(s, 4, 'Forcing the gate'); addEcho(s, 2, 'forced gate');
      if (s.phase === 'dead') return true;
    } else if (gate) log(s, `Your gear answers ${gate.danger}. Through.`);
    enterRegion(s, s.regionIdx + 1, false);
    return endTurn(s);
  }
  if (cell === '<') {
    if (s.regionIdx === 0) {
      if (s.phase === 'return') {
        s.phase = 'won';
        s.outcome = { won: true, title: 'YOU ANSWERED THE CALL — AND CAME HOME', lines: outcomeLines(s) };
        log(s, 'Home. The ninth bell is silent. You win.');
      } else log(s, 'Home is behind you. The quest is east, up, region 9/9.');
      return endTurn(s);
    }
    enterRegion(s, s.regionIdx - 1, true);
    return endTurn(s);
  }
  p.x = nx; p.y = ny;
  onEnterCell(s, cell);
  return endTurn(s);
}

export function bumpAttack(s, foe) {
  const def = FOES[foe.def];
  foe.hp -= 3; foe.awake = true;
  log(s, `Strike ${def.name} (${foe.glyph}) for 3 — HP ${Math.max(0, foe.hp)}/${def.hp}.`);
  addEcho(s, 1, 'steel on stone');
  if (foe.hp <= 0) killFoe(s, foe);
}
export function killFoe(s, foe) {
  s.stats.kills++;
  log(s, `${FOES[foe.def].name} falls. Loot glints where it stood.`);
  region(s).items.push({ x: foe.x, y: foe.y, id: 'flask' });
}

function onEnterCell(s, cell) {
  const p = s.player, r = region(s);
  const itemIdx = r.items.findIndex(i => i.x === p.x && i.y === p.y);
  if (itemIdx >= 0) {
    const item = r.items.splice(itemIdx, 1)[0];
    const def = GEAR.find(g => g.id === item.id);
    const held = p.pack.find(g => g.id === item.id);
    if (held) held.wear += def.wear; else p.pack.push({ id: item.id, wear: def.wear });
    s.stats.gearFound++;
    log(s, `Picked up ${def.name} (${def.glyph}) — verb ${def.verb}: ${def.desc}`);
  }
  if (cell === 'C') log(s, s.clue.text);
  if (cell === 'H') { p.hp = Math.min(p.maxHp, p.hp + 4); p.breath = p.maxBreath; log(s, 'Hearth: +4 HP, breath restored.'); }
  if (cell === '~') { p.breath = Math.max(0, p.breath - 2); log(s, 'Meltwater steals 2 breath.'); }
  if (cell === '%' && !hasGear(s, 'bell')) addEcho(s, 1, 'curse-mist');
  if (cell === '&') hurt(s, 2, 'Ember bed');
  if (cell === '^' && !hasGear(s, 'boots') && !hasGear(s, 'axe')) hurt(s, 1, 'Teeth rock');
  if (cell === '*' && !hasGear(s, 'crampon')) log(s, 'Ice: you slide, breathless (−1 breath).'), p.breath = Math.max(0, p.breath - 1);
  if (cell === ':' && !hasGear(s, 'boots')) log(s, 'Scree shifts underfoot (−1 breath).'), p.breath = Math.max(0, p.breath - 1);
}

// Foes telegraph one turn, then land it. The player always sees the price.
export function endTurn(s) {
  if (s.phase === 'dead' || s.phase === 'won') return true;
  s.turn++;
  const p = s.player;
  p.breath = Math.min(p.maxBreath, p.breath + 1);
  // Echo returns.
  for (const e of s.echoQueue.filter(e => e.at <= s.turn)) {
    s.stats.echoes++; s.echoDebt = Math.max(0, s.echoDebt - e.amount);
    let woke = 0;
    for (const f of region(s).foes) if (f.hp > 0 && !f.awake) { f.awake = true; woke++; }
    log(s, `ECHO RETURNS (${e.why}): ${woke ? woke + ' foe(s) wake and know your cell' : 'the pass rings — nothing wakes, this time'}.`);
  }
  s.echoQueue = s.echoQueue.filter(e => e.at > s.turn);
  // Stormfront on the return journey.
  if (s.phase === 'return') {
    s.stormClock++;
    if (s.stormClock % 14 === 0 && s.stormRegion > 1) {
      s.stormRegion--;
      log(s, `Stormfront reaches region ${s.stormRegion}/9. ${s.stormRegion <= s.regionIdx + 1 ? 'IT IS ON YOU — move west!' : 'Keep ahead of it.'}`);
    }
    if (s.regionIdx + 1 >= s.stormRegion) { hurt(s, 1, 'Stormfront'); p.breath = Math.max(0, p.breath - 2); }
  }
  // Foes act on last turn's telegraph, then telegraph anew.
  for (const foe of region(s).foes) {
    if (foe.hp <= 0) continue;
    const def = FOES[foe.def];
    if (foe.pinned > 0) { foe.pinned--; foe.intent = null; continue; }
    if (foe.calm > 0) { foe.calm--; foe.intent = null; continue; }
    if (!foe.awake && dist(foe, p) > 6) { foe.intent = null; continue; }
    foe.awake = true;
    const d = dist(foe, p);
    if (foe.intent && d <= (def.intent === 'shot' || def.intent === 'spit' ? 5 : 2)) {
      if (s.shielded) { log(s, `Door Shield blocks ${def.name}'s ${def.intent} entirely.`); }
      else {
        hurt(s, def.dmg, `${def.name} ${def.intent}`);
        if (def.intent === 'drain') p.breath = Math.max(0, p.breath - 3);
        if (def.intent === 'curse') addEcho(s, 1, 'curse');
        if ((def.intent === 'butt' || def.intent === 'slam') && !hasGear(s, 'boots')) log(s, 'You are shoved off your line.');
      }
      foe.intent = null;
      if (s.phase === 'dead') return true;
      continue;
    }
    if (d > 1 && !(def.intent === 'shot' && d <= 5)) {
      const dx = Math.sign(p.x - foe.x), dy = Math.sign(p.y - foe.y);
      const tries = Math.abs(p.x - foe.x) > Math.abs(p.y - foe.y) ? [[dx, 0], [0, dy]] : [[0, dy], [dx, 0]];
      for (const [mx, my] of tries) {
        const nx = foe.x + mx, ny = foe.y + my;
        if (cellAt(s, nx, ny) !== '#' && !foeAt(s, nx, ny) && !(nx === p.x && ny === p.y)) { foe.x = nx; foe.y = ny; break; }
      }
    }
    foe.intent = dist(foe, p) <= 5 ? def.intent : null;
  }
  s.shielded = false;
  return true;
}
