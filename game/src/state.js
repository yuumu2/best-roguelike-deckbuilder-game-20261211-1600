import { startingDeck } from './cards.js';
import { generateMap } from './mapGen.js';

export function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(list, rng) {
  const result = [...list];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(rng() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

export function newRun(seed) {
  const rng = seeded(seed);
  return {
    seed, rng, hp: 50, maxHp: 50, coins: 0, deck: startingDeck(),
    relics: [], map: generateMap(rng), route: [],
    stats: { turns: 0, mixes: 0 }
  };
}
