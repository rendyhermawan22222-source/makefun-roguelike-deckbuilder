// Headless balance check: a greedy bot plays whole runs through the real rules.
import { Game, cardDef, cardFx } from '../game/src/world.js';

function playCombat(g) {
  let guard = 0;
  while (g.screen === 'combat' && guard++ < 200) { if (g.glazes.length && g.turn>2) g.useGlaze(0, g.enemies.findIndex(e=>e.hp>0));
    let acted = true, inner = 0;
    while (acted && g.screen === 'combat' && inner++ < 30) {
      acted = false;
      // vent if white-hot and a vent card is in hand
      const idxs = g.hand.map((c, i) => [c, i]).filter(([c]) => g.canPlay(c));
      if (!idxs.length) break;
      const score = ([c]) => {
        const fx = cardFx(c), d = cardDef(c);
        let s = (fx.dmg || 0) * (fx.hits || 1) * (fx.all ? g.enemies.filter(e=>e.hp>0).length : 1)
          + (fx.block || 0) * (g.incoming() > g.block ? 1.1 : 0.4)
          + (fx.ash || 0) * 2 + (fx.ashAll || 0) * 2 + (fx.draw || 0) * 4 + (fx.energy || 0) * 5
          + (fx.might || 0) * 8 + (fx.plated || 0) * 6 + (fx.heal || 0) * 0.8;
        if (g.heat >= 9 && (fx.heat || 0) < 0) s += 30;
        if (g.heat >= 9 && (fx.heat || 0) > 0) s -= 12;
        if (d.type === 'power') s += 10;
        return s / (d.cost + 0.6);
      };
      idxs.sort((a, b) => score(b) - score(a));
      const [card, i] = idxs[0];
      if (score([card]) <= 0.5 && g.heat < 9) break;
      const target = g.enemies.reduce((best, e, j) => (e.hp > 0 && (best < 0 || e.hp < g.enemies[best].hp) ? j : best), -1);
      acted = g.playCard(i, target);
    }
    if (g.screen === 'combat') g.endTurn();
  }
}
function run(seed, charIdx, asc = 0) {
  const g = new Game(seed).newRun(charIdx, asc);
  let guard = 0;
  while (!['win', 'over'].includes(g.screen) && guard++ < 300) {
    if (g.screen === 'map') {
      const opts = g.reachable().map(r => ({ ...r, type: g.map[r.row][r.col].type }));
      const pref = g.hp < g.maxHp * 0.45 ? ['rest','treasure','event','shop','combat','elite','boss']
        : ['elite','treasure','combat','event','shop','rest','boss'];
      opts.sort((a, b) => pref.indexOf(a.type) - pref.indexOf(b.type));
      g.travel(opts[0].row, opts[0].col);
    } else if (g.screen === 'combat') playCombat(g);
    else if (g.screen === 'reward') g.takeRewardCard(0);
    else if (g.screen === 'shop') { g.shop.cards.forEach((_, i) => g.buyShopCard(i)); g.buyShopRelic(); g.advanceAfterNode(); }
    else if (g.screen === 'rest') { if (g.hp < g.maxHp * 0.7) g.restHeal(); else { const i = g.deck.findIndex(c => !c.upgraded); if (i >= 0) g.restUpgrade(i); else g.restHeal(); } g.advanceAfterNode(); }
    else if (g.screen === 'event') { g.chooseEvent(0) || g.chooseEvent(1) || g.chooseEvent(2); if (g.screen === 'event') g.advanceAfterNode(); }
    else if (g.screen === 'treasure') g.takeTreasure();
    else break;
  }
  return g;
}
for (let asc of [0, 3, 5]) for (let ch = 0; ch < 3; ch++) {
  let wins = 0, floors = 0, hp = 0; const N = 60;
  for (let s = 1; s <= N; s++) { const g = run(s * 7919 + ch, ch, asc); if (g.screen === 'win') wins++; floors += g.totalFloors; hp += Math.max(0, g.hp); }
  console.log(`asc${asc} char${ch}: win ${wins}/${N} avgFloors ${(floors/N).toFixed(1)} avgHpLeft ${(hp/N).toFixed(0)}`);
}
