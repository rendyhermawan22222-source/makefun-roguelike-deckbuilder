// KILNBOUND — all content tables: 48 cards, 16 enemy kinds + 4 elites + 3 bosses,
// 18 relics, 6 glazes (potions), 8 events, 3 kiln-tenders. Original names and numbers.
// Card effect keys are resolved by world.js: dmg/hits/all, block, draw, energy,
// heat (stoke + / vent -), ash (poison), cracked (vulnerable), damp (weak),
// might (strength), heal, gold, thorns, plated, exhaustSelf, loseHp, discardDraw.

export const HEAT_TIERS = [
  { at: 0, name: 'Cold', bonus: 0 },
  { at: 3, name: 'Warm', bonus: 2 },
  { at: 6, name: 'Hot', bonus: 4 },
  { at: 9, name: 'WHITE-HOT', bonus: 7 },
];
export const HEAT_MAX = 12;
export function heatTier(heat) {
  let t = HEAT_TIERS[0];
  for (const tier of HEAT_TIERS) if (heat >= tier.at) t = tier;
  return t;
}

// [id, name, cost, type, rarity, glyph, hue, text, fx, upgradedFx, upgradedText]
const C = (id, name, cost, type, rarity, glyph, hue, text, fx, upFx, upText) =>
  ({ id, name, cost, type, rarity, glyph, hue, text, fx, upFx: upFx || fx, upText: upText || text });

export const CARDS = [
  // --- starters ---
  C('strike', 'Kiln Strike', 1, 'attack', 'starter', '⚒', 18, 'Deal 6 damage. Stoke +1 heat.', { dmg: 6, heat: 1 }, { dmg: 9, heat: 1 }, 'Deal 9 damage. Stoke +1 heat.'),
  C('guard', 'Clay Guard', 1, 'skill', 'starter', '▣', 32, 'Gain 5 Block.', { block: 5 }, { block: 8 }, 'Gain 8 Block.'),
  C('stoke', 'Stoke the Coals', 0, 'skill', 'starter', '♨', 8, 'Stoke +3 heat. Draw 1.', { heat: 3, draw: 1 }, { heat: 4, draw: 1 }, 'Stoke +4 heat. Draw 1.'),
  C('vent', 'Open the Vent', 0, 'skill', 'starter', '≋', 200, 'Vent −4 heat. Gain 4 Block.', { heat: -4, block: 4 }, { heat: -6, block: 6 }, 'Vent −6 heat. Gain 6 Block.'),
  C('ashdart', 'Ash Dart', 1, 'attack', 'starter', '➶', 280, 'Deal 4 damage. Apply 3 Ash.', { dmg: 4, ash: 3, heat: 1 }, { dmg: 6, ash: 4, heat: 1 }, 'Deal 6 damage. Apply 4 Ash.'),
  C('slip', 'Wet Slip', 1, 'skill', 'starter', '◍', 160, 'Gain 6 Block. Apply 1 Damp to ALL enemies.', { block: 6, dampAll: 1 }, { block: 10, dampAll: 1 }, 'Gain 10 Block. Apply 1 Damp to ALL enemies.'),
  // --- common attacks ---
  C('poker', 'Red-Hot Poker', 1, 'attack', 'common', '†', 12, 'Deal 8 damage. Stoke +1 heat.', { dmg: 8, heat: 1 }, { dmg: 11, heat: 1 }, 'Deal 11 damage. Stoke +1 heat.'),
  C('shard', 'Shard Flurry', 1, 'attack', 'common', '✦', 45, 'Deal 3 damage 3 times.', { dmg: 3, hits: 3, heat: 1 }, { dmg: 4, hits: 3, heat: 1 }, 'Deal 4 damage 3 times.'),
  C('hammer', 'Sledgehammer', 2, 'attack', 'common', '⚒', 24, 'Deal 14 damage. Apply 1 Cracked.', { dmg: 14, cracked: 1, heat: 1 }, { dmg: 18, cracked: 2, heat: 1 }, 'Deal 18 damage. Apply 2 Cracked.'),
  C('sweep', 'Ash Sweep', 1, 'attack', 'common', '☰', 350, 'Deal 6 damage to ALL enemies.', { dmg: 6, all: true, heat: 1 }, { dmg: 9, all: true, heat: 1 }, 'Deal 9 damage to ALL enemies.'),
  C('tongs', 'Iron Tongs', 1, 'attack', 'common', '⋈', 210, 'Deal 7 damage. Draw 1 if the kiln is Hot or hotter.', { dmg: 7, heat: 1, drawIfHot: 1 }, { dmg: 10, heat: 1, drawIfHot: 1 }, 'Deal 10 damage. Draw 1 if the kiln is Hot or hotter.'),
  C('brick', 'Thrown Brick', 0, 'attack', 'common', '▦', 16, 'Deal 5 damage. Exhaust.', { dmg: 5, exhaustSelf: true }, { dmg: 8, exhaustSelf: true }, 'Deal 8 damage. Exhaust.'),
  C('glazeclaw', 'Glaze Claws', 1, 'attack', 'common', '爪', 300, 'Deal 5 damage. Apply 2 Ash.', { dmg: 5, ash: 2, heat: 1 }, { dmg: 7, ash: 3, heat: 1 }, 'Deal 7 damage. Apply 3 Ash.'),
  C('bellows', 'Bellows Blast', 1, 'attack', 'common', '≋', 190, 'Deal 4 damage to ALL. Vent −2 heat.', { dmg: 4, all: true, heat: -2 }, { dmg: 6, all: true, heat: -3 }, 'Deal 6 damage to ALL. Vent −3 heat.'),
  // --- common skills ---
  C('apron', 'Leather Apron', 1, 'skill', 'common', '▽', 36, 'Gain 8 Block.', { block: 8 }, { block: 11 }, 'Gain 11 Block.'),
  C('bucket', 'Water Bucket', 1, 'skill', 'common', '◒', 205, 'Vent −5 heat. Gain 6 Block. Draw 1.', { heat: -5, block: 6, draw: 1 }, { heat: -7, block: 8, draw: 1 }, 'Vent −7 heat. Gain 8 Block. Draw 1.'),
  C('survey', 'Survey the Shelves', 1, 'skill', 'common', '☷', 120, 'Draw 2 cards.', { draw: 2 }, { draw: 3 }, 'Draw 3 cards.'),
  C('kindling', 'Kindling', 0, 'skill', 'common', '♧', 90, 'Gain 1 Energy. Stoke +2 heat. Exhaust.', { energy: 1, heat: 2, exhaustSelf: true }, { energy: 1, heat: 1, exhaustSelf: true }, 'Gain 1 Energy. Stoke +1 heat. Exhaust.'),
  C('crackpot', 'Crack the Pot', 1, 'skill', 'common', '✧', 270, 'Apply 2 Cracked. Draw 1.', { cracked: 2, draw: 1 }, { cracked: 3, draw: 1 }, 'Apply 3 Cracked. Draw 1.'),
  C('dampcloth', 'Damp Cloth', 1, 'skill', 'common', '≈', 175, 'Apply 2 Damp. Gain 5 Block.', { damp: 2, block: 5 }, { damp: 3, block: 7 }, 'Apply 3 Damp. Gain 7 Block.'),
  C('secondwind', 'Second Wind', 1, 'skill', 'common', '↻', 140, 'Discard your hand. Draw that many +1.', { discardDraw: 1 }, { discardDraw: 2 }, 'Discard your hand. Draw that many +2.'),
  C('shelve', 'Shelve It', 0, 'skill', 'common', '▤', 55, 'Gain 4 Block. Stoke +1 heat.', { block: 4, heat: 1 }, { block: 6, heat: 1 }, 'Gain 6 Block. Stoke +1 heat.'),
  // --- uncommon attacks ---
  C('firestorm', 'Firestorm Shelf', 2, 'attack', 'uncommon', '♨', 6, 'Deal 10 damage to ALL. Stoke +2 heat.', { dmg: 10, all: true, heat: 2 }, { dmg: 14, all: true, heat: 2 }, 'Deal 14 damage to ALL. Stoke +2 heat.'),
  C('whiteheat', 'White-Heat Brand', 2, 'attack', 'uncommon', '✺', 40, 'Deal 12 damage. +2 damage per heat tier.', { dmg: 12, dmgPerTier: 2, heat: 1 }, { dmg: 15, dmgPerTier: 3, heat: 1 }, 'Deal 15 damage. +3 damage per heat tier.'),
  C('kilnfall', 'Kilnfall', 3, 'attack', 'uncommon', '▼', 20, 'Deal 24 damage. Vent −3 heat.', { dmg: 24, heat: -3 }, { dmg: 32, heat: -3 }, 'Deal 32 damage. Vent −3 heat.'),
  C('needle', 'Glaze Needle', 1, 'attack', 'uncommon', '➹', 315, 'Deal 6 damage. Apply 4 Ash.', { dmg: 6, ash: 4, heat: 1 }, { dmg: 8, ash: 6, heat: 1 }, 'Deal 8 damage. Apply 6 Ash.'),
  C('ricochet', 'Ricochet Shard', 1, 'attack', 'uncommon', '↯', 48, 'Deal 4 damage to a random enemy 4 times.', { dmg: 4, hits: 4, randomHits: true, heat: 1 }, { dmg: 5, hits: 4, randomHits: true, heat: 1 }, 'Deal 5 damage to a random enemy 4 times.'),
  C('backdraft', 'Backdraft', 2, 'attack', 'uncommon', '≋', 195, 'Deal damage equal to 3× your heat to ALL. Vent all heat.', { dmgPerHeat: 3, all: true, ventAll: true }, { dmgPerHeat: 4, all: true, ventAll: true }, 'Deal damage equal to 4× your heat to ALL. Vent all heat.'),
  C('twinfiring', 'Twin Firing', 1, 'attack', 'uncommon', '⚔', 14, 'Deal 5 damage twice.', { dmg: 5, hits: 2, heat: 1 }, { dmg: 7, hits: 2, heat: 1 }, 'Deal 7 damage twice.'),
  C('slagbite', 'Slag Bite', 1, 'attack', 'uncommon', '⌒', 100, 'Deal 9 damage. Heal 3 HP.', { dmg: 9, heal: 3, heat: 1 }, { dmg: 12, heal: 4, heat: 1 }, 'Deal 12 damage. Heal 4 HP.'),
  // --- uncommon skills / powers ---
  C('stoked', 'Well Stoked', 1, 'power', 'uncommon', '♨', 10, 'Power: gain 1 Might. Stoke +2 heat.', { might: 1, heat: 2 }, { might: 2, heat: 2 }, 'Power: gain 2 Might. Stoke +2 heat.'),
  C('plating', 'Fired Plating', 1, 'power', 'uncommon', '⬢', 30, 'Power: gain 3 Plated (Block each turn).', { plated: 3 }, { plated: 4 }, 'Power: gain 4 Plated (Block each turn).'),
  C('thornmold', 'Thorn Mold', 1, 'power', 'uncommon', '✿', 130, 'Power: gain 4 Thorns.', { thorns: 4 }, { thorns: 6 }, 'Power: gain 6 Thorns.'),
  C('deepbreath', 'Deep Breath', 0, 'skill', 'uncommon', '○', 185, 'Gain 2 Energy. Vent −3 heat. Exhaust.', { energy: 2, heat: -3, exhaustSelf: true }, { energy: 2, heat: -5, exhaustSelf: true }, 'Gain 2 Energy. Vent −5 heat. Exhaust.'),
  C('transmute', 'Transmute Slag', 1, 'skill', 'uncommon', '⚗', 260, 'Gain 15 gold. Draw 1. Exhaust.', { gold: 15, draw: 1, exhaustSelf: true }, { gold: 25, draw: 1, exhaustSelf: true }, 'Gain 25 gold. Draw 1. Exhaust.'),
  C('patch', 'Patch the Cracks', 1, 'skill', 'uncommon', '✚', 150, 'Heal 6 HP. Gain 6 Block. Exhaust.', { heal: 6, block: 6, exhaustSelf: true }, { heal: 9, block: 8, exhaustSelf: true }, 'Heal 9 HP. Gain 8 Block. Exhaust.'),
  C('ashcloud', 'Ash Cloud', 1, 'skill', 'uncommon', '☁', 285, 'Apply 3 Ash to ALL enemies.', { ashAll: 3 }, { ashAll: 5 }, 'Apply 5 Ash to ALL enemies.'),
  C('overglaze', 'Overglaze', 2, 'skill', 'uncommon', '◍', 320, 'Gain Block equal to 2× your heat. Draw 1.', { blockPerHeat: 2, draw: 1 }, { blockPerHeat: 3, draw: 1 }, 'Gain Block equal to 3× your heat. Draw 1.'),
  C('ritual', 'Firing Ritual', 2, 'power', 'uncommon', '☼', 42, 'Power: at turn start, Stoke +2 heat and draw 1 extra card.', { ritual: 1 }, { ritual: 1, draw: 1 }, 'Power: at turn start, Stoke +2 heat and draw 1 extra card. Draw 1 now.'),
  // --- rare ---
  C('motherkiln', 'Mother Kiln’s Kiss', 3, 'attack', 'rare', '✺', 4, 'Deal 18 damage to ALL. Apply 2 Cracked to ALL. Stoke +3 heat.', { dmg: 18, all: true, crackedAll: 2, heat: 3 }, { dmg: 24, all: true, crackedAll: 2, heat: 3 }, 'Deal 24 damage to ALL. Apply 2 Cracked to ALL. Stoke +3 heat.'),
  C('phoenix', 'Phoenix Glaze', 2, 'skill', 'rare', '♛', 28, 'Heal 12 HP. Vent −6 heat. Exhaust.', { heal: 12, heat: -6, exhaustSelf: true }, { heal: 18, heat: -8, exhaustSelf: true }, 'Heal 18 HP. Vent −8 heat. Exhaust.'),
  C('eternalfire', 'Eternal Fire', 2, 'power', 'rare', '∞', 8, 'Power: your heat never falls below 6. Gain 1 Might.', { eternal: 1, might: 1 }, { eternal: 1, might: 2 }, 'Power: your heat never falls below 6. Gain 2 Might.'),
  C('masterwork', 'Masterwork', 2, 'attack', 'rare', '♜', 52, 'Deal 10 damage 3 times.', { dmg: 10, hits: 3, heat: 2 }, { dmg: 13, hits: 3, heat: 2 }, 'Deal 13 damage 3 times.'),
  C('grandvent', 'Grand Venting', 1, 'skill', 'rare', '≋', 200, 'Vent all heat. Gain 2 Energy and draw 3. Exhaust.', { ventAll: true, energy: 2, draw: 3, exhaustSelf: true }, { ventAll: true, energy: 2, draw: 4, exhaustSelf: true }, 'Vent all heat. Gain 2 Energy and draw 4. Exhaust.'),
  C('crownash', 'Crown of Ash', 2, 'power', 'rare', '♚', 275, 'Power: Ash on enemies ticks twice as hard. Apply 4 Ash to ALL.', { crownAsh: 1, ashAll: 4 }, { crownAsh: 1, ashAll: 6 }, 'Power: Ash ticks twice as hard. Apply 6 Ash to ALL.'),
  C('sacrifice', 'Offer to the Kiln', 0, 'skill', 'rare', '✝', 0, 'Lose 4 HP. Gain 2 Energy. Draw 2.', { loseHp: 4, energy: 2, draw: 2 }, { loseHp: 3, energy: 2, draw: 3 }, 'Lose 3 HP. Gain 2 Energy. Draw 3.'),
  C('perfectfire', 'The Perfect Firing', 3, 'attack', 'rare', '☼', 38, 'Deal 30 damage. If this kills, gain 40 gold.', { dmg: 30, goldOnKill: 40, heat: 2 }, { dmg: 40, goldOnKill: 60, heat: 2 }, 'Deal 40 damage. If this kills, gain 60 gold.'),
  C('doublefired', 'Double-Fired', 1, 'skill', 'uncommon', '⚒', 62, 'Gain 6 Block. Your next attack this turn deals +6 damage.', { block: 6, nextAtk: 6 }, { block: 9, nextAtk: 9 }, 'Gain 9 Block. Your next attack this turn deals +9 damage.'),
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export const CHARACTERS = [
  { id: 'mara', name: 'Mara the Stoker', glyph: '♨', hue: 14, hp: 82, gold: 99,
    blurb: 'Feeds the fire first, asks questions later. Attacks stoke the kiln; heat makes every blow heavier.',
    deck: ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'guard', 'stoke', 'vent'],
    relic: 'emberheart' },
  { id: 'tobin', name: 'Tobin the Glazer', glyph: '◍', hue: 290, hp: 74, gold: 110,
    blurb: 'Paints enemies with ash-glaze and watches it eat through fired clay, one tick at a time.',
    deck: ['strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'ashdart', 'ashdart', 'stoke', 'vent'],
    relic: 'ashvial' },
  { id: 'sef', name: 'Sef the Shaper', glyph: '▣', hue: 160, hp: 80, gold: 85,
    blurb: 'Shapes wet clay into walls no fired thing can break. Block that stays, thorns that answer.',
    deck: ['strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'guard', 'slip', 'slip', 'vent'],
    relic: 'wetclay' },
];

// Enemy moves: {k:'atk',n,hits} {k:'block',n} {k:'buff',n} might {k:'damp'|'cracked'|'ash',n} on player
// {k:'heal',n} {k:'atkblock',n,b} {k:'heat',n} stokes YOUR kiln (dangerous gift)
export const ENEMIES = [
  { id: 'pup', name: 'Cracked Pup', glyph: '🐾', hue: 30, hp: [24, 30], act: 1, moves: [{ k: 'atk', n: 6 }, { k: 'atk', n: 4, hits: 2 }, { k: 'block', n: 6 }] },
  { id: 'imp', name: 'Soot Imp', glyph: '♟', hue: 265, hp: [26, 33], act: 1, moves: [{ k: 'atk', n: 7 }, { k: 'damp', n: 1 }, { k: 'atk', n: 5, hits: 2 }] },
  { id: 'rat', name: 'Kiln Rat', glyph: '♞', hue: 45, hp: [22, 28], act: 1, moves: [{ k: 'atk', n: 5 }, { k: 'atk', n: 5 }, { k: 'buff', n: 1 }] },
  { id: 'bat', name: 'Chimney Bat', glyph: '🦇', hue: 230, hp: [24, 31], act: 1, moves: [{ k: 'atk', n: 4, hits: 2 }, { k: 'cracked', n: 1 }, { k: 'atk', n: 8 }] },
  { id: 'hound', name: 'Glaze Hound', glyph: '♜', hue: 320, hp: [34, 42], act: 1, moves: [{ k: 'atk', n: 9 }, { k: 'ash', n: 2 }, { k: 'atk', n: 6, hits: 2 }] },
  { id: 'brickback', name: 'Brickback', glyph: '▦', hue: 18, hp: [42, 52], act: 1, moves: [{ k: 'block', n: 10 }, { k: 'atk', n: 10 }, { k: 'atkblock', n: 7, b: 7 }] },
  { id: 'wraith', name: 'Ash Wraith', glyph: '☁', hue: 285, hp: [36, 45], act: 2, moves: [{ k: 'ash', n: 3 }, { k: 'atk', n: 9 }, { k: 'damp', n: 2 }] },
  { id: 'dancer', name: 'Firedancer', glyph: '♀', hue: 350, hp: [40, 49], act: 2, moves: [{ k: 'atk', n: 5, hits: 3 }, { k: 'heat', n: 3 }, { k: 'atk', n: 12 }] },
  { id: 'duelist', name: 'Porcelain Duelist', glyph: '⚔', hue: 200, hp: [46, 56], act: 2, moves: [{ k: 'atk', n: 11 }, { k: 'block', n: 12 }, { k: 'atk', n: 7, hits: 2 }] },
  { id: 'serpent', name: 'Slag Serpent', glyph: '⌒', hue: 110, hp: [48, 58], act: 2, moves: [{ k: 'ash', n: 4 }, { k: 'atk', n: 10 }, { k: 'heal', n: 8 }] },
  { id: 'mirror', name: 'Mirror Glaze', glyph: '◍', hue: 190, hp: [44, 54], act: 2, moves: [{ k: 'block', n: 14 }, { k: 'atk', n: 13 }, { k: 'cracked', n: 2 }] },
  { id: 'golem', name: 'Coal Golem', glyph: '⬢', hue: 25, hp: [62, 76], act: 2, moves: [{ k: 'atk', n: 14 }, { k: 'buff', n: 2 }, { k: 'atkblock', n: 10, b: 10 }] },
  { id: 'warden', name: 'Vent Warden', glyph: '≋', hue: 175, hp: [58, 70], act: 3, moves: [{ k: 'heat', n: 4 }, { k: 'atk', n: 15 }, { k: 'damp', n: 2 }] },
  { id: 'knight', name: 'Furnace Knight', glyph: '♞', hue: 8, hp: [72, 88], act: 3, moves: [{ k: 'atk', n: 16 }, { k: 'block', n: 16 }, { k: 'atk', n: 8, hits: 2 }] },
  { id: 'widow', name: 'Bonechina Widow', glyph: '♚', hue: 300, hp: [64, 78], act: 3, moves: [{ k: 'ash', n: 5 }, { k: 'atk', n: 12 }, { k: 'heal', n: 12 }] },
  { id: 'oracle', name: 'Ember Oracle', glyph: '☼', hue: 42, hp: [66, 80], act: 3, moves: [{ k: 'buff', n: 2 }, { k: 'atk', n: 7, hits: 3 }, { k: 'cracked', n: 2 }] },
];
export const ELITES = [
  { id: 'e-kilnmaster', name: 'ELITE · Kilnmaster Bram', glyph: '⚒', hue: 16, hp: [92, 104], act: 1, moves: [{ k: 'atk', n: 13 }, { k: 'buff', n: 2 }, { k: 'atk', n: 7, hits: 2 }] },
  { id: 'e-glazewitch', name: 'ELITE · Glaze Witch', glyph: '♛', hue: 315, hp: [104, 118], act: 2, moves: [{ k: 'ash', n: 5 }, { k: 'atk', n: 15 }, { k: 'block', n: 18 }] },
  { id: 'e-ironbell', name: 'ELITE · The Iron Bell', glyph: '♜', hue: 220, hp: [128, 144], act: 3, moves: [{ k: 'atkblock', n: 14, b: 14 }, { k: 'atk', n: 19 }, { k: 'heat', n: 4 }] },
  { id: 'e-twin', name: 'ELITE · Twin Firers', glyph: '⚔', hue: 55, hp: [86, 98], act: 2, moves: [{ k: 'atk', n: 6, hits: 3 }, { k: 'buff', n: 1 }, { k: 'atk', n: 14 }] },
];
export const BOSSES = [
  { id: 'boss-mother', name: 'BOSS · Mother of Kilns', glyph: '♛', hue: 6, hp: [128, 128], act: 1, moves: [{ k: 'atk', n: 15 }, { k: 'heat', n: 3 }, { k: 'atk', n: 8, hits: 2 }, { k: 'block', n: 20 }] },
  { id: 'boss-saint', name: 'BOSS · The White-Hot Saint', glyph: '☼', hue: 40, hp: [168, 168], act: 2, moves: [{ k: 'atk', n: 18 }, { k: 'cracked', n: 2 }, { k: 'atk', n: 9, hits: 3 }, { k: 'heal', n: 16 }] },
  { id: 'boss-grandfather', name: 'FINAL BOSS · Grandfather Furnace', glyph: '♚', hue: 0, hp: [222, 222], act: 3, moves: [{ k: 'atk', n: 21 }, { k: 'heat', n: 5 }, { k: 'atk', n: 11, hits: 2 }, { k: 'buff', n: 2 }, { k: 'block', n: 24 }] },
];
export const ENEMY_BY_ID = Object.fromEntries([...ENEMIES, ...ELITES, ...BOSSES].map((e) => [e.id, e]));

export const RELICS = [
  { id: 'emberheart', name: 'Emberheart', glyph: '♥', text: 'Start each combat at 3 heat (Warm).' },
  { id: 'ashvial', name: 'Ashen Vial', glyph: '⚗', text: 'Start each combat: apply 4 Ash to ALL enemies.' },
  { id: 'wetclay', name: 'Wet Clay', glyph: '▣', text: 'Retain up to 4 Block between turns.' },
  { id: 'bellowslung', name: 'Bellows Lung', glyph: '≋', text: 'Start each combat with +1 Energy.' },
  { id: 'ironapron', name: 'Iron Apron', glyph: '⬢', text: 'Start each combat with 10 Block.' },
  { id: 'coalsack', name: 'Coal Sack', glyph: '♨', text: 'Heat bonus is +1 more at every tier.' },
  { id: 'glazepurse', name: 'Glaze Purse', glyph: '◍', text: 'Gain 25% more gold from combat.' },
  { id: 'crackedbell', name: 'Cracked Bell', glyph: '♪', text: 'Draw 1 extra card on turn 1.' },
  { id: 'thornkiln', name: 'Thorn Kiln', glyph: '✿', text: 'Gain 3 Thorns every combat.' },
  { id: 'secondskin', name: 'Second Skin of Clay', glyph: '✚', text: 'Heal 4 HP after every combat.' },
  { id: 'ventkey', name: 'Vent Key', glyph: '⚿', text: 'White-hot burn is halved (rounded down).' },
  { id: 'mightstone', name: 'Mightstone', glyph: '◆', text: 'Start each combat with 1 Might.' },
  { id: 'ashcrownlet', name: 'Ash Crownlet', glyph: '♚', text: 'Ash ticks for +1 extra damage.' },
  { id: 'bigshelf', name: 'The Big Shelf', glyph: '▤', text: 'Card rewards offer 4 choices instead of 3.' },
  { id: 'merchantscale', name: 'Merchant’s Scale', glyph: '⚖', text: 'Shop prices are 20% lower.' },
  { id: 'phoenixegg', name: 'Phoenix Egg', glyph: '◒', text: 'Once per run, survive death at 20 HP and vent all heat.' },
  { id: 'stokerscharm', name: 'Stoker’s Charm', glyph: '✦', text: 'Every 3rd attack each combat costs 0 Energy.' },
  { id: 'grandledger', name: 'Grand Ledger', glyph: '☷', text: '+8 max HP. Score from relics is doubled.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export const GLAZES = [
  { id: 'fireglaze', name: 'Fire Glaze', glyph: '♨', text: 'Deal 18 damage to an enemy.', fx: { dmg: 18 } },
  { id: 'frostglaze', name: 'Frost Glaze', glyph: '❄', text: 'Vent all heat. Gain 12 Block.', fx: { ventAll: true, block: 12 } },
  { id: 'swiftglaze', name: 'Swift Glaze', glyph: '↯', text: 'Gain 2 Energy. Draw 2.', fx: { energy: 2, draw: 2 } },
  { id: 'ashglaze', name: 'Ash Glaze', glyph: '☁', text: 'Apply 8 Ash to an enemy.', fx: { ash: 8 } },
  { id: 'lifeglaze', name: 'Life Glaze', glyph: '✚', text: 'Heal 14 HP.', fx: { heal: 14 } },
  { id: 'mightglaze', name: 'Might Glaze', glyph: '◆', text: 'Gain 2 Might this combat.', fx: { might: 2 } },
];
export const GLAZE_BY_ID = Object.fromEntries(GLAZES.map((g) => [g.id, g]));

export const EVENTS = [
  { id: 'oldkiln', name: 'The Old Kiln', glyph: '♨', text: 'A kiln older than the city still breathes. Something fired and forgotten waits inside.',
    choices: [
      { label: 'Reach in (lose 8 HP, gain a relic)', fx: { loseHp: 8, relic: true } },
      { label: 'Stoke it (gain a rare card, +heat next combat)', fx: { rareCard: true } },
      { label: 'Walk away', fx: {} },
    ] },
  { id: 'glazepool', name: 'Pool of Living Glaze', glyph: '◍', text: 'The glaze ripples toward your reflection and offers to repaint it.',
    choices: [
      { label: 'Bathe (heal 18 HP)', fx: { heal: 18 } },
      { label: 'Bottle it (gain a random glaze + 30 gold)', fx: { glaze: true, gold: 30 } },
      { label: 'Throw a card in (remove a random card, gain 50 gold)', fx: { removeRandom: true, gold: 50 } },
    ] },
  { id: 'shelfshrine', name: 'Shrine of Shelves', glyph: '▤', text: 'Ten thousand fired pots watch you. One shelf is empty, exactly your size.',
    choices: [
      { label: 'Offer 40 gold (upgrade 2 random cards)', fx: { goldCost: 40, upgradeRandom: 2 } },
      { label: 'Rest among the pots (heal 12 HP)', fx: { heal: 12 } },
      { label: 'Smash a pot (gain 60 gold, lose 6 HP)', fx: { gold: 60, loseHp: 6 } },
    ] },
  { id: 'coalmerchant', name: 'The Coal Merchant’s Ghost', glyph: '♟', text: '“Fine coals,” says nobody, from inside the sack. “Fine prices.”',
    choices: [
      { label: 'Buy coals for 50 gold (gain a relic)', fx: { goldCost: 50, relic: true } },
      { label: 'Buy a snack for 20 gold (heal 10 HP)', fx: { goldCost: 20, heal: 10 } },
      { label: 'Decline politely', fx: {} },
    ] },
  { id: 'crackedstatue', name: 'The Cracked Statue', glyph: '♜', text: 'A tender carved in porcelain, cracked down the middle, still holding her poker.',
    choices: [
      { label: 'Take the poker (gain White-Heat Brand+)', fx: { card: 'whiteheat', upgraded: true } },
      { label: 'Mend her (lose 5 HP, +6 max HP)', fx: { loseHp: 5, maxHp: 6 } },
      { label: 'Leave her to the heat', fx: {} },
    ] },
  { id: 'ventshaft', name: 'The Singing Vent Shaft', glyph: '♪', text: 'Wind through the vents plays a chord that rearranges your thoughts — and your deck.',
    choices: [
      { label: 'Listen (remove a random card)', fx: { removeRandom: true } },
      { label: 'Sing back (gain Firing Ritual)', fx: { card: 'ritual' } },
      { label: 'Plug your ears (gain 35 gold)', fx: { gold: 35 } },
    ] },
  { id: 'ashgarden', name: 'Ash Garden', glyph: '✿', text: 'Grey flowers, fed on a century of ash. Their petals are warm.',
    choices: [
      { label: 'Eat a petal (heal 8, gain Crown of Ash)', fx: { heal: 8, card: 'crownash' } },
      { label: 'Harvest (gain 2 glazes)', fx: { glaze: true, glaze2: true } },
      { label: 'Burn the garden (gain 70 gold, lose 8 HP)', fx: { gold: 70, loseHp: 8 } },
    ] },
  { id: 'foreman', name: 'The Foreman’s Ledger', glyph: '☷', text: 'Every firing since the city was clay, written in a hand that never shakes. Your name is already there.',
    choices: [
      { label: 'Read your page (+10 max HP, lose 10 HP)', fx: { maxHp: 10, loseHp: 10 } },
      { label: 'Tear out a page (gain 90 gold)', fx: { gold: 90 } },
      { label: 'Close the ledger (heal 6 HP)', fx: { heal: 6 } },
    ] },
];

export const ACTS = [
  { n: 1, name: 'Act I · The Lower Shelves', boss: 'boss-mother' },
  { n: 2, name: 'Act II · The Glaze Galleries', boss: 'boss-saint' },
  { n: 3, name: 'Act III · The White-Hot Crown', boss: 'boss-grandfather' },
];
export const FLOORS_PER_ACT = 8;
export const ASCENSIONS = [
  'Kiln Heat 0 — a fair firing',
  'Kiln Heat 1 — enemies +8% HP',
  'Kiln Heat 2 — enemies +8% HP, +1 damage',
  'Kiln Heat 3 — enemies +16% HP, +1 damage, less healing',
  'Kiln Heat 4 — enemies +16% HP, +2 damage, elites guard more shelves',
  'Kiln Heat 5 — enemies +25% HP, +2 damage, bosses +40 HP',
];
