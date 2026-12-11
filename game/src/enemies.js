const attack = (value, name = '攻撃 / STRIKE') => ({ mask: 1, value, effect: 'attack', name });
const guard = value => ({ mask: 2, value, effect: 'guard', name: '防御 / PLATE UP' });
const rally = value => ({ mask: 4, value, effect: 'rally', name: '強化 / INK SURGE' });
const burn = value => ({ mask: 5, value, effect: 'attack', name: '焚書 / BURN' });

export const foes = {
  cutter: { name: '紙断ち', en: 'PAPER CUTTER', hp: 22, art: 'blade', color: '#b54c38',
    pattern: [attack(8), guard(5), attack(10)] },
  bailiff: { name: '藍の番人', en: 'BLUE BAILIFF', hp: 27, art: 'shield', color: '#355a87',
    pattern: [guard(6), attack(10), rally(2)] },
  imp: { name: '黄刷りの小鬼', en: 'INK IMP', hp: 19, art: 'horns', color: '#b48129',
    pattern: [rally(2), attack(8), attack(7)] },
  burner: { name: '焚書係', en: 'BOOK BURNER', hp: 26, art: 'flame', color: '#b35d33',
    pattern: [burn(11), guard(5), attack(10)] },
  censor: { name: '特装検閲官', en: 'IRON CENSOR', hp: 41, art: 'tower', color: '#515566',
    pattern: [attack(12), guard(9), attack(14), rally(3)] },
  boss: { name: '大検閲官《黒印の裁定者》', en: 'THE BLACK SEAL', hp: 105, art: 'boss', color: '#353039',
    pattern: [burn(15), attack(14), guard(11), burn(17), rally(3)] }
};

export function formation(node, rng) {
  const stage = node.fold;
  const normal = stage < 2
    ? [['cutter', 'imp'], ['bailiff', 'cutter']]
    : [['burner', 'imp'], ['bailiff', 'burner'], ['cutter', 'censor']];
  const elite = [['censor', 'burner'], ['censor', 'bailiff']];
  const pool = node.type === 'elite' ? elite : normal;
  const ids = node.type === 'boss' ? ['boss'] : pool[Math.floor(rng() * pool.length)];
  return ids.map(id => {
    const foe = foes[id];
    const maxHp = foe.hp + (id === 'boss' ? 0 : Math.floor(stage / 2) * 2);
    return { ...foe, id, maxHp, hp: maxHp, block: 0, strength: 0, enraged: false };
  });
}

export function nextIntent(enemy, turn, bonus) {
  const pattern = enemy.pattern[(turn - 1) % enemy.pattern.length];
  const left = pattern.value + bonus + (pattern.effect === 'attack' ? enemy.strength : 0)
    + (enemy.enraged ? 4 : 0);
  return { ...pattern, original: pattern.mask, left, initial: left, deep: false };
}
