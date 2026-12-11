// shots.js — deterministic screenshot scenes (?shot=cover|gear|return|end).
// Each scene stages a real run state through the game's own rules/data, so
// screenshots are honest renders: cover = a priced ordinary encounter,
// gear = clue + gear-verbs, return = the changed pass, end = the outcome.
import { FOES } from './config.js';
import { applyReturnChange, log } from './world.js';

function place(s, regionIdx, x, y) {
  s.regionIdx = regionIdx;
  // Carve a small clearing so staged actors never sit inside rock.
  const g = s.regions[regionIdx].grid;
  for (let yy = y - 3; yy <= y + 3; yy++) for (let xx = x - 5; xx <= x + 5; xx++)
    if (g[yy] && g[yy][xx] === '#') g[yy][xx] = '.';
  s.player.x = x; s.player.y = y;
}
function addFoe(s, glyph, x, y, hp, intent) {
  const def = FOES.findIndex(f => f.glyph === glyph);
  s.regions[s.regionIdx].foes.push({ x, y, def, hp, intent, pinned: 0, calm: 0, awake: true });
}

export function stageShot(s, shot) {
  if (shot === 'cover') {
    // Turn 68, region 5/9, HP 6: Hookjaw lunging, crow shooting, echo pending.
    place(s, 4, 16, 8);
    s.turn = 68; s.player.hp = 6; s.player.breath = 4; s.echoDebt = 3;
    s.echoQueue = [{ at: 71, amount: 3, why: 'strike + shove' }];
    s.player.pack = [
      { id: 'piton', wear: 1 }, { id: 'bell', wear: 2 }, { id: 'crampon', wear: 3 },
      { id: 'lantern', wear: 2 }, { id: 'flask', wear: 1 },
    ];
    s.regions[4].foes = [];
    addFoe(s, 'h', 17, 8, 5, 'lunge');   // Hookjaw adjacent, telegraphing
    addFoe(s, 'c', 13, 5, 3, 'shot');    // Cairn Crow covering the step-away cell
    addFoe(s, 'a', 21, 11, 6, null);    // Ash Wraith approaching
    const g = s.regions[4].grid; g[8][18] = '='; g[8][19] = '~'; // span + meltwater behind Hookjaw
    s.stats = { kills: 7, gearFound: 9, gearSpent: 3, forced: 0, echoes: 4, loud: 11, quiet: 6 };
    s.log = [
      'Region 5/9 — Bell Foundry Ruin · ashfall. HP 6. The ordinary encounter that decides runs:',
      'Hookjaw telegraphs LUNGE (3 HP). Crow telegraphs SHOT over your retreat. Echo returns in 3 turns.',
      'Four answers below — strike, shove onto the span, pin with your last piton, or step into the shot.',
    ];
  } else if (shot === 'gear') {
    // A second ordinary encounter where the best answer FLIPS: no pin gear,
    // breath 2, echo returns NEXT turn — killing loudly is now the trap.
    place(s, 2, 15, 8);
    s.turn = 34; s.player.hp = 11; s.player.breath = 2; s.echoDebt = 4;
    s.echoQueue = [{ at: 35, amount: 4, why: 'drum + strikes' }];
    s.player.pack = [
      { id: 'lantern', wear: 2 }, { id: 'boots', wear: 4 },
      { id: 'hook', wear: 3 }, { id: 'flask', wear: 2 },
    ];
    s.regions[2].foes = [];
    addFoe(s, 'w', 16, 8, 3, 'lunge');   // wolf: strike would kill it...
    addFoe(s, 'g', 11, 11, 4, null);     // ...but echo wakes the goat + more
    addFoe(s, 'c', 20, 5, 3, null);
    addFoe(s, 's', 24, 12, 4, null);      // scree snake: the SECOND echo's sleeper
    s.regions[2].foes[1].awake = false; s.regions[2].foes[2].awake = false; s.regions[2].foes[3].awake = false;
    const g = s.regions[2].grid; g[8][17] = '^'; // teeth rock behind the wolf
    s.stats = { kills: 4, gearFound: 7, gearSpent: 4, forced: 0, echoes: 2, loud: 8, quiet: 9 };
    s.log = [
      'Same four answers, opposite optimum: echo RETURNS NEXT TURN, breath 2, no piton/rope/bell left.',
      'STRIKE kills the wolf, +1 echo: in 3 turns it wakes the sleeping Scree Snake too. Card 3 FLARE is quiet.',
      'Gear is verbs that wear out: PIN/LASH/TOLL/FLARE/BRACE/HOOK/SIP — spending one changes every later fight.',
    ];
  } else if (shot === 'return') {
    place(s, 6, 18, 8);
    s.phase = 'return'; s.turn = 132; s.player.hp = 9; s.player.breath = 5;
    s.stormRegion = 8; s.echoDebt = 2;
    s.player.pack = [
      { id: 'crampon', wear: 2 }, { id: 'bell', wear: 1 }, { id: 'axe', wear: 3 }, { id: 'flask', wear: 1 },
    ];
    for (let i = 0; i < 8; i++) applyReturnChange(s, i);
    s.regions[6].foes = [];
    addFoe(s, 'y', 21, 8, 8, 'slam'); addFoe(s, 'e', 14, 5, 8, 'shot'); addFoe(s, 'v', 24, 12, 6, null);
    s.stats = { kills: 13, gearFound: 14, gearSpent: 6, forced: 1, echoes: 8, loud: 19, quiet: 12 };
    s.log = [
      'QUEST DONE at the Summit Shrine. Now run HOME west (<) — the stormfront walks behind you.',
      'Changed pass: floods, wolf dens, rockfall, wider ford, rekindled embers, slid scree, new ice.',
      'Stormfront at region 8/9, you are in 7/9. Every 14 turns it takes another region. Do not linger.',
    ];
  } else if (shot === 'end') {
    place(s, 0, 3, 8);
    s.phase = 'won'; s.turn = 171; s.player.hp = 7; s.player.breath = 6;
    s.player.pack = [{ id: 'bell', wear: 1 }, { id: 'crampon', wear: 1 }];
    s.stats = { kills: 16, gearFound: 15, gearSpent: 7, forced: 1, echoes: 9, loud: 22, quiet: 17 };
    s.outcome = {
      won: true, title: 'YOU ANSWERED THE CALL — AND CAME HOME',
      lines: [
        `Seed ${s.seed} · Quest: ${s.quest.name} · Turns 171 · Regions crossed 9/9 and back`,
        'Kills 16 · Gear found 15 · Gear spent/sacrificed 7 · Gates forced 1 · Echoes returned 9',
        'Loud deeds 22 · Quiet deeds 17 · HP left 7/18 · Death would have ended the run — permadeath, always',
        'Run it again: R replays this seed, N rolls a new mountain (new quest, new pass, same true clue).',
      ],
    };
    log(s, 'Home. The ninth bell is silent. You win.');
  }
  return s;
}
