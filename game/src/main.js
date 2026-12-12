// KILNBOUND boot: keyboard + mouse, screen routing, screenshot staging.
import { Game } from './world.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { beep } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || Math.floor(Math.random() * 900000) + 1000;
const g = new Game(seed);
g.muted = false;
g.modal = null;
if (params.get('shot')) stageShot(g, params.get('shot'));

const app = document.getElementById('app');
const status = document.getElementById('status');
function draw() {
  app.innerHTML = render(g);
  status.textContent = g.log[0] || 'KILNBOUND';
}
draw();

function act(action, i) {
  const before = g.screen;
  switch (action) {
    case 'start': {
      const asc = Number(document.getElementById('ascension')?.value || 0);
      const sd = Number(document.getElementById('seed')?.value || seed);
      g.seed = sd; g.rng = undefined;
      const fresh = new Game(sd);
      Object.assign(g, fresh);
      g.muted = false; g.modal = null;
      g.newRun(i, asc);
      beep('win', g.muted);
      break;
    }
    case 'title': g.screen = 'title'; g.char = null; break;
    case 'again': g.newRun(g.charIdx, g.ascension); beep('win', g.muted); break;
    case 'travel': { const [r, c] = String(i).split(',').map(Number); if (g.travel(r, c)) beep('click', g.muted); break; }
    case 'target': g.targetIdx = i; beep('click', g.muted); break;
    case 'play': if (g.playCard(i, g.targetIdx)) beep('play', g.muted); break;
    case 'glaze': if (g.useGlaze(i, g.targetIdx)) beep('gold', g.muted); break;
    case 'endturn': g.endTurn(); beep(g.screen === 'over' ? 'lose' : 'hit', g.muted); break;
    case 'reward': g.takeRewardCard(i); beep('gold', g.muted); break;
    case 'buycard': if (g.buyShopCard(i)) beep('gold', g.muted); break;
    case 'buyrelic': if (g.buyShopRelic()) beep('gold', g.muted); break;
    case 'buyglaze': if (g.buyShopGlaze()) beep('gold', g.muted); break;
    case 'removemode': g.modal = 'remove'; break;
    case 'removecard': if (g.shopRemove(i)) g.modal = null; break;
    case 'restheal': g.restHeal(); beep('win', g.muted); break;
    case 'upgrademode': g.modal = 'upgrade'; break;
    case 'upgradecard': if (g.restUpgrade(i)) { g.modal = null; beep('gold', g.muted); } break;
    case 'event': g.chooseEvent(i); beep('click', g.muted); break;
    case 'treasure': g.takeTreasure(); beep('gold', g.muted); break;
    case 'leave': g.advanceAfterNode(); break;
    case 'deck': if (g.char) g.modal = 'deck'; break;
    case 'help': g.modal = 'help'; break;
    case 'closemodal': g.modal = null; break;
    case 'mute': g.muted = !g.muted; break;
    default: break;
  }
  if (before === 'combat' && g.screen === 'reward') beep('win', g.muted);
  if (g.screen === 'win') beep('win', g.muted);
  draw();
}

app.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const raw = el.dataset.i;
  act(el.dataset.action, raw === undefined || raw === '' ? 0 : (raw.includes(',') ? raw : Number(raw)));
});

document.addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  if (k === 'escape') { g.modal = null; draw(); return; }
  if (k === 'm') { act('mute'); return; }
  if (k === 'h') { act('help'); return; }
  if (k === 'd') { act('deck'); return; }
  if (g.modal) return;
  if (g.screen === 'combat') {
    if (k === 'e' || k === ' ') { ev.preventDefault(); act('endturn'); }
    else if (/^[1-9]$/.test(k)) act('play', Number(k) - 1);
    else if (k === 'arrowright' || k === 'arrowleft') {
      const alive = g.enemies.map((e, j) => (e.hp > 0 ? j : -1)).filter((j) => j >= 0);
      const pos = alive.indexOf(g.targetIdx);
      g.targetIdx = alive[(pos + (k === 'arrowright' ? 1 : alive.length - 1)) % alive.length];
      draw();
    }
  } else if (g.screen === 'reward' && /^[1-9]$/.test(k)) act('reward', Number(k) - 1);
  else if (g.screen === 'map' && /^[1-9]$/.test(k)) {
    const opts = g.reachable();
    const pick = opts[Number(k) - 1];
    if (pick) act('travel', `${pick.row},${pick.col}`);
  }
});
