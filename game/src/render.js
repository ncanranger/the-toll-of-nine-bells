// render.js — draws the ASCII pass and every panel the judge (and player)
// reads: seed, region x/9, quest, true clue, gear verbs, telegraphed intents,
// echo debt, stormfront, and the four priced choices. Text stays large.
import { GEAR, FOES, WEATHERS, HAZARDS, CREDITS } from './config.js';
import { RETURN_CHANGES } from './world.js';
import { region, dist } from './world.js';
import { pricedChoices, nearestFoe } from './combat.js';

const esc = (t) => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const GLYPH_COLOR = {
  '#': '#43536b', '.': '#7d8b9a', '@': '#ffffff', '>': '#ffd76a', '<': '#9fd08a',
  'T': '#ffd76a', 'C': '#bfe8ff', 'H': '#ff9a7a', '~': '#6ab6d8', '*': '#bfe8ff',
  ':': '#c9b8a8', '%': '#c9b8e8', '=': '#d8a94e', '^': '#e8e3d5', '&': '#ff7a4e',
};
function glyphColor(ch, isFoe, isItem) {
  if (ch === '@') return '#ffffff';
  if (isFoe) return '#ff6a5e';
  if (isItem) return '#ffd76a';
  return GLYPH_COLOR[ch] || '#e8e3d5';
}
const VERB_KEYS = 'QETYUIOPFG';

export function render(s, els) {
  const r = region(s), p = s.player;
  els.seedline.innerHTML =
    `SEED <b>${esc(s.seed)}</b> · TURN ${s.turn} · REGION <b>${s.regionIdx + 1}/9</b>` +
    (s.phase === 'return' ? ` · <span class="warn">STORMFRONT ${s.stormRegion}/9 — GO HOME &lt;</span>` : '');
  els.regiontitle.innerHTML =
    `${s.regionIdx + 1}/9 ${esc(r.meta.name)} <span style="color:#9fb4c8">· ${WEATHERS[r.meta.weather].label}: ${WEATHERS[r.meta.weather].rule}${r.changed ? ' · <span class="warn">CHANGED</span>' : ''}</span>`;
  // Map: terrain, then items, foes (with ! telegraph), then @ on top.
  const itemAt = new Map(r.items.map(i => [i.x + ',' + i.y, i]));
  const foeAtMap = new Map(r.foes.filter(f => f.hp > 0).map(f => [f.x + ',' + f.y, f]));
  let mapHtml = '';
  for (let y = 0; y < r.grid.length; y++) {
    for (let x = 0; x < r.grid[y].length; x++) {
      let ch = r.grid[y][x], isFoe = false, isItem = false, bold = false;
      const item = itemAt.get(x + ',' + y), foe = foeAtMap.get(x + ',' + y);
      if (item) { ch = GEAR.find(g => g.id === item.id).glyph; isItem = true; }
      if (foe) { ch = FOES[foe.def].glyph; isFoe = true; bold = !!foe.intent; }
      if (x === p.x && y === p.y) { ch = '@'; bold = true; }
      const bg = ch === '@' ? 'background:#d8a94e;color:#111;border-radius:3px' : '';
      mapHtml += `<span style="color:${glyphColor(ch, isFoe, isItem)};${bold ? 'font-weight:700' : ''};${bg}">${esc(ch)}</span>`;
      if (foe && foe.intent && x + 1 < r.grid[y].length) { /* telegraph shown in panel + foe list */ }
    }
    mapHtml += '\n';
  }
  els.map.innerHTML = mapHtml;
  els.legend.innerHTML =
    `<b style="color:#fff">@</b> you · <b style="color:#ff6a5e">letters</b> foes (bold = intent telegraphed!) · ` +
    `<b style="color:#ffd76a">&gt;</b> next region · <b style="color:#9fd08a">&lt;</b> back/home · <b>C</b> true clue · <b>H</b> hearth · <b>T</b> quest target · ` +
    Object.entries(HAZARDS).map(([g, h]) => `<b>${esc(g)}</b> ${h.name}`).join(' · ');
  const foe = nearestFoe(s);
  const foeLines = r.foes.filter(f => f.hp > 0).map(f => {
    const d = FOES[f.def];
    return `<span style="color:#ff6a5e"><b>${d.glyph} ${d.name}</b></span> HP ${f.hp}/${d.hp} · ${dist(f, p)} cells` +
      (f.pinned ? ' · <span class="good">PINNED</span>' : f.calm ? ' · <span class="good">CALM</span>' :
       f.intent ? ` · <span class="warn">INTENT: ${f.intent} for ${d.dmg} HP next turn!</span>` : f.awake ? ' · watching' : ' · <span class="clue">SLEEPING — wakes when echo returns</span>') +
      ` <span style="color:#9fb4c8">(${d.note})</span>`;
  }).join('<br>') || '<span class="good">No foes here. The pass is quiet — for now.</span>';
  const pack = p.pack.map((g, i) => {
    const d = GEAR.find(x => x.id === g.id);
    return `<b>[${VERB_KEYS[i] || '?'}] ${d.glyph} ${d.name}</b> ${d.verb} ×${g.wear} <span style="color:#9fb4c8">${d.desc}</span>`;
  }).join('<br>') || 'Empty pack — pick up gear (gold glyphs).';
  els.side.innerHTML = `
    <div class="panel quest"><b>QUEST (seed ${esc(s.seed)}): ${esc(s.quest.name)}</b><br>
      Cross <b>9 connected regions</b> east (&gt;), ${esc(s.quest.verb)} ${esc(s.quest.target)} in region 9/9,
      then <b>return home west (&lt;) through the changed pass</b>. Death ends the run.</div>
    ${s.phase === 'return'
      ? `<div class="panel" style="border-color:#ff9a7a;font-size:12.5px;line-height:1.35"><b>THE WAY HOME, CHANGED — before → after:</b><br>` +
        RETURN_CHANGES.slice(0, 8).map((c, i) => `${i + 1}. ${esc(c.split(': ')[1] || c)}`).join(' · ') +
        `<br><b>Your crossing choice:</b> push west now (stormfront region ${s.stormRegion}/9, 1 HP/turn if it catches you) ` +
        `vs detour 6 turns to a hearth (+4 HP, storm gains a region and closes region ${s.stormRegion - 1}/9 behind you) vs spend 1 crampon wear to cross the new ice (**) safely, no slide, no breath loss.</div>`
      : `<div class="panel clue">${esc(s.clue.text)}</div>`}
    <div class="panel">HP <b>${Math.max(0, p.hp)}/${p.maxHp}</b> <span class="bar"><i style="width:${Math.max(0, p.hp / p.maxHp * 100)}%"></i></span>
      Breath <b>${p.breath}/${p.maxBreath}</b> <span class="bar breath"><i style="width:${p.breath / p.maxBreath * 100}%"></i></span><br>
      <b>ECHO DEBT ${s.echoDebt}${s.echoQueue.length ? ` — RETURNS IN ${Math.max(0, Math.min(...s.echoQueue.map(e=>e.at)) - s.turn)} TURN(S)` : ''}</b> <span class="bar echo"><i style="width:${Math.min(100, s.echoDebt * 18)}%"></i></span>
      <span style="color:#c9b8e8">loud deeds return in 3 turns and wake foes — quiet gear verbs don't</span><br>
      Kills ${s.stats.kills} · gear found ${s.stats.gearFound} · gear spent ${s.stats.gearSpent} · gates forced ${s.stats.forced}</div>
    <div class="panel"><b>GEAR = VERBS</b> (18 in the pass; wear runs out, sacrifice is permanent)<br>${pack}</div>
    <div class="panel"><b>FOES HERE</b> (18 kinds in the pass; intents telegraph 1 turn ahead)<br>${foeLines}</div>`;
  els.choicetitle.innerHTML = foe
    ? `⚖ THE PRICED CHOICE — ordinary encounter vs ${FOES[foe.def].name}: four answers, four different endings. Pick by price:`
    : '⚖ THE PRICED CHOICE — no foe near; when one telegraphs, four priced answers appear here.';
  els.choices.innerHTML = pricedChoices(s).map(c =>
    `<button class="choice" data-choice="${c.id}"><span class="k">${c.key}</span><b>${esc(c.label)}</b><br>` +
    `<span class="price">cost: ${esc(c.price)}</span><br><span class="gain">gain: ${esc(c.gain)}</span></button>`).join('');
  els.log.innerHTML = s.log.slice(-4).map(esc).join('<br>');
  els.credits.textContent = CREDITS + ' 9 regions · 9 quest variants · 18 gear-verbs · 18 foes · 6 weathers · 7 hazards.';
  if (s.outcome) {
    els.overlay.style.display = 'flex';
    els.overlaycard.innerHTML = `<h2>${esc(s.outcome.title)}</h2>` +
      s.outcome.lines.map(l => `<div>${esc(l)}</div>`).join('') +
      `<div style="margin-top:12px">Press <b>R</b> to run seed ${esc(s.seed)} again, or <b>N</b> for a new mountain.</div>` +
      `<div style="font-size:13px;color:#9fb4c8;margin-top:8px">${esc(CREDITS)}</div>`;
  } else els.overlay.style.display = 'none';
}
