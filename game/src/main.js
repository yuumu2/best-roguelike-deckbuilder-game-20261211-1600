import { sound } from './audio.js';
import { rewardCards } from './cards.js';
import { endTurn, normalPlay, overprint, startBattle } from './combat.js';
import { bindInput } from './input.js';
import { reachable, workshopAction } from './mapGen.js';
import { grantRelic } from './relics.js';
import { locate, render } from './render.js';
import { applyShot } from './shots.js';
import { newRun, seeded } from './state.js';
import { drawEffects, particles } from './vfx.js';

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seedParam = params.get('seed');
const explicitSeed = seedParam?.trim() ? Number(seedParam) : NaN;
const seed = Number.isFinite(explicitSeed) ? explicitSeed : (params.has('shot') ? 927 : Date.now() >>> 0);
const game = { screen: 'title', run: newRun(seed), effects: [] };
const fxRng = seeded(game.run.seed ^ 47836);
applyShot(game, shot);

function clearSelection() {
  game.selected = null;
  game.hint = '';
}

function go(screen) {
  game.screen = screen;
  game.hover = null;
  game.drag = null;
  clearSelection();
}

function settle() {
  const { battle, run } = game;
  game.effects.push(...particles(battle.events.splice(0), locate, fxRng));
  if (battle.outcome === 'defeat') return go('defeat');
  if (battle.outcome !== 'win') return;
  sound('win');
  if (battle.node.type === 'boss') return go('victory');
  const elite = battle.node.type === 'elite';
  run.coins += elite ? 15 : 7;
  game.newRelic = elite ? grantRelic(run) : null;
  game.reward = rewardCards(run.rng, elite);
  go('reward');
}

function battleAction(action) {
  const b = game.battle;
  if (action.type === 'deselect') {
    clearSelection();
  } else if (action.type === 'card') {
    if (action.select) {
      game.selected = action.index;
      game.hint = 'Choose an INTENT badge to overprint.  ·  Esc to cancel';
      return;
    }
    if (!normalPlay(b, action.index)) {
      game.hint = 'Not enough PRESS.';
      return;
    }
    clearSelection();
    sound('paper');
    settle();
  } else if (action.type === 'print' || (action.type === 'enemy' && game.selected != null)) {
    const index = action.type === 'print' ? action.index : game.selected;
    const target = action.type === 'print' ? action.target : action.index;
    if (!overprint(b, index, target)) {
      game.hint = b.beat.wash
        ? '版洗 / WASH · Play cards normally this turn.'
        : 'That overprint cannot convert this intent at your current PRESS.';
      return;
    }
    clearSelection();
    sound('stamp');
    settle();
  } else if (action.type === 'end') {
    clearSelection();
    endTurn(b);
    sound('paper');
    settle();
  }
}

function shopAction(action) {
  const { run, shop } = game;
  if (action.type === 'map' && shop.used) {
    go('map');
  } else if (action.type === 'shopBack') {
    if (shop.index != null) shop.index = null;
    else shop.mode = '';
  } else if (action.type === 'shopOffer') {
    if (action.action === 'repair') workshopAction(run, shop, 'repair');
    else shop.mode = action.action;
  } else if (action.type === 'shopCard') {
    if (shop.mode === 'upgrade') workshopAction(run, shop, 'upgrade', action.index);
    else shop.index = action.index;
  } else if (action.type === 'shopApply') {
    workshopAction(run, shop, action.action, action.index, action.color);
  }
}

function dispatch(action) {
  const { run, screen } = game;
  if (action.type === 'start') {
    game.run = newRun(seed);
    game.effects = [];
    go('map');
    sound('paper');
  } else if (action.type === 'node' && screen === 'map' && reachable(run, action.node)) {
    const { node } = action;
    run.route.push(node);
    if (node.type === 'workshop') {
      game.shop = { used: 0, mode: '', index: null };
      go('workshop');
    } else {
      game.battle = startBattle(run, node);
      game.effects = [];
      go('battle');
    }
    sound('paper');
  } else if (action.type === 'reward' && screen === 'reward') {
    if (action.index < 0) run.coins += 15;
    else run.deck.push(game.reward[action.index]);
    go('map');
  } else if (screen === 'battle') {
    battleAction(action);
  } else if (screen === 'workshop') {
    shopAction(action);
  }
}

bindInput(canvas, game, dispatch);
let previous;
function frame(time) {
  const dt = Math.min(0.05, (time - (previous ?? time)) / 1000);
  previous = time;
  game.hits = render(ctx, game);
  if (game.screen === 'battle') game.effects = drawEffects(ctx, game.effects, dt);
  if (!game.static) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
