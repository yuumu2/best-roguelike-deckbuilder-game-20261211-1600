export const RED = 1, BLUE = 2, YELLOW = 4, WHITE = 0;
export const inks = {
  0: { name: '白紙', hex: '#fffaf0', icon: '○' },
  1: { name: '朱', hex: '#d1392c', icon: '▲' },
  2: { name: '藍', hex: '#24569d', icon: '■' },
  4: { name: '黄', hex: '#e4aa16', icon: '◆' },
  3: { name: '菫', hex: '#7B3FA0', icon: '⛨' },
  6: { name: '翠', hex: '#1F9D68', icon: '⟳' },
  5: { name: '橙', hex: '#F06A1A', icon: '✷' },
  7: { name: '漆黒', hex: '#191919', icon: '✕' }
};
export const mixLabel = { 3: 'REVERSAL', 5: 'RUNAWAY', 6: 'REFLUX', 7: 'ERASURE' };

export function conversion(intent, color, power) {
  const mask = intent.mask | color;
  const amount = Math.min(power, intent.left);
  if (!color) return { mask, amount, left: intent.left - amount, type: 'blank' };
  if (mask === intent.mask) {
    const left = intent.deep ? intent.left : Math.floor(intent.left * 0.6);
    return { mask, amount: intent.left - left, left, type: 'deep' };
  }
  return { mask, amount, left: mask === 7 ? 0 : intent.left - amount, type: 'mix' };
}
