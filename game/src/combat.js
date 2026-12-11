import { smudge } from './cards.js';
import { conversion } from './colors.js';
import { formation, nextIntent } from './enemies.js';
import { has } from './relics.js';
import { beatAt } from './pressCycle.js';
import { shuffle } from './state.js';

export function startBattle(run, node) {
  const battle = {
    run, node, enemies: formation(node, run.rng), draw: shuffle(run.deck, run.rng),
    disc: [], hand: [], events: [], turn: 0, block: 0, lastInk: 0, freeUsed: false,
    maxPress: 3 + Number(has(run, 'press')), outcome: '', washed: 0, queuedSmudges: 0
  };
  if (has(run, 'press')) battle.draw.push(smudge);
  nextTurn(battle);
  return battle;
}

function emit(b, kind, target, value, color) {
  b.events.push({ kind, target, value, color });
}

function draw(b, count) {
  while (count-- > 0) {
    if (!b.draw.length) {
      b.draw = shuffle(b.disc, b.run.rng);
      b.disc = [];
    }
    if (!b.draw.length) break;
    b.hand.push(b.draw.pop());
  }
}

function removeSmudge(b, index) {
  if (index < 0) return false;
  b.hand.splice(index, 1);
  b.washed++;
  if (has(b.run, 'wash')) draw(b, 1);
  return true;
}

function nextTurn(b) {
  b.turn++;
  (b.run.stats ??= { turns: 0, mixes: 0 }).turns++;
  b.beat = beatAt(b.turn);
  b.press = b.maxPress;
  b.block = 0;
  for (const enemy of b.enemies) {
    if (enemy.hp > 0) enemy.intent = nextIntent(enemy, b.turn, b.beat.danger ?? 0);
  }
  // Reserve erasure smudges for the next opening hand, above ordinary draws.
  const scheduled = b.queuedSmudges;
  b.queuedSmudges = 0;
  for (let index = 0; index < scheduled; index++) b.draw.push(smudge);
  draw(b, 5);
  if (b.beat.wash && !removeSmudge(b, b.hand.indexOf(smudge))) draw(b, 1);
}

function damage(b, enemy, amount, direct = false) {
  if (!enemy || enemy.hp <= 0) return;
  const blocked = direct ? 0 : Math.min(enemy.block, amount);
  enemy.block -= blocked;
  enemy.hp = Math.max(0, enemy.hp - amount + blocked);
  emit(b, 'damage', b.enemies.indexOf(enemy), blocked === amount ? 'BLOCK' : '-' + (amount - blocked), enemy.color);
  if (enemy.id === 'boss' && !enemy.enraged && enemy.hp > 0 && enemy.hp * 2 <= enemy.maxHp) {
    enemy.enraged = true;
    emit(b, 'damage', b.enemies.indexOf(enemy), 'ENRAGED', '#d1392c');
  }
}

function checkOutcome(b) {
  if (b.run.hp <= 0) b.outcome = 'defeat';
  else if (b.enemies.every(enemy => enemy.hp <= 0)) b.outcome = 'win';
}

function printParts(result, wet) {
  if (result.type === 'deep') return { deep: true };
  if (result.type === 'blank') return { blank: true };
  const { mask, amount } = result;
  if (mask === 3) {
    const half = Math.floor(amount / 2) + wet;
    return { reflect: half, shield: half };
  }
  if (mask === 6) return { voided: amount, pressGain: 1 + wet, drawGain: 1 + wet };
  if (mask === 5) return { selfHit: Math.max(6, amount) + wet, splash: 3 + wet };
  return { erased: true };
}

export function printPreview(b, card, enemy) {
  if (!card || card === smudge || !enemy || enemy.hp <= 0 || b.beat.wash || !enemy.intent.left) return null;
  const color = card.color || b.lastInk;
  const basePower = card.power;
  const wetBonus = b.beat.wet && has(b.run, 'wet') ? 3 : 0;
  const power = basePower + wetBonus;
  const cost = !b.freeUsed && has(b.run, 'free') ? 0 : card.cost;
  const result = conversion(enemy.intent, color, power);
  return { ...result, color, cost, basePower, wetBonus, power, parts: printParts(result, b.beat.wet ?? 0) };
}

export function overprint(b, index, target) {
  const card = b.hand[index];
  const enemy = b.enemies[target];
  const result = printPreview(b, card, enemy);
  if (b.outcome || !result || !result.amount || b.press < result.cost) return false;
  if (result.type === 'mix' || result.type === 'deep') {
    (b.run.stats ??= { turns: 0, mixes: 0 }).mixes++;
  }
  const oldMask = enemy.intent.mask;
  b.press -= result.cost;
  b.freeUsed = true;
  b.disc.push(...b.hand.splice(index, 1));
  b.lastInk = result.color;
  enemy.intent.mask = result.mask;
  enemy.intent.left = result.left;
  const parts = result.parts;
  emit(b, 'stamp', target, result.type === 'deep' ? '濃刷' : 'OVERPRINT', result.mask);
  if (result.type === 'deep') enemy.intent.deep = true;
  // Only the converted portion resolves here. End turn always uses the original effect.
  if (result.type === 'mix' && result.mask !== oldMask) {
    if (result.mask === 3) {
      damage(b, enemy, parts.reflect, true);
      b.block += parts.shield;
    } else if (result.mask === 6) {
      enemy.block = 0;
      b.press += parts.pressGain;
      draw(b, parts.drawGain);
    } else if (result.mask === 5) {
      damage(b, enemy, parts.selfHit, true);
      b.enemies.filter(other => other !== enemy).forEach(other => damage(b, other, parts.splash, true));
    } else if (result.mask === 7) {
      b.queuedSmudges++;
    }
  }
  checkOutcome(b);
  return true;
}

export function normalPlay(b, index) {
  const card = b.hand[index];
  if (!card || b.outcome || b.press < card.cost) return false;
  b.press -= card.cost;
  if (card === smudge) {
    removeSmudge(b, index);
    return true;
  }

  b.disc.push(...b.hand.splice(index, 1));
  b.lastInk = card.color || b.lastInk;
  const bonus = b.beat.wash ? 2 : 0;
  const value = card.value + bonus;
  // Normal targeted attacks always hit the leftmost living enemy.
  const target = b.enemies.find(enemy => enemy.hp > 0);
  switch (card.effect) {
    case 'hit': damage(b, target, value); break;
    case 'all': b.enemies.forEach(enemy => damage(b, enemy, value)); break;
    case 'orange': damage(b, target, value + (target.intent.mask === 5 ? 5 : 0)); break;
    case 'soot': {
      const count = [...b.hand, ...b.draw, ...b.disc].filter(item => item === smudge).length
        + b.washed + b.queuedSmudges;
      damage(b, target, value + count * 4);
      break;
    }
    case 'block': b.block += value; break;
    case 'counter': b.block += value + (b.enemies.some(enemy => enemy.intent.mask === 3) ? 5 : 0); break;
    case 'draw': draw(b, value); break;
    case 'press': b.press += value; break;
    case 'lift': b.block += value; draw(b, 1 + bonus); break;
    case 'rinse': draw(b, value + Number(removeSmudge(b, b.hand.indexOf(smudge)))); break;
  }
  checkOutcome(b);
  return true;
}

export function endTurn(b) {
  if (b.outcome) return;
  for (const enemy of b.enemies) {
    const intent = enemy.intent;
    if (enemy.hp <= 0) continue;
    // Guard protects through the player's turn and expires before the enemy acts again.
    enemy.block = 0;
    if (!intent.left) continue;
    if (intent.effect === 'attack') {
      const blocked = Math.min(b.block, intent.left);
      b.block -= blocked;
      const loss = intent.left - blocked;
      b.run.hp = Math.max(0, b.run.hp - loss);
      if (loss) emit(b, 'damage', -1, '-' + loss, '#d1392c');
    } else if (intent.effect === 'guard') {
      enemy.block += intent.left;
    } else if (intent.effect === 'rally') {
      enemy.strength += intent.left;
    }
  }

  // Smudges cost HP while held, then discard with the rest of the hand.
  const smudges = b.hand.filter(card => card === smudge).length;
  b.run.hp = Math.max(0, b.run.hp - smudges * 2);
  b.disc.push(...b.hand);
  b.hand = [];
  checkOutcome(b);
  if (!b.outcome) nextTurn(b);
}
