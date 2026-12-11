import { RED, BLUE, YELLOW, WHITE } from './colors.js';

function card(id, name, color, cost, power, effect, value, jp, en, rarity = 'common') {
  return { id, name, color, cost, power, effect, value, jp, en, rarity };
}

export const cards = [
  card('cut', '朱の裁断', RED, 1, 6, 'hit', 7, '敵に7損傷', 'CUT · damage 7'),
  card('heavy', '鉄の圧板', RED, 2, 9, 'hit', 14, '敵に14損傷', 'PLATEN · damage 14'),
  card('spark', '火花の版', RED, 0, 4, 'hit', 3, '敵に3損傷', 'SPARK · damage 3'),
  card('scatter', '散らし朱', RED, 1, 6, 'all', 4, '全敵に4損傷', 'SPLASH · damage 4 to all'),
  card('ember', '残火', RED, 1, 7, 'orange', 6, '6損傷・橙なら+5', 'EMBER · damage 6, orange +5', 'rare'),
  card('soot', '煤の刃', RED, 2, 9, 'soot', 10, '10損傷・染み毎+4', 'SOOT · damage 10, +4 per smudge', 'rare'),
  card('guard', '藍の盾', BLUE, 1, 6, 'block', 7, '盾を7得る', 'GUARD · block 7'),
  card('wall', '藍の壁', BLUE, 2, 9, 'block', 14, '盾を14得る', 'WALL · block 14'),
  card('veil', '薄藍', BLUE, 0, 4, 'block', 3, '盾を3得る', 'VEIL · block 3'),
  card('proof', '試し刷り', BLUE, 1, 6, 'draw', 2, 'カードを2枚引く', 'PROOF · draw 2'),
  card('mirror', '鏡の版木', BLUE, 1, 7, 'counter', 6, '盾6・菫なら+5', 'MIRROR · block 6, violet +5', 'rare'),
  card('rinse', '染み抜き', BLUE, 1, 7, 'rinse', 1, '染み除去・引く1/2', 'RINSE · wash smudge, draw 1-2', 'rare'),
  card('charge', '黄の歯車', YELLOW, 0, 4, 'press', 1, '圧を1得る', 'GEAR · press +1'),
  card('flash', '閃黄', YELLOW, 1, 7, 'hit', 8, '敵に8損傷', 'FLASH · damage 8'),
  card('flare', '黄炎', YELLOW, 2, 10, 'all', 9, '全敵に9損傷', 'FLARE · damage 9 to all', 'rare'),
  card('lift', '紙送り', YELLOW, 1, 6, 'lift', 5, '盾5・1枚引く', 'FEED · block 5, draw 1'),
  card('blank', '余白', WHITE, 0, 4, 'draw', 1, 'カードを1枚引く', 'MARGIN · draw 1, copies ink'),
  card('sheet', '白紙の印', WHITE, 1, 7, 'hit', 9, '敵に9損傷', 'SHEET · damage 9, copies ink', 'rare')
];

export const smudge = {
  id: 'smudge', name: '黒染み', color: 7, cost: 1, power: 0,
  effect: 'wash', value: 0, jp: '手札でターン終了時 −2 HP', en: 'Click to wash · end turn −2 HP'
};

const byId = Object.fromEntries(cards.map(entry => [entry.id, entry]));

export function startingDeck() {
  return ['cut', 'cut', 'cut', 'heavy', 'guard', 'guard', 'guard', 'proof', 'flash', 'blank']
    .map(id => ({ ...byId[id] }));
}

export function rewardCards(rng, elite) {
  const pool = [...cards];
  const reward = [];
  while (reward.length < 3) {
    const choices = elite && reward.length < 2 ? pool.filter(c => c.rarity === 'rare') : pool;
    const pick = choices[Math.floor(rng() * choices.length)];
    pool.splice(pool.indexOf(pick), 1);
    reward.push({ ...pick });
  }
  return reward;
}

export function synergy(card) {
  if (['soot', 'rinse'].includes(card.id)) return 'ERASURE / SMUDGE';
  if (card.color === RED) return 'RUNAWAY / REVERSAL';
  if (card.color === BLUE) return 'REVERSAL / REFLUX';
  if (card.color === YELLOW) return 'RUNAWAY / REFLUX';
  return 'COPIES LAST INK';
}
