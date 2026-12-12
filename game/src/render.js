// KILNBOUND rendering: dense HUD, heat thermometer, telegraphed intents,
// fanned hand, branching kiln map. Pure string templates; main.js binds events.
import { ACTS, ASCENSIONS, CARDS, CHARACTERS, ELITES, ENEMIES, BOSSES, GLAZE_BY_ID,
  HEAT_MAX, RELICS, RELIC_BY_ID, heatTier } from './data.js';
import { cardDef, cardName, cardText } from './world.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const COUNTS = `${CARDS.length} cards · ${ENEMIES.length} enemy kinds + ${ELITES.length} elites + ${BOSSES.length} bosses · ${RELICS.length} relics · 6 glazes · 3 acts × 8 floors · 3 tenders · 6 kiln heats`;

export function cardHtml(inst, opts = {}) {
  const d = cardDef(inst);
  const rot = opts.rot ? `transform: rotate(${opts.rot}deg) translateY(${Math.abs(opts.rot) * 1.6}px);` : '';
  return `<button class="card ${d.rarity}${inst.upgraded ? ' upgraded' : ''}" style="--h:${d.hue};${rot}"
    data-action="${opts.action || 'play'}" data-i="${opts.i ?? ''}" ${opts.disabled ? 'disabled' : ''}
    title="${esc(cardName(inst))} — ${esc(cardText(inst))}">
    <span class="cost">${opts.cost ?? d.cost}</span>
    <div class="cname">${esc(cardName(inst))}</div>
    <div class="art">${d.glyph}</div>
    <div class="ctype">${d.type} · ${d.rarity}</div>
    <div class="ctext">${esc(cardText(inst))}</div>
    ${opts.key ? `<span class="key">[${opts.key}]</span>` : ''}
  </button>`;
}

function hud(g) {
  const inRun = g.char && g.screen !== 'title';
  return `<div id="hud">
    <div class="brand">KILNBOUND<small>STOKE THE KILN · DON'T MELT</small></div>
    ${inRun ? `
    <div class="stat hp"><b>♥ ${g.hp}/${g.maxHp}</b><span>Health</span></div>
    <div class="stat gold"><b>◉ ${g.gold}</b><span>Gold</span></div>
    <div class="stat"><b>${ACTS[g.act - 1].name.split('·')[0].trim()} · F${g.floor || '—'}/8</b><span>${esc(ACTS[g.act - 1].name.split('·')[1].trim())}</span></div>
    <div class="stat"><b>▤ ${g.deck.length}</b><span>Deck</span></div>
    <div class="stat"><b>✦ ${g.relics.length}</b><span>Relics</span></div>
    <div class="stat score"><b>${g.score().toLocaleString()}</b><span>Score</span></div>` : ''}
    <div class="formula">${g.char ? esc(g.scoreFormula()) : 'Score = floors×250 + kills×120 + gold + relics×400 + HP×10'} · <b>heat 3/6/9 → atk +2/+4/+7, 9+ burns</b></div>
    <button class="hbtn" data-action="deck">▤ Deck [D]</button>
    <button class="hbtn" data-action="help">? Help [H]</button>
    <button class="hbtn" data-action="mute">${g.muted ? '🔇' : '🔊'} [M]</button>
  </div>`;
}

function heatHtml(g) {
  const tier = heatTier(g.heat);
  const cls = g.heat >= 9 ? 'white' : g.heat >= 6 ? 'hot' : '';
  return `<div id="heatwrap">
    <h3>♨ Kiln heat — the mechanic</h3>
    <div id="heatbar"><div id="heatfill" style="transform: scaleX(${1 - g.heat / HEAT_MAX})"></div></div>
    <div class="ticks"><span>COLD 0</span><span>WARM 3 · +2</span><span>HOT 6 · +4</span><span>WHITE-HOT 9 · +7 ⚠</span></div>
    <div id="heatlabel" class="${cls}">${g.heat}/${HEAT_MAX} heat · ${tier.name} · attacks +${g.heatBonus()}${g.heat >= 9 ? ` · BURNS ${g.heat - 7} at end of turn — VENT!` : ''}</div>
  </div>`;
}

function chips(list) {
  return list.filter(Boolean).length ? `<div class="chips">${list.filter(Boolean).join('')}</div>` : '';
}
const chip = (txt, cls = '') => `<span class="chip ${cls}">${txt}</span>`;

function combatHtml(g) {
  const enemies = g.enemies.map((e, i) => {
    const m = g.intent(e);
    const intentCls = m.k === 'heat' ? 'heat' : (m.k === 'atk' || m.k === 'atkblock') ? '' : 'calm';
    return `<button class="enemy ${e.hp <= 0 ? 'dead' : ''} ${i === g.targetIdx && e.hp > 0 ? 'targeted' : ''}"
      style="--h:${e.def.hue}" data-action="target" data-i="${i}" title="Target ${esc(e.def.name)}">
      ${e.hp > 0 ? `<span class="intent ${intentCls}">INTENT ${esc(g.intentText(e))}</span>` : ''}
      <div class="arch">${e.def.glyph}</div>
      <div class="ename">${esc(e.def.name)}</div>
      <div class="bar enemy"><i style="width:${Math.max(0, e.hp / e.maxHp * 100)}%"></i><span>♥ ${Math.max(0, e.hp)}/${e.maxHp}${e.block ? ` · ▣ ${e.block}` : ''}</span></div>
      ${chips([
        e.ash ? chip(`☁ Ash ${e.ash}`, 'bad') : '',
        e.cracked ? chip(`✧ Cracked ${e.cracked} (+50% taken)`, 'bad') : '',
        e.damp ? chip(`≈ Damp ${e.damp} (−25% dealt)`, 'good') : '',
        e.might ? chip(`◆ Might +${e.might}`, 'bad') : '',
        e.block ? chip(`▣ Block ${e.block}`) : '',
      ])}
    </button>`;
  }).join('');
  const hand = g.hand.map((inst, i) => {
    const rot = (i - (g.hand.length - 1) / 2) * 3.2;
    return cardHtml(inst, { i, rot, key: i + 1, cost: g.playCost(inst), disabled: !g.canPlay(inst) });
  }).join('');
  const orbs = Array.from({ length: Math.max(3, g.energy) }, (_, i) =>
    `<span class="orb ${i < g.energy ? '' : 'spent'}">♨</span>`).join('');
  return `<div class="screen">
    <div id="arena">
      <div class="panel" id="player">
        <div class="portrait" style="color:hsl(${g.char.hue} 85% 72%)">${g.char.glyph}</div>
        <div class="pname">${esc(g.char.name)}</div>
        <div class="bar"><i style="width:${g.hp / g.maxHp * 100}%"></i><span>♥ ${g.hp}/${g.maxHp}${g.block ? ` · ▣ Block ${g.block}` : ''}</span></div>
        <h3 style="text-align:center">Energy ${g.energy}/3 · Turn ${g.turn}</h3>
        <div class="orbs">${orbs}</div>
        ${heatHtml(g)}
        ${chips([
          g.might ? chip(`◆ Might +${g.might}`, 'good') : '',
          g.plated ? chip(`⬢ Plated ${g.plated}`, 'good') : '',
          g.thorns ? chip(`✿ Thorns ${g.thorns}`, 'good') : '',
          g.ritual ? chip('☼ Firing Ritual', 'good') : '',
          g.eternal ? chip('∞ Eternal Fire', 'good') : '',
          g.crownAsh ? chip('♚ Crown of Ash', 'good') : '',
          g.playerAsh ? chip(`☁ Ash ${g.playerAsh} on you`, 'bad') : '',
          g.playerCracked ? chip(`✧ Cracked ${g.playerCracked} on you`, 'bad') : '',
          g.playerDamp ? chip(`≈ Damp ${g.playerDamp} on you`, 'bad') : '',
        ])}
        <div class="piles">
          <div class="pile"><b>${g.drawPile.length}</b><span>Draw ▤</span></div>
          <div class="pile"><b>${g.hand.length}</b><span>Hand</span></div>
          <div class="pile"><b>${g.discardPile.length}</b><span>Discard</span></div>
          <div class="pile"><b>${g.exhaustPile.length}</b><span>Exhaust</span></div>
        </div>
        ${g.glazes.map((id, i) => `<button class="glaze" data-action="glaze" data-i="${i}"
          title="${esc(GLAZE_BY_ID[id].text)}">${GLAZE_BY_ID[id].glyph} ${esc(GLAZE_BY_ID[id].name)} — ${esc(GLAZE_BY_ID[id].text)}</button>`).join('')}
      </div>
      <div>
        <div id="enemies">${enemies}</div>
        <div id="incoming">Incoming next enemy turn: <b>⚔ ${g.incoming()}</b> · your Block ▣ ${g.block} · click an enemy to target it, keys 1–${Math.min(9, g.hand.length)} play cards</div>
      </div>
      <div class="panel">
        <h3>Relics (${g.relics.length})</h3>
        <div class="relicrow">${g.relics.map((id) => `<span class="relic" title="${esc(RELIC_BY_ID[id].name)} — ${esc(RELIC_BY_ID[id].text)}">${RELIC_BY_ID[id].glyph}</span>`).join('')}</div>
        <h3 style="margin-top:12px">Kiln log</h3>
        <div id="log">${g.log.map((l) => `<div>${esc(l)}</div>`).join('')}</div>
      </div>
    </div>
    <div id="handrow">${hand || '<div style="align-self:center;color:#d9a06b">Hand empty — end the turn.</div>'}
      <button id="endturn" data-action="endturn">END TURN<small>[E] · enemies act on their intents</small></button>
    </div>
  </div>`;
}

const NODE_ICON = { combat: '⚔', elite: '♜', boss: '♚', shop: '◉', rest: '♨', event: '?', treasure: '✦' };
function mapHtml(g) {
  const W = 1180, H = 470;
  const pos = (node) => {
    const x = 70 + node.row * (W - 150) / 7;
    const rowNodes = g.map[node.row];
    const y = rowNodes.length === 1 ? H / 2 : 60 + node.col * (H - 120) / (rowNodes.length - 1);
    return [x, y];
  };
  const reach = new Set(g.reachable().map((r) => `${r.row},${r.col}`));
  let lines = '';
  g.map.forEach((row) => row.forEach((node) => node.next.forEach((col) => {
    const [x1, y1] = pos(node); const [x2, y2] = pos(g.map[node.row + 1][col]);
    const live = g.mapPos && g.mapPos.row === node.row && g.mapPos.col === node.col;
    lines += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${live ? '#ffd75e' : 'rgba(217,160,107,.4)'}" stroke-width="${live ? 3.5 : 2}" stroke-dasharray="6 5"/>`;
  })));
  const nodes = g.map.flatMap((row) => row.map((node) => {
    const [x, y] = pos(node);
    const here = g.mapPos && g.mapPos.row === node.row && g.mapPos.col === node.col;
    const can = reach.has(`${node.row},${node.col}`);
    return `<button class="node ${node.type} ${can ? 'reachable' : ''} ${node.done && !here ? 'done' : ''} ${here ? 'here' : ''}"
      style="left:${x / W * 100}%;top:${y / H * 100}%" data-action="travel" data-i="${node.row},${node.col}" ${can ? '' : 'disabled'}
      title="${node.type} — floor ${node.row + 1}">${NODE_ICON[node.type]}<small>${node.type} · F${node.row + 1}</small></button>`;
  })).join('');
  return `<div class="screen">
    <div class="screenhead">${esc(ACTS[g.act - 1].name)}</div>
    <div class="screensub">Choose a glowing shelf. ⚔ combat · ♜ elite (relic) · ? event · ♨ rest/refire · ◉ shop · ✦ treasure · ♚ boss at floor 8 — the map ends the run, one way or another.</div>
    <div id="mapwrap"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${lines}</svg>${nodes}</div>
    <div class="screensub">${esc(g.log[0] || '')}</div>
  </div>`;
}

function titleHtml(g) {
  return `<div class="screen" style="justify-content:center">
    <h1 class="title">KILNBOUND</h1>
    <div class="tagline">A roguelike deckbuilder inside a living kiln-city: <b>every attack stokes the heat</b> — Warm/Hot/White-hot makes blows heavier, but at 9+ heat the kiln <b>burns you</b>. Stoke, strike, vent, climb.</div>
    <div class="counts"><b>${COUNTS}</b></div>
    <div class="choices">${CHARACTERS.map((c, i) => `
      <button class="charcard" style="--h:${c.hue}" data-action="start" data-i="${i}">
        <div class="glyph">${c.glyph}</div><h2>${esc(c.name)}</h2><p>${esc(c.blurb)}</p>
        <div class="meta">♥ ${c.hp} HP · ◉ ${c.gold} gold · ▤ ${c.deck.length}-card deck<br>
        Relic: <b>${esc(RELIC_BY_ID[c.relic].name)}</b> — ${esc(RELIC_BY_ID[c.relic].text)}<br>
        <b>▶ Start run as ${esc(c.name.split(' ')[0])}</b></div>
      </button>`).join('')}
    </div>
    <div class="titlebar">
      <label>Kiln heat (ascension)
        <select id="ascension">${ASCENSIONS.map((a, i) => `<option value="${i}" ${i === g.ascension ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select>
      </label>
      <label>Seed <input type="number" id="seed" value="${g.seed}" style="width:110px"></label>
      <span>Mouse or keys 1–9 / E / D / H / M · same seed = same kiln</span>
    </div>
  </div>`;
}

function rewardHtml(g) {
  const r = g.reward;
  return `<div class="screen" style="justify-content:center">
    <div class="screenhead">✦ VICTORY — DRAFT 1 OF ${r.cards.length}</div>
    <div class="screensub">+${r.gold} gold${r.relic ? ` · relic claimed: <b>${esc(r.relic.name)}</b> (${esc(r.relic.text)})` : ''}${r.glaze ? ` · glaze bottled: <b>${esc(GLAZE_BY_ID[r.glaze].name)}</b>` : ''} · deck will hold ${g.deck.length + 1} cards</div>
    <div class="choices">${r.cards.map((c, i) => cardHtml(c, { i, action: 'reward', key: i + 1 })).join('')}</div>
    <div class="choices"><button class="ghostbtn" data-action="reward" data-i="-1">Skip draft — keep the deck lean</button></div>
  </div>`;
}

function shopHtml(g) {
  const s = g.shop;
  return `<div class="screen">
    <div class="screenhead">◉ THE GLAZE MERCHANT</div>
    <div class="screensub">You hold <b class="pricetag">◉ ${g.gold} gold</b> · deck ${g.deck.length} cards · glazes ${g.glazes.length}/3</div>
    <div class="choices">${s.cards.map((it, i) => `
      <div style="text-align:center">${cardHtml(it.card, { i, action: 'buycard', disabled: it.sold || g.gold < it.price })}
      <div class="pricetag" style="margin-top:6px">${it.sold ? 'SOLD' : '◉ ' + it.price}</div></div>`).join('')}
    </div>
    <div class="choices">
      ${s.relic ? `<button class="optcard" data-action="buyrelic" ${s.relic.sold || g.gold < s.relic.price ? 'disabled' : ''}>
        <b>${s.relic.relic.glyph} ${esc(s.relic.relic.name)} — <span class="pricetag">◉ ${s.relic.price}</span></b>${esc(s.relic.relic.text)}${s.relic.sold ? ' (SOLD)' : ''}</button>` : ''}
      <button class="optcard" data-action="buyglaze" ${s.glaze.sold || g.gold < s.glaze.price || g.glazes.length >= 3 ? 'disabled' : ''}>
        <b>${GLAZE_BY_ID[s.glaze.id].glyph} ${esc(GLAZE_BY_ID[s.glaze.id].name)} — <span class="pricetag">◉ ${s.glaze.price}</span></b>${esc(GLAZE_BY_ID[s.glaze.id].text)}${s.glaze.sold ? ' (SOLD)' : ''}</button>
      <button class="optcard" data-action="removemode" ${s.removed || g.gold < s.removePrice ? 'disabled' : ''}>
        <b>⚒ Smash a card — <span class="pricetag">◉ ${s.removePrice}</span></b>Remove 1 card from your deck forever.${s.removed ? ' (done)' : ''}</button>
    </div>
    <div class="choices"><button class="bigbtn" data-action="leave">Leave shop → map</button></div>
  </div>`;
}

function restHtml(g) {
  return `<div class="screen" style="justify-content:center">
    <div class="screenhead">♨ REST BY THE COOLING KILN</div>
    <div class="screensub">♥ ${g.hp}/${g.maxHp} · choose one, then climb on.</div>
    <div class="choices">
      <button class="optcard" data-action="restheal" ${g.restDone ? 'disabled' : ''}><b>✚ Sleep in the warm ash</b>Heal ${Math.round(g.maxHp * 0.3)} HP (30% of max).</button>
      <button class="optcard" data-action="upgrademode" ${g.restDone ? 'disabled' : ''}><b>⚒ Refire a card</b>Upgrade 1 card in your deck permanently (name gains +).</button>
    </div>
    <div class="choices"><button class="bigbtn" data-action="leave" ${g.restDone ? '' : 'disabled'}>Climb on → map</button></div>
    <div class="screensub">${esc(g.log[0] || '')}</div>
  </div>`;
}

function eventHtml(g) {
  const ev = g.event;
  return `<div class="screen" style="justify-content:center">
    <div class="screenhead">${ev.glyph} ${esc(ev.name).toUpperCase()}</div>
    <div class="screensub" style="max-width:720px;margin:8px auto">${esc(ev.text)}</div>
    ${g.eventDone
      ? `<div class="screensub">You chose: <b>${esc(g.eventDone)}</b><br>${esc(g.log[0] || '')}</div>
         <div class="choices"><button class="bigbtn" data-action="leave">Climb on → map</button></div>`
      : `<div class="choices">${ev.choices.map((c, i) =>
          `<button class="optcard" data-action="event" data-i="${i}"><b>${esc(c.label)}</b></button>`).join('')}</div>`}
  </div>`;
}

function treasureHtml(g) {
  const r = g.treasureRelic;
  return `<div class="screen" style="justify-content:center">
    <div class="screenhead">✦ A SEALED SHELF</div>
    <div class="screensub">Inside, still warm from a firing a century ago:</div>
    <div class="choices"><div class="optcard" style="text-align:center">
      <div style="font-size:54px;color:#ffd75e">${r ? r.glyph : '◉'}</div>
      <b>${r ? esc(r.name) : 'A purse of gold'}</b>${r ? esc(r.text) : '+60 gold'}</div></div>
    <div class="choices"><button class="bigbtn" data-action="treasure">Take it → map</button></div>
  </div>`;
}

function endHtml(g, won) {
  return `<div class="screen" style="justify-content:center">
    <div class="screenhead" style="font-size:46px">${won ? '☼ MASTER TENDER' : '♨ THE KILN GOES COLD'}</div>
    <div class="screensub">${won
      ? 'Grandfather Furnace cracks open and dawn pours out. All 3 acts fired true.'
      : `${esc(g.char.name)} is fired into the shelves forever, somewhere in ${esc(ACTS[g.act - 1].name)}.`}</div>
    <div class="summary">
      <div>Final score <b>${g.score().toLocaleString()}</b></div>
      <div>Floors climbed <b>${g.totalFloors} / 24</b></div>
      <div>Enemies cracked <b>${g.stats.kills}</b></div>
      <div>Combats fought <b>${g.stats.combats}</b></div>
      <div>Cards played <b>${g.stats.cardsPlayed}</b></div>
      <div>Damage dealt <b>${g.stats.damageDealt}</b></div>
      <div>Deck / relics <b>${g.deck.length} cards · ${g.relics.length} relics</b></div>
      <div>Seed / kiln heat <b>${g.seed} · heat ${g.ascension}</b></div>
    </div>
    <div class="choices">
      <button class="bigbtn" data-action="again">▶ Fire a new run (same tender)</button>
      <button class="ghostbtn" data-action="title">Choose another tender</button>
    </div>
  </div>`;
}

function modalHtml(g) {
  if (!g.modal) return '';
  if (g.modal === 'help') return `<div id="modal"><div class="box">
    <h2>HOW TO TEND THE KILN</h2>
    <div class="helpgrid">
      <div><b>♨ Heat is the mechanic.</b> Attacks stoke +1 heat. At 3/6/9 heat (Warm/Hot/White-hot) every attack deals +2/+4/+7 — but ending your turn at 9+ heat burns you for heat−7. Vent cards cool the kiln.</div>
      <div><b>⚔ Intents are honest.</b> The badge over each enemy is exactly what it will do. The arena line totals incoming damage against your Block.</div>
      <div><b>▣ Block</b> absorbs damage, then resets each turn. <b>◆ Might</b> adds damage. <b>⬢ Plated</b> grants Block every turn. <b>✿ Thorns</b> answer attackers.</div>
      <div><b>☁ Ash</b> ticks at the start of the victim's turn, then fades by 1. <b>✧ Cracked</b> = +50% damage taken. <b>≈ Damp</b> = −25% damage dealt.</div>
      <div><b>Map:</b> 3 acts × 8 floors. Elites and bosses drop relics; draft 1 of 3 cards after every fight; rest to heal or refire (upgrade) a card; shops sell cards, relics, glazes and card removal.</div>
      <div><b>Keys:</b> 1–9 play a card at the targeted enemy · ←/→ change target · E end turn · D deck · H help · M mute · Esc close. Click cards and enemies with the mouse.</div>
      <div><b>Glazes</b> are one-shot potions (max 3). <b>Exhaust</b> cards leave the fight. Powers stay in effect all combat.</div>
      <div><b>Score</b> = floors×250 + kills×120 + gold + relics×400 + HP×10, live in the top bar. Same ?seed=N = same kiln, same map.</div>
    </div>
    <div class="choices"><button class="bigbtn" data-action="closemodal">Back to the fire</button></div>
  </div></div>`;
  const modes = { deck: 'YOUR DECK', remove: 'SMASH WHICH CARD?', upgrade: 'REFIRE WHICH CARD?' };
  const action = g.modal === 'remove' ? 'removecard' : g.modal === 'upgrade' ? 'upgradecard' : 'noop';
  return `<div id="modal"><div class="box">
    <h2>${modes[g.modal]} (${g.deck.length} cards)</h2>
    <div class="deckgrid">${g.deck.map((c, i) => cardHtml(c, {
      i, action, disabled: g.modal === 'upgrade' && c.upgraded,
    })).join('')}</div>
    <div class="choices"><button class="ghostbtn" data-action="closemodal">Close [Esc]</button></div>
  </div></div>`;
}

export function render(g) {
  const screens = {
    title: titleHtml, map: mapHtml, combat: combatHtml, reward: rewardHtml,
    shop: shopHtml, rest: restHtml, event: eventHtml, treasure: treasureHtml,
    over: (x) => endHtml(x, false), win: (x) => endHtml(x, true),
  };
  return hud(g) + `<div id="stage">${(screens[g.screen] || titleHtml)(g)}</div>` + modalHtml(g);
}
