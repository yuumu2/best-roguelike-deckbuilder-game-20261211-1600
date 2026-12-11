export const nodeLabels = {
  battle: ['印刷戦', 'BATTLE', '刃'],
  elite: ['特装戦', 'ELITE', '◆'],
  workshop: ['製本工房', 'WORKSHOP', '✚'],
  boss: ['最終検閲', 'BOSS', '✕']
};

export function generateMap(rng) {
  const map = Array.from({ length: 8 }, (_, fold) => {
    const types = fold === 7 ? ['boss'] : fold === 0 ? ['battle', 'battle']
      : fold === 2 || fold === 5 ? ['battle', 'workshop', 'elite']
      : fold === 4 || fold === 6 ? ['elite', 'workshop'] : ['battle', 'elite'];
    if (rng() < 0.5) types.reverse();
    return types.map((type, lane) => ({
      id: fold + '-' + lane, fold, lane, type, y: (lane - (types.length - 1) / 2) * 78, links: []
    }));
  });
  for (let fold = 0; fold < map.length - 1; fold++) {
    for (const node of map[fold]) {
      const next = [...map[fold + 1]].sort((a, b) => Math.abs(a.y - node.y) - Math.abs(b.y - node.y));
      node.links = next.slice(0, 2).map(other => other.id);
    }
  }
  return map;
}

export function reachable(run, node) {
  const previous = run.route.at(-1);
  return previous ? previous.links.includes(node.id) : node.fold === 0;
}

export function workshopAction(run, shop, action, index, color) {
  if (shop.used >= 2 || (shop.used === 1 && run.coins < 30)) return false;
  const card = run.deck[index];
  if (action === 'repair') {
    run.hp = Math.min(run.maxHp, run.hp + Math.ceil(run.maxHp * 0.35));
  } else if (action === 'upgrade' && card && !card.upgraded) {
    Object.assign(card, { upgraded: true, value: card.value + 2, power: Math.min(10, card.power + 2) });
  } else if (action === 'recolor' && card && [1, 2, 4, 0].includes(color) && color !== card.color) {
    card.color = color;
  } else return false;
  if (shop.used === 1) run.coins -= 30;
  shop.used++;
  shop.mode = '';
  shop.index = null;
  return true;
}
