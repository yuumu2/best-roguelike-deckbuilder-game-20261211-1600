export const relics = [
  { id: 'free', name: '空押し', en: 'FREE PROOF', short: 'first overprint free', detail: 'First overprint is free each battle.' },
  { id: 'wet', name: '湿式活字', en: 'WET TYPE', short: '+3 INK on WETTING', detail: 'Wetting grants +3 print power.' },
  { id: 'press', name: '増圧歯車', en: 'EXTRA GEAR', short: '+1 max PRESS', detail: '+1 max PRESS. Start battles with a smudge.' },
  { id: 'wash', name: '洗い布', en: 'WASH CLOTH', short: 'wash a smudge, draw 1', detail: 'Draw 1 when you remove a smudge.' }
];

export const has = (run, id) => run.relics.some(relic => relic.id === id);

export function grantRelic(run) {
  const available = relics.filter(relic => !has(run, relic.id));
  const relic = available[Math.floor(run.rng() * available.length)];
  if (relic) run.relics.push(relic);
  return relic;
}
