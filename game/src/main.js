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
const explicitSeed = params.has('seed') ? Number(params.get('seed')) >>> 0 : null;
const shot = params.get('shot');
const seed = () => explicitSeed ?? (shot ? 927 : Date.now() >>> 0);
const game = { screen: 'title', run: newRun(seed()), effects: [] };
const fxRng = seeded(game.run.seed ^ 47836);
applyShot(game, shot);

function go(screen) {
  Object.assign(game, { screen, hover: null, selected: undefined, hint: '', drag: null });
}

function settle() {
  const b = game.battle;
  game.effects.push(...particles(b.events.splice(0), locate, fxRng));
  if (b.outcome === 'defeat') go('defeat');
  if (b.outcome !== 'win') return;
  sound('win');
  if (b.node.type === 'boss') {
    go('victory');
    return;
  }
  const elite = b.node.type === 'elite';
  game.run.coins += elite ? 15 : 7;
  game.newRelic = elite ? grantRelic(game.run) : null;
  game.reward = rewardCards(game.run.rng, elite);
  go('reward');
}

function dispatch(action) {
  const run = game.run;
  const b = game.battle;
  if (action.type === 'start') {
    game.run = newRun(seed());
    game.effects = [];
    go('map');
    sound('paper');
  } else if (action.type === 'node' && game.screen === 'map' && reachable(run, action.node)) {
    const node = action.node;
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
  } else if (action.type === 'reward') {
    if (action.index < 0) run.coins += 15;
    else run.deck.push(game.reward[action.index]);
    go('map');
  } else if (game.screen === 'battle') {
    battleAction(action, b);
  } else if (game.screen === 'workshop') {
    shopAction(action, run);
  }
}

function battleAction(action, b) {
  if (action.type === 'deselect') {
    game.selected = undefined;
    game.hint = '';
  } else if (action.type === 'card' && action.select) {
    game.selected = action.index;
    game.hint = 'Choose an INTENT badge to overprint.  ·  Esc to cancel';
  } else if (action.type === 'card') {
    if (!normalPlay(b, action.index)) {
      game.hint = 'Not enough PRESS.';
      return;
    }
    game.selected = undefined;
    game.hint = '';
    sound('paper');
    settle();
  } else if (action.type === 'print' || action.type === 'enemy' && game.selected !== undefined) {
    const index = action.type === 'print' ? action.index : game.selected;
    const target = action.type === 'print' ? action.target : action.index;
    if (!overprint(b, index, target)) {
      game.hint = b.beat.wash ? '版洗 / WASH · Play cards normally this turn.' : 'That overprint cannot convert this intent at your current PRESS.';
      return;
    }
    game.selected = undefined;
    game.hint = '';
    sound('stamp');
    settle();
  } else if (action.type === 'end') {
    game.selected = undefined;
    game.hint = '';
    endTurn(b);
    sound('paper');
    settle();
  }
}

function shopAction(action, run) {
  const shop = game.shop;
  if (action.type === 'map' && shop.used) go('map');
  if (action.type === 'shopBack') {
    if (shop.index !== null) shop.index = null;
    else shop.mode = '';
  }
  if (action.type === 'shopOffer') {
    if (action.action === 'repair') workshopAction(run, shop, 'repair');
    else shop.mode = action.action;
  }
  if (action.type === 'shopCard') {
    if (shop.mode === 'upgrade') workshopAction(run, shop, shop.mode, action.index);
    else shop.index = action.index;
  }
  if (action.type === 'shopApply') workshopAction(run, shop, action.action, action.index, action.color);
}

bindInput(canvas, game, dispatch);
let last = 0;
function frame(time) {
  game.hits = render(ctx, game);
  if (game.screen === 'battle') game.effects = drawEffects(ctx, game.effects, Math.min(0.05, (time - last) / 1000));
  last = time;
  if (!game.static) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
