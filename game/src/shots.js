// Deterministic screenshot scenes (?shot=combat|map|reward|boss&seed=7):
// the real game staged mid-run — heat stoked, intents showing, relics held —
// so each screenshot shows the systems it claims.
import { mkCard } from './world.js';

function stageMidRun(g) {
  g.newRun(0, 0);
  // A believable mid-Act-II state: drafted cards, relics, glazes, gold, scars.
  g.act = 2; g.floor = 5; g.totalFloors = 13;
  g.hp = 54; g.gold = 187;
  g.deck.push(mkCard('firestorm'), mkCard('whiteheat', true), mkCard('plating'),
    mkCard('needle'), mkCard('bucket'), mkCard('twinfiring', true), mkCard('ashcloud'));
  g.relics.push('bellowslung', 'coalsack', 'crackedbell', 'thornkiln', 'glazepurse');
  g.glazes = ['fireglaze', 'frostglaze'];
  g.stats = { kills: 21, combats: 12, cardsPlayed: 96, damageDealt: 812, goldEarned: 640, turns: 48 };
  g.genMap();
  g.mapPos = { row: 4, col: 0 };
  g.map[4][0].done = true;
}

export function stageShot(g, shot) {
  if (shot === 'map') {
    stageMidRun(g);
    g.screen = 'map';
    g.say('Act II — two glowing shelves ahead. Pick your route to the boss at floor 8.');
  } else if (shot === 'reward') {
    stageMidRun(g);
    g.startCombat('elite');
    g.enemies.forEach((e) => { e.hp = 0; });
    g.winCombat();
    g.say('Elite cracked apart! Draft 1 of 3 — the relic is already yours.');
  } else if (shot === 'boss') {
    stageMidRun(g);
    g.act = 3; g.floor = 8; g.totalFloors = 23; g.hp = 61;
    g.startCombat('boss');
    g.heat = 10; // white-hot: the burn warning must show
    g.block = 14; g.might = 2; g.plated = 3;
    g.enemies[0].hp = 148; g.enemies[0].ash = 5; g.enemies[0].cracked = 2;
    g.say('WHITE-HOT at 10 heat — attacks +7, but ending the turn burns 3. Vent or finish him!');
  } else { // combat — the cover: hand, energy, intents, heat, map stats all live
    stageMidRun(g);
    g.startCombat('combat');
    g.heat = 7; // Hot tier
    g.block = 9; g.might = 1;
    if (g.enemies[0]) { g.enemies[0].ash = 4; g.enemies[0].cracked = 1; }
    if (g.enemies[1]) g.enemies[1].block = 8;
    g.say('Hot kiln (7 heat): attacks +4. Read the intents, spend 3 energy, vent before white-hot.');
  }
  return g;
}
