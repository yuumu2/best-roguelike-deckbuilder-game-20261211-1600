export const beats = [
  { name: '湿潤', en: 'WETTING', detail: 'Mix effects +2', wet: 2 },
  { name: '定着', en: 'FIXING', detail: 'Standard pressure' },
  { name: '焼付', en: 'BAKING', detail: 'Enemy intents +3', danger: 3 },
  { name: '版洗', en: 'WASH', detail: 'No mixing · normal effects +2', wash: true }
];

export function beatAt(turn) {
  return beats[(turn - 1) % beats.length];
}
