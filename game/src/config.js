// config.js — all content tables for THE TOLL OF NINE BELLS.
// 9 regions · 9 quest variants (3 kinds x 3) · 18 gear-verbs · 18 foes ·
// 6 weathers · 7 hazards. Data only; rules live in world.js / combat.js.

export const W = 36, H = 17;               // one region, in ASCII cells
export const REGION_COUNT = 9;

export const REGIONS = [
  { name: 'Pilgrim Steps',    biome: 'steps',  weather: 'clear',  hue: '#9fd08a', foeTier: 0 },
  { name: 'Pine Hollow',      biome: 'pine',   weather: 'mist',   hue: '#6fbf73', foeTier: 0 },
  { name: 'Goat Ledges',      biome: 'ledge',  weather: 'wind',   hue: '#d8c27a', foeTier: 1 },
  { name: 'The Meltwater',    biome: 'river',  weather: 'rain',   hue: '#6ab6d8', foeTier: 1 },
  { name: 'Bell Foundry Ruin',biome: 'ruin',   weather: 'ash',    hue: '#e0a35e', foeTier: 2 },
  { name: 'Scree Cathedral',  biome: 'scree',  weather: 'wind',   hue: '#c9b8e8', foeTier: 2 },
  { name: 'Icefall Teeth',    biome: 'ice',    weather: 'snow',   hue: '#bfe8ff', foeTier: 3 },
  { name: 'Storm Saddle',     biome: 'storm',  weather: 'storm',  hue: '#8fa3ff', foeTier: 3 },
  { name: 'Summit Shrine',    biome: 'summit', weather: 'clear',  hue: '#ffd76a', foeTier: 4 },
];

export const WEATHERS = {
  clear: { label: 'Clear',  rule: 'sight 9 · echo fades fast' },
  mist:  { label: 'Mist',   rule: 'sight 5 · foes lose you sooner' },
  wind:  { label: 'Wind',   rule: 'shots drift · echo carries +1' },
  rain:  { label: 'Rain',   rule: 'scree slides · fire gear weak' },
  ash:   { label: 'Ashfall',rule: 'breath drains · bells ring true' },
  snow:  { label: 'Snow',   rule: 'ice spreads · tracks stay' },
  storm: { label: 'Storm',  rule: 'lightning marks a cell each 4 turns' },
};

// Exactly one quest per seed. kind decides the summit objective; the variant
// names it. The clue (region 2) is always mechanically TRUE — see world.js.
export const QUESTS = [
  { kind: 'relic', name: 'Recover the Ninth Bell',      target: 'the Ninth Bell',      verb: 'lift' },
  { kind: 'relic', name: 'Recover the Pilgrim Chalice', target: 'the Pilgrim Chalice', verb: 'lift' },
  { kind: 'relic', name: 'Recover the Storm Compass',   target: 'the Storm Compass',   verb: 'lift' },
  { kind: 'curse', name: 'Break the Tolling Curse',     target: 'the Tolling Stone',   verb: 'shatter' },
  { kind: 'curse', name: 'Break the Widow\'s Curse',    target: 'the Widow Stone',     verb: 'shatter' },
  { kind: 'curse', name: 'Break the Echo Curse',        target: 'the Echo Stone',      verb: 'shatter' },
  { kind: 'beast', name: 'Drive out the Summit Beast',  target: 'the Summit Beast',    verb: 'drive out' },
  { kind: 'beast', name: 'Drive out the Bell-Eater',    target: 'the Bell-Eater',      verb: 'drive out' },
  { kind: 'beast', name: 'Drive out the Pale Ram',      target: 'the Pale Ram',        verb: 'drive out' },
];

// Gear is verbs, not stats: each piece grants an active verb (key shown in the
// pack), a passive gate it opens, and wears out. Sacrificing gear is permanent
// and changes the pass behind you.
export const GEAR = [
  { id:'piton',   glyph:'!', name:'Piton Set',      verb:'PIN',    gate:'ledge',  wear:3, desc:'Pin a foe or a span. Costs 1 piton.' },
  { id:'rope',    glyph:'~', name:'Hemp Rope',      verb:'LASH',   gate:'chasm',  wear:3, desc:'Lash a chasm or tie a foe for 2 turns.' },
  { id:'crampon', glyph:'^', name:'Crampons',       verb:'BITE',   gate:'ice',    wear:4, desc:'Walk ice without sliding; kick for 2.' },
  { id:'lantern', glyph:'*', name:'Storm Lantern',  verb:'FLARE',  gate:'dark',   wear:3, desc:'Blind every foe in sight for 1 turn.' },
  { id:'bell',    glyph:'o', name:'Hand Bell',      verb:'TOLL',   gate:'curse',  wear:3, desc:'Ring: curse-mist parts, foes hesitate.' },
  { id:'axe',     glyph:'/', name:'Ice Axe',        verb:'HEW',    gate:'icewall',wear:4, desc:'Hew ice, wood or a foe for 3.' },
  { id:'cloak',   glyph:'%', name:'Ash Cloak',      verb:'VANISH', gate:'ash',    wear:3, desc:'Vanish: foes lose your trail.' },
  { id:'boots',   glyph:'=', name:'Scree Boots',    verb:'BRACE',  gate:'scree',  wear:4, desc:'No slide on scree; brace vs shove.' },
  { id:'hook',    glyph:'?', name:'Grapple Hook',   verb:'HOOK',   gate:'ledge',  wear:3, desc:'Pull loot or a foe one cell.' },
  { id:'flask',   glyph:'+', name:'Melt Flask',     verb:'SIP',    gate:'cold',   wear:2, desc:'Heal 4 HP, restore all breath.' },
  { id:'salt',    glyph:':', name:'Salt Pouch',     verb:'SALT',   gate:'curse',  wear:3, desc:'Salt a cell: cursed foes will not enter.' },
  { id:'mirror',  glyph:'O', name:'Signal Mirror',  verb:'DAZZLE', gate:'dark',   wear:3, desc:'Reflect a shot back at its shooter.' },
  { id:'kite',    glyph:'<', name:'Wind Kite',      verb:'GLIDE',  gate:'chasm',  wear:2, desc:'Glide 3 cells over any hazard.' },
  { id:'drum',    glyph:'D', name:'Skin Drum',     verb:'BOOM',   gate:'beast',  wear:2, desc:'Boom: beasts flee 3 cells. Loud echo.' },
  { id:'lens',    glyph:'@', name:'Clue Lens',      verb:'READ',   gate:'clue',   wear:9, desc:'Read true intents + hidden loot.' },
  { id:'ember',   glyph:'&', name:'Ember Box',      verb:'BURN',   gate:'wood',   wear:2, desc:'Burn a bridge or thicket. Permanent.' },
  { id:'shield',  glyph:'[', name:'Door Shield',    verb:'BLOCK',  gate:'shot',   wear:4, desc:'Block the telegraphed hit entirely.' },
  { id:'song',    glyph:'$', name:'Pilgrim Song',   verb:'SING',   gate:'beast',  wear:3, desc:'Calm one beast; it guards you 5 turns.' },
];

// 18 foes. intent = what it telegraphs the turn before it lands, so every
// ordinary encounter is a priced choice, never a surprise tax.
export const FOES = [
  { glyph:'r', name:'Rock Rat',      hp:3,  dmg:1, intent:'nip',    tier:0, note:'fast, fragile' },
  { glyph:'g', name:'Goat',          hp:4,  dmg:2, intent:'butt',   tier:0, note:'shoves you 1 cell' },
  { glyph:'c', name:'Cairn Crow',    hp:3,  dmg:2, intent:'shot',   tier:0, note:'pecks from range 4' },
  { glyph:'w', name:'Pine Wolf',     hp:5,  dmg:2, intent:'lunge',  tier:1, note:'lunges 2 cells' },
  { glyph:'s', name:'Scree Snake',   hp:4,  dmg:2, intent:'spit',   tier:1, note:'spits over cover' },
  { glyph:'m', name:'Melt Leech',    hp:5,  dmg:1, intent:'drain',  tier:1, note:'drains breath' },
  { glyph:'k', name:'Kobold Tollman',hp:6,  dmg:2, intent:'shot',   tier:1, note:'demands gear or blood' },
  { glyph:'h', name:'Hookjaw',       hp:7,  dmg:3, intent:'lunge',  tier:2, note:'drags you toward hazards' },
  { glyph:'f', name:'Foundry Imp',   hp:5,  dmg:3, intent:'flare',  tier:2, note:'sets a cell alight' },
  { glyph:'a', name:'Ash Wraith',    hp:6,  dmg:2, intent:'curse',  tier:2, note:'adds echo debt' },
  { glyph:'b', name:'Bridge Troll',  hp:10, dmg:3, intent:'slam',   tier:2, note:'breaks the span it stands on' },
  { glyph:'y', name:'Yeti Cub',      hp:8,  dmg:3, intent:'slam',   tier:3, note:'throws you 2 cells' },
  { glyph:'e', name:'Ice Revenant',  hp:8,  dmg:3, intent:'shot',   tier:3, note:'ice shards, range 5' },
  { glyph:'v', name:'Storm Vulture', hp:6,  dmg:3, intent:'dive',   tier:3, note:'dives in a line' },
  { glyph:'x', name:'Curse Husk',    hp:9,  dmg:3, intent:'curse',  tier:3, note:'only bells/salt hold it' },
  { glyph:'R', name:'Pale Ram',      hp:12, dmg:4, intent:'charge', tier:4, note:'charges in a straight line' },
  { glyph:'B', name:'Bell-Eater',    hp:14, dmg:4, intent:'slam',   tier:4, note:'eats gear it touches' },
  { glyph:'M', name:'Summit Beast',  hp:16, dmg:4, intent:'charge', tier:4, note:'the mountain itself, angry' },
];

export const HAZARDS = {
  '~': { name:'meltwater', rule:'2 breath/turn, pushes downstream' },
  '*': { name:'ice',       rule:'slide until blocked (crampons stop)' },
  ':': { name:'scree',     rule:'may slide downhill (boots stop)' },
  '%': { name:'curse-mist',rule:'+1 echo debt/turn (bell parts it)' },
  '=': { name:'span',      rule:'breakable — what breaks stays broken' },
  '^': { name:'teeth rock',rule:'1 dmg to cross (axe/boots safe)' },
  '&': { name:'ember bed', rule:'2 dmg/turn, lights the dark' },
};

export const CREDITS = 'Art: original ASCII drawn by this game\'s code — no external asset pack. Sound: WebAudio tones, original.';
