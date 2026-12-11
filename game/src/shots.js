import { cards, rewardCards } from './cards.js';
import { startBattle } from './combat.js';
import { foes, nextIntent } from './enemies.js';
import { relics } from './relics.js';
import { beatAt } from './pressCycle.js';

function route(run, count) {
  for (const fold of run.map.slice(0, count)) {
    const previous = run.route.at(-1);
    run.route.push(fold.find(node => !previous || previous.links.includes(node.id)));
  }
}

export function applyShot(game, shot) {
  const run = game.run;
  if (!['battle', 'map', 'reward', 'victory'].includes(shot)) return;
  game.static = true;
  game.screen = shot;
  run.hp = 37;
  run.coins = 30;
  run.relics.push(relics[1]);
  route(run, shot === 'victory' ? 8 : 4);
  if (shot === 'battle') {
    const b = game.battle = startBattle(run, run.route.at(-1));
    b.turn = 5;
    b.beat = beatAt(5);
    const copies = ids => ids.map(id => ({ ...cards.find(card => card.id === id) }));
    run.deck = copies(['cut', 'cut', 'cut', 'heavy', 'guard', 'guard', 'guard',
      'proof', 'flash', 'blank', 'rinse', 'sheet', 'charge']);
    b.hand = copies(['cut', 'guard', 'flash', 'proof', 'blank']);
    b.draw = copies(['heavy', 'guard', 'sheet']);
    b.disc = copies(['cut', 'cut', 'guard', 'rinse', 'charge']);
    b.press = 2;
    b.block = 5;
    b.enemies = [
      { ...foes.cutter, id: 'cutter', hp: 18, maxHp: 22, strength: 0, block: 0, enraged: false },
      { ...foes.bailiff, id: 'bailiff', hp: 21, maxHp: 27, strength: 2, block: 0, enraged: false }
    ];
    for (const enemy of b.enemies) enemy.intent = nextIntent(enemy, 5, 0);
    game.drag = { index: 1, x: 650, y: 210 };
    game.previewTarget = 1;
  } else if (shot === 'reward') {
    game.reward = rewardCards(run.rng, true);
    game.newRelic = relics[1];
  } else if (shot === 'victory') {
    run.deck.push(...rewardCards(run.rng, true));
    run.stats = { turns: 23, mixes: 9 };
  }
}
