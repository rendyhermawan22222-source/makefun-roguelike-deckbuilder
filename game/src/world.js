// KILNBOUND run rules: map generation, combat, rewards, shop, rest, events.
// Pure logic (no DOM) so tools/simulate.mjs can balance-test whole runs headlessly.
import { ACTS, ASCENSIONS, CARD_BY_ID, CARDS, CHARACTERS, ELITES, ENEMIES, ENEMY_BY_ID,
  EVENTS, FLOORS_PER_ACT, GLAZES, HEAT_MAX, RELICS, heatTier } from './data.js';
import { makeRng } from './random.js';

let uid = 1;
export const mkCard = (id, upgraded = false) => ({ uid: uid++, id, upgraded });
export const cardDef = (inst) => CARD_BY_ID[inst.id];
export const cardFx = (inst) => (inst.upgraded ? cardDef(inst).upFx : cardDef(inst).fx);
export const cardText = (inst) => (inst.upgraded ? cardDef(inst).upText : cardDef(inst).text);
export const cardName = (inst) => cardDef(inst).name + (inst.upgraded ? '+' : '');

export class Game {
  constructor(seed = 1) {
    this.seed = seed;
    this.rng = makeRng(seed);
    this.screen = 'title'; // title|map|combat|reward|shop|rest|event|treasure|over|win
    this.charIdx = 0;
    this.ascension = 0;
    this.log = [];
    this.stats = { kills: 0, combats: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, turns: 0 };
    this.phoenixUsed = false;
  }

  say(msg) { this.log.unshift(msg); this.log = this.log.slice(0, 7); }
  hasRelic(id) { return this.relics.includes(id); }

  newRun(charIdx = this.charIdx, ascension = this.ascension) {
    const ch = CHARACTERS[charIdx];
    this.charIdx = charIdx; this.ascension = ascension;
    this.char = ch;
    this.maxHp = ch.hp; this.hp = ch.hp; this.gold = ch.gold;
    this.deck = ch.deck.map((id) => mkCard(id));
    this.relics = [ch.relic];
    this.glazes = [this.rng.pick(GLAZES).id];
    this.act = 1; this.floor = 0; this.totalFloors = 0;
    this.stats = { kills: 0, combats: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, turns: 0 };
    this.phoenixUsed = false;
    this.genMap();
    this.screen = 'map';
    this.say(`${ch.name} enters ${ACTS[0].name}. Stoke the kiln — but do not melt.`);
    return this;
  }

  score() {
    const relicPts = this.relics.length * 400 * (this.hasRelic('grandledger') ? 2 : 1);
    return this.totalFloors * 250 + this.stats.kills * 120 + this.gold + relicPts + Math.max(0, this.hp) * 10;
  }
  scoreFormula() { return 'Score = floors×250 + kills×120 + gold + relics×400 + HP×10'; }

  // ---------- map ----------
  genMap() {
    const rng = this.rng;
    this.map = [];
    for (let row = 0; row < FLOORS_PER_ACT; row++) {
      const count = row === FLOORS_PER_ACT - 1 ? 1 : rng.int(2, 4);
      const nodes = [];
      for (let i = 0; i < count; i++) {
        let type = 'combat';
        if (row === FLOORS_PER_ACT - 1) type = 'boss';
        else if (row === 0) type = 'combat';
        else {
          const r = rng();
          const eliteP = this.ascension >= 4 ? 0.16 : 0.11;
          if (r < eliteP && row >= 2) type = 'elite';
          else if (r < eliteP + 0.14) type = 'event';
          else if (r < eliteP + 0.26) type = 'rest';
          else if (r < eliteP + 0.36) type = 'shop';
          else if (r < eliteP + 0.43 && row >= 2) type = 'treasure';
        }
        nodes.push({ row, col: i, type, next: [], done: false });
      }
      this.map.push(nodes);
    }
    for (let row = 0; row < FLOORS_PER_ACT - 1; row++) {
      const cur = this.map[row], nxt = this.map[row + 1];
      cur.forEach((node, i) => {
        const near = nxt.map((n, j) => [Math.abs(j / Math.max(1, nxt.length - 1) - i / Math.max(1, cur.length - 1)), j])
          .sort((a, b) => a[0] - b[0]);
        node.next = [near[0][1]];
        if (near[1] && rng.chance(0.55)) node.next.push(near[1][1]);
      });
      // every next-row node reachable from somewhere
      nxt.forEach((n, j) => {
        if (!cur.some((c) => c.next.includes(j))) {
          const from = cur.reduce((best, c, i) =>
            Math.abs(i / Math.max(1, cur.length - 1) - j / Math.max(1, nxt.length - 1)) <
            Math.abs(best / Math.max(1, cur.length - 1) - j / Math.max(1, nxt.length - 1)) ? i : best, 0);
          cur[from].next.push(j);
        }
      });
    }
    this.mapPos = null; // {row,col} of last visited
  }

  reachable() {
    if (!this.mapPos) return this.map[0].map((n) => ({ row: 0, col: n.col }));
    const cur = this.map[this.mapPos.row][this.mapPos.col];
    return cur.next.map((col) => ({ row: this.mapPos.row + 1, col }));
  }

  travel(row, col) {
    if (!this.reachable().some((r) => r.row === row && r.col === col)) return false;
    const node = this.map[row][col];
    node.done = true;
    this.mapPos = { row, col };
    this.floor = row + 1; this.totalFloors++;
    if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') this.startCombat(node.type);
    else if (node.type === 'shop') this.openShop();
    else if (node.type === 'rest') { this.screen = 'rest'; this.restDone = false; }
    else if (node.type === 'event') { this.event = this.rng.pick(EVENTS); this.screen = 'event'; this.eventDone = null; }
    else if (node.type === 'treasure') { this.treasureRelic = this.randomRelic(); this.screen = 'treasure'; }
    return true;
  }

  randomRelic() {
    const pool = RELICS.filter((r) => !this.relics.includes(r.id));
    return pool.length ? this.rng.pick(pool) : null;
  }
  gainRelic(relic) {
    if (!relic) { this.gold += 60; this.say('No new relic fits the shelf — +60 gold instead.'); return; }
    this.relics.push(relic.id);
    if (relic.id === 'grandledger') { this.maxHp += 8; this.hp += 8; }
    this.say(`Relic gained: ${relic.name}. ${relic.text}`);
  }
  randomCard(rarityBoost = 0) {
    const pool = CARDS.filter((c) => c.rarity !== 'starter');
    const roll = this.rng() + rarityBoost;
    const want = roll > 0.93 ? 'rare' : roll > 0.62 ? 'uncommon' : 'common';
    const sub = pool.filter((c) => c.rarity === want);
    return mkCard(this.rng.pick(sub.length ? sub : pool).id);
  }

  // ---------- combat ----------
  enemyGroup(kind) {
    const rng = this.rng;
    if (kind === 'boss') return [ACTS[this.act - 1].boss];
    if (kind === 'elite') {
      const e = ELITES.filter((x) => x.act <= this.act);
      return [rng.pick(e).id];
    }
    const pool = ENEMIES.filter((e) => e.act === this.act || (this.act > 1 && e.act === this.act - 1 && rng.chance(0.3)));
    const n = this.floor <= 1 ? rng.int(1, 2) : rng.int(1, 3);
    return Array.from({ length: n }, () => rng.pick(pool).id);
  }

  startCombat(kind) {
    const hpMul = [0.85, 0.92, 0.92, 1.0, 1.0, 1.08][this.ascension];
    const dmgPlus = [0, 0, 1, 1, 2, 2][this.ascension];
    this.combatKind = kind;
    this.enemies = this.enemyGroup(kind).map((id) => {
      const def = ENEMY_BY_ID[id];
      let hp = this.rng.int(def.hp[0], def.hp[1]);
      hp = Math.round(hp * hpMul) + (kind === 'boss' && this.ascension >= 5 ? 40 : 0);
      return { def, hp, maxHp: hp, block: 0, ash: 0, cracked: 0, damp: 0, might: 0,
        moveIdx: this.rng.int(0, def.moves.length - 1), dmgPlus, flash: 0 };
    });
    this.drawPile = this.rng.shuffle([...this.deck]);
    this.hand = []; this.discardPile = []; this.exhaustPile = [];
    this.energy = 3 + (this.hasRelic('bellowslung') ? 1 : 0);
    this.block = this.hasRelic('ironapron') ? 10 : 0;
    this.heat = this.hasRelic('emberheart') ? 4 : 0;
    this.might = this.hasRelic('mightstone') ? 1 : 0;
    this.plated = 0; this.thorns = this.hasRelic('thornkiln') ? 3 : 0;
    this.playerAsh = 0; this.playerCracked = 0; this.playerDamp = 0;
    this.ritual = 0; this.eternal = false; this.crownAsh = false; this.nextAtk = 0;
    this.turn = 1; this.attacksThisCombat = 0; this.targetIdx = 0;
    if (this.hasRelic('ashvial')) this.enemies.forEach((e) => { e.ash += 4; });
    this.drawCards(5 + (this.hasRelic('crackedbell') ? 1 : 0));
    this.screen = 'combat';
    this.stats.combats++;
    const names = this.enemies.map((e) => e.def.name).join(', ');
    this.say(`${kind === 'boss' ? 'The kiln door seals.' : kind === 'elite' ? 'An elite guards this shelf!' : 'Fired things stir.'} ${names}. Read their intents.`);
  }

  intent(e) { return e.def.moves[e.moveIdx % e.def.moves.length]; }
  intentText(e) {
    const m = this.intent(e);
    const atk = (n) => Math.max(0, Math.floor((n + e.might + e.dmgPlus) * (e.damp > 0 ? 0.75 : 1)));
    switch (m.k) {
      case 'atk': return `⚔ ${atk(m.n)}${m.hits ? '×' + m.hits : ''}`;
      case 'atkblock': return `⚔ ${atk(m.n)} · ▣ ${m.b}`;
      case 'block': return `▣ Block ${m.n}`;
      case 'buff': return `◆ Might +${m.n}`;
      case 'damp': return `≈ Damp ${m.n} on you`;
      case 'cracked': return `✧ Cracked ${m.n} on you`;
      case 'ash': return `☁ Ash ${m.n} on you`;
      case 'heal': return `✚ Heal ${m.n}`;
      case 'heat': return `♨ Stoke YOUR kiln +${m.n}`;
      default: return m.k;
    }
  }
  incoming() {
    return this.enemies.filter((e) => e.hp > 0).reduce((sum, e) => {
      const m = this.intent(e);
      if (m.k !== 'atk' && m.k !== 'atkblock') return sum;
      const per = Math.max(0, Math.floor((m.n + e.might + e.dmgPlus) * (e.damp > 0 ? 0.75 : 1)));
      return sum + per * (m.hits || 1);
    }, 0);
  }

  drawCards(n) {
    for (let i = 0; i < n; i++) {
      if (this.hand.length >= 10) return;
      if (!this.drawPile.length) {
        if (!this.discardPile.length) return;
        this.drawPile = this.rng.shuffle(this.discardPile);
        this.discardPile = [];
        this.say('Discard shuffled back into the deck.');
      }
      this.hand.push(this.drawPile.pop());
    }
  }

  heatBonus() { return heatTier(this.heat).bonus + (this.hasRelic('coalsack') && this.heat >= 3 ? 1 : 0); }
  setHeat(v) {
    this.heat = Math.max(this.eternal ? 6 : 0, Math.min(HEAT_MAX, v));
  }

  damageEnemy(e, raw, ignoreBlock = false) {
    if (e.hp <= 0) return 0;
    let dmg = raw;
    if (e.cracked > 0) dmg = Math.floor(dmg * 1.5);
    let dealt = dmg;
    if (!ignoreBlock && e.block > 0) {
      const absorbed = Math.min(e.block, dmg);
      e.block -= absorbed; dealt = dmg - absorbed;
    }
    e.hp -= dealt; e.flash = 1;
    this.stats.damageDealt += dealt;
    if (e.hp <= 0) { this.stats.kills++; this.say(`${e.def.name} cracks apart!`); }
    return dealt;
  }

  hurtPlayer(raw, ignoreBlock = false) {
    let dmg = raw;
    if (this.playerCracked > 0 && !ignoreBlock) dmg = Math.floor(dmg * 1.5);
    if (!ignoreBlock && this.block > 0) {
      const absorbed = Math.min(this.block, dmg);
      this.block -= absorbed; dmg -= absorbed;
    }
    this.hp -= dmg;
    if (this.hp <= 0) {
      if (this.hasRelic('phoenixegg') && !this.phoenixUsed) {
        this.phoenixUsed = true; this.hp = 20; this.setHeat(0);
        this.say('The Phoenix Egg cracks open — you rise at 20 HP, kiln vented!');
      } else { this.hp = 0; this.screen = 'over'; this.say('The kiln goes cold. Your run ends here.'); }
    }
    return dmg;
  }

  canPlay(inst) {
    const def = cardDef(inst);
    let cost = def.cost;
    if (def.type === 'attack' && this.hasRelic('stokerscharm') && (this.attacksThisCombat + 1) % 3 === 0) cost = 0;
    return this.screen === 'combat' && this.energy >= cost;
  }
  playCost(inst) {
    const def = cardDef(inst);
    if (def.type === 'attack' && this.hasRelic('stokerscharm') && (this.attacksThisCombat + 1) % 3 === 0) return 0;
    return def.cost;
  }

  playCard(handIdx, targetIdx = this.targetIdx) {
    const inst = this.hand[handIdx];
    if (!inst || !this.canPlay(inst)) return false;
    const def = cardDef(inst);
    const fx = cardFx(inst);
    this.energy -= this.playCost(inst);
    this.hand.splice(handIdx, 1);
    this.stats.cardsPlayed++;
    if (def.type === 'attack') this.attacksThisCombat++;
    const alive = () => this.enemies.filter((e) => e.hp > 0);
    let target = this.enemies[targetIdx] && this.enemies[targetIdx].hp > 0 ? this.enemies[targetIdx] : alive()[0];
    const before = alive().length;
    this.applyFx(fx, target, def);
    if (fx.goldOnKill && alive().length < before) { this.gold += fx.goldOnKill; this.say(`Perfect firing! +${fx.goldOnKill} gold.`); }
    if (fx.exhaustSelf || def.type === 'power') this.exhaustPile.push(inst);
    else this.discardPile.push(inst);
    this.say(`Played ${cardName(inst)}.`);
    this.afterAction();
    return true;
  }

  applyFx(fx, target, def = null) {
    const alive = () => this.enemies.filter((e) => e.hp > 0);
    if (fx.heat) this.setHeat(this.heat + fx.heat);
    if (fx.ventAll) this.setHeat(0);
    if (fx.energy) this.energy += fx.energy;
    if (fx.might) this.might += fx.might;
    if (fx.plated) this.plated += fx.plated;
    if (fx.thorns) this.thorns += fx.thorns;
    if (fx.ritual) this.ritual += fx.ritual;
    if (fx.eternal) { this.eternal = true; this.setHeat(Math.max(this.heat, 6)); }
    if (fx.crownAsh) this.crownAsh = true;
    if (fx.nextAtk) this.nextAtk += fx.nextAtk;
    if (fx.heal) this.hp = Math.min(this.maxHp, this.hp + fx.heal);
    if (fx.gold) { this.gold += fx.gold; this.stats.goldEarned += fx.gold; }
    if (fx.loseHp) this.hurtPlayer(fx.loseHp, true);
    let blockGain = fx.block || 0;
    if (fx.blockPerHeat) blockGain += fx.blockPerHeat * this.heat;
    if (blockGain) this.block += blockGain;
    const targets = fx.all ? alive() : (target ? [target] : []);
    if (fx.ashAll) alive().forEach((e) => { e.ash += fx.ashAll; });
    if (fx.crackedAll) alive().forEach((e) => { e.cracked += fx.crackedAll; });
    if (fx.dampAll) alive().forEach((e) => { e.damp += fx.dampAll; });
    if (target && fx.ash) target.ash += fx.ash;
    if (target && fx.cracked) target.cracked += fx.cracked;
    if (target && fx.damp) target.damp += fx.damp;
    const baseDmg = (fx.dmg || 0) + (fx.dmgPerHeat ? fx.dmgPerHeat * this.heat : 0) +
      (fx.dmgPerTier ? fx.dmgPerTier * HEAT_TIERS_INDEX(this.heat) : 0);
    if (baseDmg > 0 || fx.dmg) {
      const isAtk = !def || def.type === 'attack';
      const perHit = Math.max(0, baseDmg + (isAtk ? this.might + this.heatBonus() + this.nextAtk : 0) -
        (this.playerDamp > 0 && isAtk ? Math.ceil(baseDmg * 0.25) : 0));
      const hits = fx.hits || 1;
      for (let h = 0; h < hits; h++) {
        if (fx.randomHits) { const t = this.rng.pick(alive()); if (t) this.damageEnemy(t, perHit); }
        else targets.forEach((t) => this.damageEnemy(t, perHit));
      }
      if (isAtk) this.nextAtk = 0;
    }
    if (fx.discardDraw !== undefined) {
      const n = this.hand.length + fx.discardDraw;
      this.discardPile.push(...this.hand); this.hand = [];
      this.drawCards(n);
    }
    if (fx.draw) this.drawCards(fx.draw);
    if (fx.drawIfHot && this.heat >= 6) this.drawCards(fx.drawIfHot);
  }

  useGlaze(idx, targetIdx = this.targetIdx) {
    if (this.screen !== 'combat' || !this.glazes[idx]) return false;
    const { GLAZE_BY_ID } = glazeTable();
    const g = GLAZE_BY_ID[this.glazes[idx]];
    const alive = this.enemies.filter((e) => e.hp > 0);
    const target = this.enemies[targetIdx] && this.enemies[targetIdx].hp > 0 ? this.enemies[targetIdx] : alive[0];
    this.glazes.splice(idx, 1);
    this.applyFx(g.fx, target, null);
    this.say(`Glaze thrown: ${g.name}.`);
    this.afterAction();
    return true;
  }

  afterAction() {
    if (this.screen !== 'combat') return;
    if (this.enemies.every((e) => e.hp <= 0)) this.winCombat();
  }

  endTurn() {
    if (this.screen !== 'combat') return;
    // white-hot burn
    if (this.heat >= 9) {
      let burn = this.heat - 7;
      if (this.hasRelic('ventkey')) burn = Math.floor(burn / 2);
      this.say(`WHITE-HOT! The kiln burns you for ${burn}. Vent before you melt.`);
      this.hurtPlayer(burn, true);
      if (this.screen !== 'combat') return;
    }
    this.discardPile.push(...this.hand); this.hand = [];
    // enemy phase
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      // ash tick at start of enemy turn
      if (e.ash > 0) {
        const tick = e.ash * (this.crownAsh ? 2 : 1) + (this.hasRelic('ashcrownlet') ? 1 : 0);
        this.damageEnemy(e, tick, true);
        e.ash = Math.max(0, e.ash - 1);
        if (e.hp <= 0) continue;
      }
      e.block = 0;
      const m = this.intent(e);
      const atkN = Math.max(0, Math.floor((m.n + e.might + e.dmgPlus) * (e.damp > 0 ? 0.75 : 1)));
      if (m.k === 'atk' || m.k === 'atkblock') {
        for (let h = 0; h < (m.hits || 1); h++) {
          this.hurtPlayer(atkN);
          if (this.thorns > 0 && e.hp > 0) this.damageEnemy(e, this.thorns, true);
          if (this.screen !== 'combat') return;
        }
        if (m.k === 'atkblock') e.block += m.b;
      } else if (m.k === 'block') e.block += m.n;
      else if (m.k === 'buff') e.might += m.n;
      else if (m.k === 'damp') this.playerDamp += m.n;
      else if (m.k === 'cracked') this.playerCracked += m.n;
      else if (m.k === 'ash') this.playerAsh += m.n;
      else if (m.k === 'heal') e.hp = Math.min(e.maxHp, e.hp + m.n);
      else if (m.k === 'heat') { this.setHeat(this.heat + m.n); this.say(`${e.def.name} stokes YOUR kiln to ${this.heat} heat!`); }
      e.moveIdx++;
      if (e.cracked > 0) e.cracked--;
      if (e.damp > 0) e.damp--;
    }
    if (this.enemies.every((e) => e.hp <= 0)) { this.winCombat(); return; }
    // player turn start
    this.turn++; this.stats.turns++;
    if (this.playerAsh > 0) {
      this.hurtPlayer(this.playerAsh, true);
      this.playerAsh = Math.max(0, this.playerAsh - 1);
      if (this.screen !== 'combat') return;
    }
    const retain = this.hasRelic('wetclay') ? 4 : 0;
    this.block = Math.min(this.block, retain) + this.plated;
    this.energy = 3;
    if (this.ritual) this.setHeat(this.heat + 2);
    this.drawCards(5 + (this.ritual ? 1 : 0));
    if (this.playerCracked > 0) this.playerCracked--;
    if (this.playerDamp > 0) this.playerDamp--;
    this.say(`Turn ${this.turn}. Heat ${this.heat} (${heatTier(this.heat).name}, attacks +${this.heatBonus()}). Incoming ${this.incoming()}.`);
  }

  winCombat() {
    const kind = this.combatKind;
    let gold = kind === 'boss' ? this.rng.int(80, 110) : kind === 'elite' ? this.rng.int(45, 65) : this.rng.int(18, 34);
    if (this.hasRelic('glazepurse')) gold = Math.round(gold * 1.25);
    this.gold += gold; this.stats.goldEarned += gold;
    if (this.hasRelic('secondskin')) this.hp = Math.min(this.maxHp, this.hp + 4);
    const nChoices = this.hasRelic('bigshelf') ? 4 : 3;
    this.reward = {
      gold, kind,
      cards: (() => { const out = []; let guard = 0;
        while (out.length < nChoices && guard++ < 40) {
          const c = this.randomCard(kind === 'boss' ? 0.25 : kind === 'elite' ? 0.12 : 0);
          if (!out.some((x) => x.id === c.id)) out.push(c);
        } return out; })(),
      relic: (kind === 'elite' || kind === 'boss') ? this.randomRelic() : null,
      glaze: this.rng.chance(0.4) && this.glazes.length < 3 ? this.rng.pick(GLAZES).id : null,
    };
    if (this.reward.relic) this.gainRelic(this.reward.relic);
    if (this.reward.glaze) this.glazes.push(this.reward.glaze);
    this.screen = 'reward';
    this.say(`Victory! +${gold} gold. Draft 1 card${this.reward.relic ? ', relic claimed' : ''}${this.reward.glaze ? ', glaze bottled' : ''}.`);
  }

  takeRewardCard(idx) {
    if (idx >= 0 && this.reward.cards[idx]) {
      this.deck.push(this.reward.cards[idx]);
      this.say(`Drafted ${cardName(this.reward.cards[idx])} into your deck (${this.deck.length} cards).`);
    } else this.say('Skipped the draft. A lean deck fires true.');
    this.reward = null;
    this.advanceAfterNode();
  }

  advanceAfterNode() {
    const node = this.mapPos ? this.map[this.mapPos.row][this.mapPos.col] : null;
    if (node && node.type === 'boss') {
      if (this.act >= 3) { this.screen = 'win'; this.say('Grandfather Furnace cracks open — dawn pours out. YOU ARE THE MASTER TENDER.'); return; }
      this.act++; this.floor = 0;
      const heal = Math.round(this.maxHp * (this.ascension >= 3 ? 0.35 : 0.5));
      this.hp = Math.min(this.maxHp, this.hp + heal);
      this.genMap(); this.screen = 'map';
      this.say(`${ACTS[this.act - 1].name}. You rest by the cooling kiln (+${heal} HP).`);
      return;
    }
    this.screen = 'map';
  }

  // ---------- shop / rest / event / treasure ----------
  openShop() {
    const disc = this.hasRelic('merchantscale') ? 0.8 : 1;
    this.shop = {
      cards: Array.from({ length: 5 }, () => {
        const c = this.randomCard(0.08);
        const base = { common: 55, uncommon: 85, rare: 150 }[cardDef(c).rarity] || 60;
        return { card: c, price: Math.round(base * disc), sold: false };
      }),
      relic: (() => { const r = this.randomRelic(); return r ? { relic: r, price: Math.round(160 * disc), sold: false } : null; })(),
      glaze: { id: this.rng.pick(GLAZES).id, price: Math.round(50 * disc), sold: false },
      removePrice: Math.round(75 * disc),
      removed: false,
    };
    this.screen = 'shop';
    this.say('The glaze merchant unfurls her shelves. Spend gold, shape your deck.');
  }
  buyShopCard(i) {
    const it = this.shop.cards[i];
    if (!it || it.sold || this.gold < it.price) return false;
    this.gold -= it.price; it.sold = true; this.deck.push(it.card);
    this.say(`Bought ${cardName(it.card)} for ${it.price} gold.`);
    return true;
  }
  buyShopRelic() {
    const it = this.shop.relic;
    if (!it || it.sold || this.gold < it.price) return false;
    this.gold -= it.price; it.sold = true; this.gainRelic(it.relic);
    return true;
  }
  buyShopGlaze() {
    const it = this.shop.glaze;
    if (!it || it.sold || this.gold < it.price || this.glazes.length >= 3) return false;
    this.gold -= it.price; it.sold = true; this.glazes.push(it.id);
    return true;
  }
  shopRemove(deckIdx) {
    if (this.shop.removed || this.gold < this.shop.removePrice || !this.deck[deckIdx]) return false;
    this.gold -= this.shop.removePrice; this.shop.removed = true;
    const [gone] = this.deck.splice(deckIdx, 1);
    this.say(`The merchant smashes ${cardName(gone)} for you. Deck: ${this.deck.length} cards.`);
    return true;
  }

  restHeal() {
    if (this.restDone) return false;
    const amt = Math.round(this.maxHp * (this.ascension >= 3 ? 0.25 : 0.3));
    this.hp = Math.min(this.maxHp, this.hp + amt);
    this.restDone = true;
    this.say(`You sleep in the warm ash. +${amt} HP.`);
    return true;
  }
  restUpgrade(deckIdx) {
    if (this.restDone || !this.deck[deckIdx] || this.deck[deckIdx].upgraded) return false;
    this.deck[deckIdx].upgraded = true;
    this.restDone = true;
    this.say(`Refired: ${cardName(this.deck[deckIdx])}. ${cardText(this.deck[deckIdx])}`);
    return true;
  }

  chooseEvent(i) {
    const choice = this.event.choices[i];
    if (!choice || this.eventDone) return false;
    const fx = choice.fx;
    if (fx.goldCost && this.gold < fx.goldCost) { this.say('Not enough gold for that.'); return false; }
    if (fx.goldCost) this.gold -= fx.goldCost;
    if (fx.gold) this.gold += fx.gold;
    if (fx.heal) this.hp = Math.min(this.maxHp, this.hp + fx.heal);
    if (fx.maxHp) { this.maxHp += fx.maxHp; this.hp += fx.maxHp; }
    if (fx.loseHp) this.hurtPlayer(fx.loseHp, true);
    if (fx.relic) this.gainRelic(this.randomRelic());
    if (fx.rareCard) { const c = mkCard(this.rng.pick(CARDS.filter((x) => x.rarity === 'rare')).id); this.deck.push(c); this.say(`Gained ${cardName(c)}.`); }
    if (fx.card) { const c = mkCard(fx.card, !!fx.upgraded); this.deck.push(c); this.say(`Gained ${cardName(c)}.`); }
    if (fx.glaze && this.glazes.length < 3) this.glazes.push(this.rng.pick(GLAZES).id);
    if (fx.glaze2 && this.glazes.length < 3) this.glazes.push(this.rng.pick(GLAZES).id);
    if (fx.removeRandom && this.deck.length > 5) {
      const [gone] = this.deck.splice(this.rng.int(0, this.deck.length - 1), 1);
      this.say(`${cardName(gone)} is gone from your deck.`);
    }
    if (fx.upgradeRandom) {
      const pool = this.deck.filter((c) => !c.upgraded);
      this.rng.shuffle(pool).slice(0, fx.upgradeRandom).forEach((c) => { c.upgraded = true; });
      this.say('The shrine refires your cards.');
    }
    this.eventDone = choice.label;
    if (this.screen !== 'over') this.screen = 'event';
    return true;
  }

  takeTreasure() {
    this.gainRelic(this.treasureRelic);
    this.treasureRelic = null;
    this.advanceAfterNode();
  }
}

function HEAT_TIERS_INDEX(heat) { return heat >= 9 ? 3 : heat >= 6 ? 2 : heat >= 3 ? 1 : 0; }
function glazeTable() { return { GLAZE_BY_ID: Object.fromEntries(GLAZES.map((g) => [g.id, g])) }; }
export { ASCENSIONS };
