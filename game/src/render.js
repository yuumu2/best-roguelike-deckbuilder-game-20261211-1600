import { inks, mixLabel } from './colors.js';
import { synergy } from './cards.js';
import { printPreview } from './combat.js';
import { nodeLabels, reachable } from './mapGen.js';
import { beats } from './pressCycle.js';
import { has } from './relics.js';
import { seeded } from './state.js';

const DARK = '#292621';
const PAPER = '#fffcf3';
const RED = '#a92d29';
const BLUE = '#24569d';
const GOLD = '#c99700';
const MUTED = '#605c50';
const W = 768, H = 480;
let ctx, hits, paper;

function rect(x, y, w, h, fill, stroke, line = 1) {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = line;
    ctx.strokeRect(x, y, w, h);
  }
}

function line(x, y, xx, yy, color = DARK, width = 1) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(xx, yy);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function text(label, x, y, size = 14, options = {}) {
  const { color = DARK, align = 'left', face = 'system-ui', weight = 800, maxWidth } = options;
  ctx.fillStyle = color;
  ctx.font = weight + ' ' + size + 'px ' + face;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  if (maxWidth) ctx.fillText(label, x, y, maxWidth);
  else ctx.fillText(label, x, y);
}

function center(label, x, y, size, color) {
  text(label, x, y, size, { align: 'center', color });
}

function poly(points, fill, width = 2) {
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (width) {
    ctx.strokeStyle = DARK;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

function dot(x, y, radius, fill, outline = 0) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (outline) {
    ctx.strokeStyle = DARK;
    ctx.lineWidth = outline;
    ctx.stroke();
  }
}

function registration(x, y) {
  line(x - 7, y, x + 7, y);
  line(x, y - 7, x, y + 7);
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  dot(x + 1.5, y + 1.5, 2, '#df7c5d');
  ctx.restore();
}

function texture() {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext('2d');
  const rng = seeded(9348);
  g.fillStyle = '#f2ead7';
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 13000; i++) {
    g.fillStyle = i % 3 ? 'rgba(92,64,29,.07)' : 'rgba(255,255,255,.48)';
    g.fillRect(rng() * W, rng() * H, 0.4 + rng() * 3, 0.45 + rng() * 0.65);
  }
  g.fillStyle = 'rgba(107,76,50,.14)';
  for (let x = 16; x < W - 10; x += 5) {
    for (let y = 14; y < H - 10; y += 5) {
      if (x < 35 || x > 733 || y < 26 || y > 442) g.fillRect(x, y, 1.1, 1.1);
    }
  }
  return canvas;
}

function frame() {
  paper ??= texture();
  ctx.drawImage(paper, 0, 0);
  rect(13, 13, 742, 454, null, '#9c8f77');
  [[13, 13], [755, 13], [13, 467], [755, 467]].forEach(([x, y]) => registration(x, y));
  [1, 2, 4].forEach((ink, index) => rect(35 + index * 16, 456, 15, 4, inks[ink].hex));
}

function hit(x, y, w, h, action) {
  hits.push({ x, y, w, h, ...action });
}

function button(label, x, y, w, h, action, primary = false) {
  rect(x + 3, y + 3, w, h, DARK);
  rect(x, y, w, h, primary ? RED : PAPER, DARK, 1.5);
  center(label, x + w / 2, y + h / 2 + 5, 14, primary ? PAPER : DARK);
  hit(x, y, w, h, action);
}

function heading(jp, en, note) {
  text(jp, 35, 48, 16, { color: RED });
  text(en, 34, 90, 38, { face: 'Georgia', weight: 900 });
  line(35, 103, 733, 103, DARK, 2);
  if (note) text(note, 36, 126, 14, { color: MUTED });
}

function hatch(x, y, w, h, color = '#594b40', spacing = 6) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  for (let t = -h; t < w; t += spacing) {
    line(x + t, y + h, x + t + h, y, color, 1);
  }
  ctx.restore();
}

function pressArt(x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  rect(-73, 70, 146, 15, DARK);
  rect(-62, -56, 124, 15, '#a23b2e', DARK, 4);
  for (const xx of [-61, 44]) {
    rect(xx, -40, 17, 109, '#7b4d3e', DARK, 4);
    hatch(xx + 2, -38, 13, 103, '#422c27');
  }
  rect(-37, 48, 74, 12, PAPER, DARK, 3);
  rect(-40, 32, 80, 13, '#b53d2d', DARK, 4);
  rect(-7, -69, 14, 99, '#5b554b', DARK, 3);
  hatch(-6, -38, 12, 64, DARK, 5);
  line(-40, -70, 40, -70, DARK, 6);
  dot(-42, -70, 6, RED, 2);
  dot(42, -70, 6, RED, 2);
  rect(-22, 49, 44, 10, '#e6af49');
  ctx.restore();
}

function title() {
  text('活版塔  /  THE LETTERPRESS TOWER', 36, 50, 15, { color: RED });
  line(36, 62, 730, 62, DARK, 2);
  text('OVERPRINT', 33, 144, 76, { face: 'Georgia', weight: 900 });
  text('大検閲官の活版塔', 40, 184, 26);
  text('Rewrite the censor’s orders in ink.', 41, 214, 17, { color: MUTED });
  button('PRESS START  /  はじめる', 40, 235, 249, 43, { type: 'start' }, true);
  pressArt(627, 181, 1.23);
  rect(34, 303, 699, 143, PAPER, DARK, 1.5);
  text('刷り方  /  HOW TO PLAY', 49, 326, 16, { color: RED });
  text('Click to play. Drag cards onto INTENT badges to overprint.', 49, 349, 15);
  text('Power converts part of an intent. Its remainder still fires on END TURN.', 49, 372, 14);
  const legend = [
    ['朱 + 藍 = 菫', 'Reflect + shield', 3],
    ['藍 + 黄 = 翠', 'Press + draw', 6],
    ['朱 + 黄 = 橙', 'Self-hit + splash', 5],
    ['3 inks = 漆黒', 'Erase + smudge', 7]
  ];
  legend.forEach(([formula, effect, ink], i) => {
    const x = 49 + i * 170;
    rect(x, 388, 4, 42, inks[ink].hex);
    text(formula, x + 11, 405, 15);
    text(effect, x + 11, 426, 14, { color: MUTED });
  });
}

const nodeX = node => 67 + node.fold * 90;
const nodeY = node => 261 + node.y;
const nodeColors = { battle: RED, elite: '#743d80', workshop: '#256752', boss: DARK };

function map(game) {
  const run = game.run;
  heading('丁付けマップ', 'THE EIGHT FOLDS', 'Choose a connected fold to climb the tower.');
  text('HP ' + run.hp + '/' + run.maxHp + ' · 鉛貨 / LEAD ' + run.coins, 733, 59, 14, { align: 'right' });
  text('RELICS ' + run.relics.length, 733, 80, 14, { align: 'right' });
  line(36, 377, 732, 377, '#aa9a7c');
  line(36, 261, 732, 261, 'rgba(120,93,59,.16)');
  for (const fold of run.map.slice(1)) {
    const x = nodeX(fold[0]) - 45;
    line(x, 143, x, 370, 'rgba(120,93,59,.16)');
  }
  for (const fold of run.map) {
    center(fold[0].fold === 7 ? 'BOSS' : String(fold[0].fold + 1).padStart(2, '0'), nodeX(fold[0]), 158, 14, MUTED);
    for (const node of fold) {
      for (const id of node.links) {
        const next = run.map[node.fold + 1].find(other => other.id === id);
        ctx.save();
        ctx.globalAlpha = 0.55;
        line(nodeX(node), nodeY(node), nodeX(next), nodeY(next), '#a89a7e', 2);
        ctx.restore();
      }
    }
  }
  run.route.slice(1).forEach((node, index) => {
    const previous = run.route[index];
    line(nodeX(previous), nodeY(previous), nodeX(node), nodeY(node), RED, 5);
  });
  const last = run.route.at(-1);
  for (const node of run.map.flat()) {
    const x = nodeX(node), y = nodeY(node);
    const open = reachable(run, node);
    const current = last === node;
    const visited = run.route.includes(node);
    if (current) dot(x, y, 31, PAPER);
    if (current || open) dot(x, y, 25, current ? '#d39d51' : PAPER, current ? 2 : 1);
    const future = !last || node.fold > last.fold;
    dot(x, y, 20, PAPER);
    ctx.save();
    if (!open && !visited && future) ctx.globalAlpha = 0.45;
    const fill = !open && !visited && !future ? '#b6a98e' : nodeColors[node.type];
    dot(x, y, 20, fill);
    ctx.restore();
    ctx.strokeStyle = DARK;
    ctx.lineWidth = 2;
    ctx.stroke();
    center(nodeLabels[node.type][2], x, y + 6, 19, PAPER);
    if (current) {
      rect(x - 20, y + 31, 40, 16, PAPER);
      center('YOU', x, y + 43, 14);
    } else if (node.type === 'boss') {
      center('BOSS', x, y + 43, 14);
    }
    if (open) hit(x - 26, y - 26, 52, 52, { type: 'node', node });
  }
  Object.entries(nodeLabels).forEach(([type, [jp, en, icon]], i) => {
    const x = 47 + i * 176;
    text(icon, x, 407, 20, { color: nodeColors[type] });
    text(en, x + 26, 406, 14);
    text(jp, x + 26, 428, 14, { color: MUTED });
  });
}

function paperStack(x, y, w, h, offset, fill, stroke) {
  for (let layer = 2; layer >= 0; layer--) {
    rect(x + layer * offset, y - layer * offset, w, h, fill, stroke);
  }
}

function emblem(card, x, y, radius) {
  const ink = inks[card.color];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(radius, radius);
  switch (card.effect) {
    case 'hit':
      poly([[-0.85, 0.65], [0.85, -0.8], [0.34, 0.65]], ink.hex, 0);
      break;
    case 'all':
    case 'orange':
      poly(Array.from({ length: 16 }, (_, i) => {
        const angle = i * Math.PI / 8;
        const point = i % 2 ? 0.33 : 1;
        return [Math.cos(angle) * point, Math.sin(angle) * point];
      }), ink.hex, 0);
      if (card.effect === 'orange') dot(0, 0, 0.17, PAPER);
      break;
    case 'soot':
      for (const [dx, dy, r] of [[0, -0.52, 0.32], [-0.56, 0.12, 0.27], [0.55, 0.18, 0.3], [0, 0.52, 0.34]]) {
        dot(dx, dy, r, ink.hex);
      }
      break;
    case 'block':
    case 'counter':
      poly([[-0.78, -0.75], [0.78, -0.75], [0.65, 0.33], [0, 0.9], [-0.65, 0.33]], ink.hex, 0);
      break;
    case 'draw':
    case 'lift':
      for (let i = 0; i < 3; i++) rect(-0.86 + i * 0.2, 0.48 - i * 0.43, 1.22, 0.23, ink.hex);
      if (card.effect === 'lift') {
        poly([[0.45, 0.62], [0.7, 0.62], [0.7, 0], [0.96, 0], [0.57, -0.62], [0.2, 0], [0.45, 0]], ink.hex, 0);
      }
      break;
    case 'press':
      dot(0, 0, 0.67, ink.hex);
      for (let i = 0; i < 6; i++) {
        rect(-0.19, -0.95, 0.38, 0.43, ink.hex);
        ctx.rotate(Math.PI / 3);
      }
      dot(0, 0, 0.22, PAPER);
      break;
    case 'rinse':
    case 'wash':
      for (const dy of [-0.27, 0.29]) {
        ctx.beginPath();
        ctx.moveTo(-0.9, dy);
        ctx.bezierCurveTo(-0.32, dy - 0.72, 0.32, dy + 0.72, 0.9, dy);
        ctx.strokeStyle = ink.hex;
        ctx.lineWidth = 0.16;
        ctx.stroke();
      }
      break;
    default:
      ctx.restore();
      center(ink.icon, x, y + radius / 2, radius * 1.6, ink.hex);
      return;
  }
  ctx.restore();
}

function cardFace(card, x, y, w, h, options = {}) {
  const ink = inks[card.color];
  const large = options.large;
  const bonus = card.power ? options.inkBonus : 0;
  const border = options.selected ? GOLD : DARK;
  const [effectName, effect] = card.en.split(' · ');
  const value = card.upgraded ? card.value - 2 : card.value;
  let jp = card.jp;
  let en = effect ?? effectName;
  if (card.upgraded && card.effect === 'rinse') {
    jp = jp.replace('1/2', card.value + '/' + (card.value + 1));
    en = en.replace('1-2', card.value + '-' + (card.value + 1));
  } else if (card.upgraded && value > 0) {
    jp = jp.replace(String(value), String(card.value));
    en = en.replace(String(value), String(card.value));
  }
  rect(x + 3, y + 4, w, h, '#a69a83');
  rect(x, y, w, h, PAPER, border, options.selected ? 3 : 1.5);
  rect(x + 1, y + 1, w - 2, 25, ink.hex);
  line(x + 1, y + 26, x + w - 1, y + 26);
  if (card.color === 0) rect(x + 3, y + 3, w - 6, h - 6, null, DARK);
  const darkInk = card.color === 0 || card.color === 4;
  text(ink.icon + ' ' + ink.name, x + 7, y + 18, 14, { color: darkInk ? DARK : PAPER });
  dot(x + w - 15, y + 13, 9, PAPER, 1);
  center(card.cost, x + w - 15, y + 18, 14);
  text(card.name + (card.upgraded ? '+' : ''), x + 7, y + 44, 14, { maxWidth: w - 14 });
  emblem(card, large ? x + w / 2 : x + w - 13, y + (large ? 76 : 57), large ? 20 : 9);
  text(jp, x + 7, y + (large ? 113 : 61), large ? 15 : 13,
    { weight: 800, maxWidth: w - (large ? 14 : 33) });
  text(en, x + 7, y + (large ? 131 : 77), large ? 13 : 11,
    { color: MUTED, maxWidth: w - 14 });
  if (large) {
    text(card.rarity.toUpperCase(), x + 7, y + 150, 12, { color: card.rarity === 'rare' ? RED : MUTED });
  }
  const power = 'OVERPRINT ' + card.power + (bonus > 0 ? ' → ' + (card.power + bonus) : '');
  text(power, x + 7, y + h - 9, large ? 14 : 11, { maxWidth: w - 14 });
}

function foeArt(enemy, x, y) {
  const art = enemy.art;
  const boss = art === 'boss';
  const shield = art === 'shield';
  ctx.save();
  ctx.translate(x, y);
  if (boss) ctx.scale(1.22, 1.05);
  const width = shield ? 37 : 31;
  poly([[-width, 30], [-width - 5, -2], [-23, -25], [23, -25], [width + 5, -2], [width, 30]], enemy.color, 3);
  hatch(-width + 5, 3, (width - 5) * 2, 24, '#2f2928', 5);
  const heads = {
    blade: [[-20, -7], [-19, -43], [26, -47], [15, -6]],
    shield: [[-26, -34], [0, -49], [26, -34], [20, -8], [0, 1], [-20, -8]],
    horns: [[-25, -42], [-9, -33], [9, -33], [25, -42], [19, -4], [-19, -4]],
    flame: [[-23, -11], [-26, -28], [-9, -23], [1, -48], [24, -27], [20, -9]],
    tower: [[-23, -7], [-23, -42], [-11, -42], [-11, -32], [11, -32], [11, -42], [23, -42], [23, -7]],
    boss: [[-28, -43], [-13, -35], [0, -52], [13, -35], [28, -43], [24, -8], [0, 3], [-24, -8]]
  };
  poly(heads[art], art === 'flame' ? '#d98246' : '#e7d7ad', 3);
  rect(-14, -21, 28, 6, DARK);
  rect(-10, -20, 5, 2, enemy.enraged ? '#ff3929' : PAPER);
  rect(5, -20, 5, 2, enemy.enraged ? '#ff3929' : PAPER);
  if (boss || shield) {
    dot(0, 15, 10, enemy.enraged ? RED : PAPER, 3);
    line(-4, 11, 4, 19);
    line(4, 11, -4, 19);
  }
  ctx.restore();
}

export function locate(target) {
  return target < 0 ? { x: 111, y: 235 } : { x: 290 + target * 158, y: 194 };
}

const BADGE_Y = 96, BADGE_W = 136, BADGE_H = 56;

function inkChip(mask, x, y, ghost = false) {
  const ink = inks[mask];
  rect(x, y, 23, 22, ink.hex, DARK);
  center(ink.icon, x + 11.5, y + 16, 14, mask === 0 || mask === 4 ? DARK : PAPER);
  if (ghost) {
    hatch(x + 1, y + 1, 21, 20, 'rgba(255,252,243,.55)', 4);
    line(x + 1, y + 21, x + 22, y + 1, DARK, 2);
  }
}

function badge(enemy, i, x, y, selected) {
  const { intent } = enemy;
  const left = x - BADGE_W / 2;
  rect(left, y, BADGE_W, BADGE_H, PAPER, selected ? GOLD : DARK, selected ? 3 : 1.5);
  text('INTENT', left + 6, y + 15, 12);
  text(intent.name, left + BADGE_W - 6, y + 15, 11, { align: 'right', color: MUTED, maxWidth: 80 });
  if (intent.deep) {
    inkChip(intent.mask, left + 7, y + 25);
    text('DEEP', left + 35, y + 40, 10, { color: MUTED });
  } else if (intent.mask !== intent.original) {
    inkChip(intent.original, left + 7, y + 25, true);
    center('→', left + 39, y + 41, 14);
    inkChip(intent.mask, left + 48, y + 25);
  } else {
    inkChip(intent.mask, left + 7, y + 25);
  }
  rect(left + 77, y + 22, 52, 28, '#fff', DARK);
  text(intent.left, left + 81, y + 42, 18, { maxWidth: 23 });
  text('LEFT', left + 126, y + 41, 11, { align: 'right', color: MUTED, maxWidth: 22 });
  hit(left, y, BADGE_W, BADGE_H, { type: 'enemy', index: i });
}

function battle(game) {
  const b = game.battle;
  const run = game.run;
  rect(26, 23, 716, 62, PAPER, DARK, 1.5);
  rect(26, 23, 6, 62, RED);
  text('HP ' + run.hp + '/' + run.maxHp, 42, 48, 18);
  rect(42, 60, 118, 9, '#d6cbb6');
  rect(42, 60, 118 * run.hp / run.maxHp, 9, RED);
  text('鉛貨 / LEAD ' + run.coins, 169, 62, 13, { maxWidth: 73 });
  line(244, 31, 244, 76, '#c3b69b');
  text('金属活字 / RELICS', 251, 45, 14);
  const relicLabel = run.relics.map(relic => relic.en + ' · ' + relic.short).join('  /  ') || '—';
  text(relicLabel, 251, 68, 13, { maxWidth: 188 });
  if (run.relics.length) hit(247, 25, 196, 56, { type: 'relics' });
  rect(446, 29, 288, 49, '#ede1c9', DARK);
  beats.forEach((beat, index) => {
    const x = 449 + index * 70;
    if (beat === b.beat) rect(x, 32, 70, 26, '#f7ebcc', DARK);
    center(beat.name, x + 35, 43, 11);
    center(beat.en, x + 35, 54, 9);
  });
  const detail = b.beat.wash ? 'Normal +2 · draw or wash · no mix' : b.beat.detail;
  text(b.beat.name + ' / ' + b.beat.en + ' · ' + detail, 453, 73, 13, { color: MUTED, maxWidth: 275 });
  const inkBonus = b.beat.wet && has(run, 'wet') ? 3 : 0;

  line(33, 267, 734, 267, '#aa9676', 1);
  hatch(35, 269, 698, 12, '#b6a584', 7);
  pressArt(110, 203, 0.62);
  poly([[167, 259], [169, 232], [181, 222], [197, 230], [205, 258]], '#37536a', 3);
  hatch(174, 235, 22, 20, '#29363c', 5);
  dot(183, 216, 10, '#d4a578', 2);
  poly([[169, 213], [177, 201], [190, 202], [198, 213]], '#3b4144', 2);
  rect(57, 249, 106, 25, PAPER, DARK);
  center('SHIELD ' + b.block, 110, 267, 14);
  for (const [i, enemy] of b.enemies.entries()) {
    const x = locate(i).x;
    if (enemy.hp <= 0) {
      center('✕', x, 213, 35, '#ad9b7f');
    } else {
      foeArt(enemy, x, 208);
      badge(enemy, i, x, BADGE_Y, game.previewTarget === i || game.hover?.type === 'enemy' && game.hover.index === i);
      hit(x - 55, 152, 110, 91, { type: 'enemy', index: i });
    }
    rect(x - 76, 245, 152, 35, PAPER, DARK);
    const status = [enemy.enraged && 'ENRAGED', enemy.block && '▣ ' + enemy.block].filter(Boolean).join(' · ');
    text(enemy.en + '  ·  ' + enemy.hp + ' / ' + enemy.maxHp + ' HP', x, status ? 259 : 267, 13,
      { align: 'center', maxWidth: 144, color: enemy.hp > 0 ? DARK : MUTED });
    if (status) center(status, x, 274, 11, MUTED);
  }

  rect(23, 312, 722, 136, '#e5d9c0', DARK, 1.5);
  dot(63, 358, 33, DARK, 2);
  dot(63, 358, 27, PAPER, 1);
  center('PRESS', 63, 352, 14);
  center(b.press + '/' + b.maxPress, 63, 378, 20, BLUE);
  for (const [i, [label, count]] of [['DRAW', b.draw.length], ['DISC', b.disc.length]].entries()) {
    const x = 30 + i * 63;
    paperStack(x + 16, 402, 17, 9, 2, PAPER, DARK);
    center(label, x + 26, 425, 12);
    center(i === 0 && b.queuedSmudges ? count + '+' + b.queuedSmudges : count, x + 26, 442, 17);
  }

  const hand = b.hand;
  const spacing = Math.min(99, 377 / Math.max(1, hand.length - 1));
  const start = 155 + (472 - (hand.length - 1) * spacing - 93) / 2;
  const focus = game.drag?.index ?? (game.hover?.type === 'card' ? game.hover.index : game.selected);
  const drawCard = (card, i) => {
    const x = start + spacing * i;
    const y = focus === i ? 322 : 333;
    cardFace(card, x, y, 93, 103, { selected: game.selected === i, inkBonus });
  };
  hand.forEach((card, index) => {
    if (focus !== index) drawCard(card, index);
    const y = focus === index ? 322 : 333;
    hit(start + spacing * index, y, 93, 103, { type: 'card', index, powerY: y + 84 });
  });
  if (hand[focus] && !game.drag) {
    drawCard(hand[focus], focus);
    // Register the raised strip separately so overlapping cards can still be selected.
    hit(start + spacing * focus, 322, 93, 11, { type: 'card', index: focus, powerY: 406 });
  }
  button('END TURN', 644, 351, 91, 48, { type: 'end' }, true);
  center('TURN ' + b.turn, 689, 423, 14, MUTED);
  const focused = hand[focus];
  const tip = game.hint || (focused
    ? focused.jp + (focused.upgraded ? ' (+2)' : '') + '  /  ' + focused.en + '  /  Click OVERPRINT to select'
    : 'Click to play on the leftmost foe. Drag onto an INTENT to overprint.');
  rect(33, 285, 702, 21, PAPER);
  text(tip, 40, 301, 14, { color: game.hint ? RED : DARK, maxWidth: 687 });
  if (game.drag && focused) dragPreview(game, focused, inkBonus);
  if (game.hover?.type === 'relics') {
    rect(250, 83, 423, 13 + run.relics.length * 23, PAPER, DARK, 2);
    run.relics.forEach((relic, i) => text(relic.en + ' · ' + relic.detail, 260, 104 + i * 23, 14));
  }
}

function dragPreview(game, card, inkBonus) {
  const { drag, battle: b, previewTarget } = game;
  const cardTop = drag.y - 31;
  const enemy = b.enemies[previewTarget];
  const preview = printPreview(b, card, enemy);
  if (preview) {
    const x = locate(previewTarget).x;
    const right = x + 84 + 210 <= 742;
    const side = right ? 1 : -1;
    const bx = right ? x + 84 : x - 84 - 210;
    const by = BADGE_Y;
    const edge = x + side * BADGE_W / 2;
    const mid = by + BADGE_H / 2;
    const bend = edge + side * 10;
    const color = inks[preview.mask].hex;
    rect(x - BADGE_W / 2 - 3, by - 3, BADGE_W + 6, BADGE_H + 6, null, color);
    ctx.beginPath();
    ctx.moveTo(drag.x, cardTop);
    ctx.quadraticCurveTo(bend, Math.max(cardTop, by + 82), bend, by + 78);
    ctx.quadraticCurveTo(bend, mid, edge, mid);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
    poly([[edge, mid], [edge + side * 7, mid - 4], [edge + side * 7, mid + 4]], color, 0);
    const { parts } = preview;
    const formula = parts.deep ? '濃刷 / DEEP PRINT' : parts.blank ? '白紙 / BLANK'
      : inks[enemy.intent.mask].name + '+' + inks[preview.color].name + '='
        + inks[preview.mask].name + ' ' + mixLabel[preview.mask];
    const ink = preview.wetBonus > 0
      ? 'INK ' + preview.basePower + ' +' + preview.wetBonus + ' WET TYPE = ' + preview.power
      : 'INK ' + preview.power;
    let breakdown;
    if (parts.deep) breakdown = 'DEEP PRINT · -40%';
    else if (parts.blank) breakdown = 'COPIES LAST INK';
    else if (parts.erased) breakdown = 'ERASED · SMUDGE +1';
    else if (preview.mask === 3) breakdown = 'REFLECT ' + parts.reflect + ' · SHIELD ' + parts.shield;
    else if (preview.mask === 6) breakdown = 'VOID ' + parts.voided + ' · PRESS +' + parts.pressGain + ' · DRAW ' + parts.drawGain;
    else breakdown = 'SELF-HIT ' + parts.selfHit + ' · SPLASH ' + parts.splash;
    const cost = preview.cost ? preview.cost + ' PRESS' : 'FREE';
    rect(bx, by, 210, 78, PAPER, color, 2);
    text(formula, bx + 8, by + 19, 14);
    text(ink, bx + 8, by + 41, 12);
    text(breakdown + ' · ' + preview.left + ' LEFT · ' + cost, bx + 8, by + 63, 11, { maxWidth: 194 });
  }
  cardFace(card, drag.x - 46, cardTop, 93, 103, { selected: true, inkBonus });
}

function reward(game) {
  const run = game.run;
  heading('戦利品', 'CHOOSE A PRINT', game.newRelic
    ? '金属活字  /  ' + game.newRelic.en + ' acquired. ' + game.newRelic.detail
    : 'Add one card to the deck for the next fold.');
  text('HP ' + run.hp + '/' + run.maxHp + ' · LEAD ' + run.coins,
    733, 48, 14, { align: 'right' });
  const colors = { REVERSAL: 3, REFLUX: 6, RUNAWAY: 5, ERASURE: 7, SMUDGE: 7, 'COPIES LAST INK': 0 };
  game.reward.forEach((card, index) => {
    const x = 71 + index * 220;
    cardFace(card, x, 153, 178, 177, { large: true });
    rect(x, 340, 178, 31, PAPER, '#a79171');
    const chips = synergy(card).split(' / ');
    ctx.font = '800 11px system-ui';
    const widths = chips.map(chip => ctx.measureText(chip).width + 13);
    const gap = 8;
    let chipX = x + (178 - widths.reduce((sum, width) => sum + width, 0) - gap * (chips.length - 1)) / 2;
    chips.forEach((chip, i) => {
      const color = colors[chip];
      dot(chipX + 4, 355, 4, inks[color].hex, color === 0 ? 1 : 0);
      text(chip, chipX + 13, 359, 11);
      chipX += widths[i] + gap;
    });
    button('TAKE CARD', x, 378, 178, 32, { type: 'reward', index }, true);
    hit(x, 153, 178, 216, { type: 'reward', index });
  });
  button('SKIP  /  +15 鉛貨', 284, 428, 200, 29, { type: 'reward', index: -1 });
}

function workshop(game) {
  const run = game.run, shop = game.shop;
  const offers = [
    ['repair', '修復', 'REPAIR', 'Restore 35% max HP'],
    ['upgrade', '版木強化', 'UPGRADE', '+2 effect and print power'],
    ['recolor', '再着色', 'RECOLOR', 'Change a card’s ink']
  ];
  heading('製本工房', 'THE WORKSHOP', 'HP ' + run.hp + '/' + run.maxHp + '    ·    鉛貨 ' + run.coins);
  if (shop.index !== null && shop.mode === 'recolor') {
    const card = run.deck[shop.index];
    text(card.name + '  /  Choose an ink', 42, 164, 17);
    [1, 2, 4, 0].filter(color => color !== card.color).forEach((color, i) => {
      button(inks[color].icon + '  ' + inks[color].name, 43 + i * 182, 187, 159, 48,
        { type: 'shopApply', action: 'recolor', index: shop.index, color });
    });
  } else if (shop.mode) {
    text('Choose a card to ' + shop.mode + '.', 43, 156, 16);
    run.deck.forEach((card, index) => {
      if (shop.mode === 'upgrade' && card.upgraded) return;
      button(inks[card.color].icon + ' ' + card.name + (card.upgraded ? '+' : ''),
        42 + index % 4 * 173, 174 + Math.floor(index / 4) * 44, 157, 35,
        { type: 'shopCard', index });
    });
  } else if (shop.used < 2 && (!shop.used || run.coins >= 30)) {
    text(shop.used ? 'One extra service costs 30 鉛貨.' : 'Choose one free service.', 43, 163, 16);
    offers.forEach(([id, jp, en, detail], i) => {
      const x = 43 + i * 230;
      rect(x, 187, 205, 135, PAPER, DARK, 1.5);
      text(jp, x + 12, 216, 18, { color: RED });
      text(en, x + 12, 243, 19);
      text(detail, x + 12, 272, 14);
      button(shop.used ? 'BUY / 30' : 'CHOOSE', x + 11, 280, 180, 31, { type: 'shopOffer', action: id }, true);
    });
  } else {
    text('Service complete. The next fold awaits.', 43, 174, 17);
  }
  if (shop.mode) button('BACK', 43, 408, 125, 33, { type: 'shopBack' });
  else if (shop.used) button('RETURN TO FOLIO', 479, 408, 246, 33, { type: 'map' });
}

function result(game) {
  const win = game.screen === 'victory';
  const run = game.run;
  heading(win ? '出版完了' : '絶版', win ? 'VICTORY' : 'DEFEAT',
    win ? 'The last seal breaks. Your edition goes to press.' : 'The edition ends at fold ' + run.route.length + ' of 8.');
  text('丁付け  /  ROUTE', 39, 153, 16, { color: RED });
  run.route.forEach((node, index) => {
    const x = 41 + index * 87;
    if (index) line(x - 22, 179, x, 179, RED, 3);
    rect(x, 164, 66, 31, nodeColors[node.type], DARK);
    center((index + 1) + '  ' + nodeLabels[node.type][2], x + 33, 186, 16, PAPER);
  });
  text('版の束  /  FINAL DECK  ·  ' + run.deck.length + ' CARDS', 39, 218, 16, { color: RED });
  const groups = new Map();
  for (const card of run.deck) {
    const key = card.id + ':' + Boolean(card.upgraded);
    if (!groups.has(key)) groups.set(key, { card, count: 0, colors: new Map() });
    const group = groups.get(key);
    group.count++;
    group.colors.set(card.color, (group.colors.get(card.color) ?? 0) + 1);
  }
  [...groups.values()].forEach(({ card, count, colors }, index) => {
    const x = 39 + index % 3 * 231;
    const y = 227 + Math.floor(index / 3) * 22;
    rect(x, y, 224, 20, PAPER, '#9d8f75');
    let inkY = y;
    for (const [color, copies] of colors) {
      const height = 20 * copies / count;
      rect(x, inkY, 5, height, inks[color].hex);
      inkY += height;
    }
    if (colors.has(0)) rect(x + 3, y + 3, 218, 14, null, DARK);
    const name = card.name + (card.upgraded ? '+' : '') + ' / ' + card.en.split(' · ')[0];
    text(name + ' ×' + count + ' · COST ' + card.cost, x + 9, y + 14, 12, { maxWidth: 208 });
  });
  const debriefY = Math.max(350, 227 + Math.ceil(groups.size / 3) * 22 + 13);
  const relicLines = run.relics.length ? run.relics.map(relic => relic.en + ': ' + relic.detail) : [''];
  relicLines.forEach((detail, i) => {
    text('金属活字 / RELICS —' + (detail ? ' ' + detail : ''), 39 + i % 2 * 348,
      debriefY + Math.floor(i / 2) * 17, 12, { maxWidth: 338 });
  });
  if (win) text('BOSS — 大検閲官《黒印の裁定者》 / THE BLACK SEAL · CLEARED', 39, 412, 13);
  const { turns = 0, mixes = 0 } = run.stats ?? {};
  text('RUN — TURNS ' + turns + ' · FINAL HP ' + run.hp + '/' + run.maxHp + ' · OVERPRINT MIXES ' + mixes,
    39, 440, 13, { maxWidth: 432 });
  button(win ? 'PLAY AGAIN  /  再版' : 'RETRY  /  再挑戦', 481, 420, 243, 31, { type: 'start' }, true);
}

export function render(context, game) {
  ctx = context;
  hits = [];
  frame();
  const screens = { title, map, battle, reward, workshop, victory: result, defeat: result };
  screens[game.screen](game);
  return hits;
}
