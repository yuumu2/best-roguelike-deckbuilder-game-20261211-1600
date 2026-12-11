import { inks, mixLabel } from './colors.js';
import { synergy } from './cards.js';
import { printPreview } from './combat.js';
import { nodeLabels, reachable } from './mapGen.js';
import { beats } from './pressCycle.js';
import { has } from './relics.js';
import { seeded } from './state.js';

const DARK = '#292621', PAPER = '#fffcf3', RED = '#a92d29';
const BLUE = '#24569d', GOLD = '#c99700', MUTED = '#605c50';
const W = 768, H = 480;
const BADGE_Y = 96, BADGE_W = 136, BADGE_H = 56;
const nodeColors = { battle: RED, elite: '#743d80', workshop: '#256752', boss: DARK };
let ctx, hits, paper;

function rect(x, y, w, h, fill, stroke, lineWidth = 1) {
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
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

function text(label, x, y, size, options = {}) {
  const { color = DARK, align = 'left', face = 'system-ui', weight = 800, maxWidth } = options;
  ctx.font = `${weight} ${size}px ${face}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color;
  if (maxWidth === undefined) ctx.fillText(label, x, y);
  else ctx.fillText(label, x, y, maxWidth);
}

function center(label, x, y, size, color) {
  text(label, x, y, size, { align: 'center', color });
}

function poly(points, fill, strokeWidth = 2) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (strokeWidth) {
    ctx.strokeStyle = DARK;
    ctx.lineWidth = strokeWidth;
    ctx.stroke();
  }
}

function dot(x, y, radius, fill, outlineWidth = 0) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, 2 * Math.PI);
  ctx.fillStyle = fill;
  ctx.fill();
  if (outlineWidth) {
    ctx.strokeStyle = DARK;
    ctx.lineWidth = outlineWidth;
    ctx.stroke();
  }
}

function registration(x, y) {
  line(x - 7, y, x + 7, y);
  line(x, y - 7, x, y + 7);
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  dot(x + 1.5, y + 1.5, 2, inks[5].hex);
  ctx.restore();
}

function hatch(x, y, w, h, color, spacing) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  for (let offset = 0; offset < w + h; offset += spacing) {
    line(x + offset - h, y + h, x + offset, y, color);
  }
  ctx.restore();
}

function hit(x, y, w, h, action) {
  hits.push({ x, y, w, h, ...action });
}

function makePaper() {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const texture = canvas.getContext('2d');
  texture.fillStyle = '#f2ead7';
  texture.fillRect(0, 0, W, H);
  const rng = seeded(9348);
  for (let i = 0; i < 13000; i++) {
    texture.fillStyle = rng() < 2 / 3 ? 'rgba(92,64,29,.07)' : 'rgba(255,255,255,.48)';
    texture.fillRect(rng() * W, rng() * H, rng() * 3, rng() * 1.1);
  }
  texture.fillStyle = 'rgba(107,76,50,.14)';
  for (let y = 0; y < H; y += 5) {
    for (let x = 0; x < W; x += 5) {
      if (x < 35 || x > 733 || y < 26 || y > 442) texture.fillRect(x, y, 1.1, 1.1);
    }
  }
  return canvas;
}

function frame() {
  paper ??= makePaper();
  ctx.drawImage(paper, 0, 0);
  rect(13, 13, 742, 454, null, '#9c8f77');
  registration(13, 13);
  registration(755, 13);
  registration(13, 467);
  registration(755, 467);
  [1, 2, 4].forEach((mask, i) => rect(35 + i * 16, 456, 15, 4, inks[mask].hex));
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

function pressArt(x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const wood = '#99734a';
  rect(-72, 61, 144, 15, wood, DARK, 3);
  rect(-60, 50, 120, 11, '#bb9159', DARK, 2);
  for (const postX of [-57, 43]) {
    rect(postX, -45, 14, 95, wood, DARK, 3);
    hatch(postX + 2, -43, 10, 91, '#674b34', 6);
  }
  rect(-65, -54, 130, 16, RED, DARK, 3);
  poly([[-34, 26], [34, 26], [43, 47], [-42, 47]], PAPER);
  line(-24, 35, 23, 35, '#a79171');
  rect(-42, 17, 84, 11, RED, DARK, 3);
  rect(-9, -70, 18, 87, '#c2a371', DARK, 3);
  hatch(-7, -68, 14, 82, '#674b34', 6);
  rect(-35, -74, 70, 8, wood, DARK, 2);
  dot(-36, -70, 7, RED, 2);
  dot(36, -70, 7, RED, 2);
  rect(-17, 63, 34, 9, GOLD, DARK);
  ctx.restore();
}

function title() {
  text('活版塔  /  THE LETTERPRESS TOWER', 36, 50, 15, { color: RED });
  line(36, 62, 730, 62, DARK, 2);
  text('OVERPRINT', 33, 144, 76, { face: 'Georgia', weight: 900 });
  text('大検閲官の活版塔', 40, 184, 26);
  text("Rewrite the censor's orders in ink.", 41, 214, 17, { color: MUTED });
  button('PRESS START  /  はじめる', 40, 235, 249, 43, { type: 'start' }, true);
  pressArt(627, 181, 1.23);
  rect(34, 303, 699, 143, PAPER, DARK);
  text('刷り方  /  HOW TO PLAY', 49, 326, 16, { color: RED });
  text('Click to play. Drag cards onto INTENT badges to overprint.', 49, 349, 15);
  text('Power converts part of an intent. Its remainder still fires on END TURN.', 49, 372, 14);
  const mixes = [
    ['朱 + 藍 = 菫', 'Reflect + shield', 3],
    ['藍 + 黄 = 翠', 'Press + draw', 6],
    ['朱 + 黄 = 橙', 'Self-hit + splash', 5],
    ['3 inks = 漆黒', 'Erase + smudge', 7]
  ];
  mixes.forEach(([formula, effect, mask], i) => {
    const x = 49 + i * 170;
    rect(x, 388, 4, 42, inks[mask].hex);
    text(formula, x + 11, 405, 15);
    text(effect, x + 11, 426, 14, { color: MUTED });
  });
}

const nodeX = node => 67 + node.fold * 90;
const nodeY = node => 261 + node.y;

function map({ run }) {
  heading('丁付けマップ', 'THE EIGHT FOLDS', 'Choose a connected fold to climb the tower.');
  text(`HP ${run.hp}/${run.maxHp} · 鉛貨 / LEAD ${run.coins}`, 733, 59, 14, { align: 'right' });
  text(`RELICS ${run.relics.length}`, 733, 80, 14, { align: 'right' });
  line(36, 377, 732, 377, '#aa9a7c');
  const grid = 'rgba(120,93,59,.16)';
  line(36, 261, 732, 261, grid);
  run.map.forEach((fold, i) => {
    const x = nodeX(fold[0]);
    if (i) line(x - 45, 143, x - 45, 370, grid);
    center(i === 7 ? 'BOSS' : String(i + 1).padStart(2, '0'), x, 158, 14, MUTED);
  });

  ctx.save();
  ctx.globalAlpha = 0.55;
  run.map.forEach((fold, i) => {
    for (const node of fold) {
      for (const id of node.links) {
        const next = run.map[i + 1].find(other => other.id === id);
        line(nodeX(node), nodeY(node), nodeX(next), nodeY(next), '#a89a7e', 2);
      }
    }
  });
  ctx.restore();
  for (let i = 1; i < run.route.length; i++) {
    const previous = run.route[i - 1], node = run.route[i];
    line(nodeX(previous), nodeY(previous), nodeX(node), nodeY(node), RED, 5);
  }

  const current = run.route.at(-1);
  for (const node of run.map.flat()) {
    const x = nodeX(node), y = nodeY(node);
    const active = node.id === current?.id;
    const open = reachable(run, node);
    const visited = run.route.some(step => step.id === node.id);
    const past = node.fold <= (current?.fold ?? -1);
    if (active) dot(x, y, 31, PAPER);
    if (active || open) dot(x, y, 25, active ? '#d39d51' : PAPER, active ? 2 : 1);
    ctx.save();
    if (!open && !visited && !past) ctx.globalAlpha = 0.45;
    dot(x, y, 20, !open && !visited && past ? '#b6a98e' : nodeColors[node.type], 2);
    center(nodeLabels[node.type][2], x, y + 6, 19, PAPER);
    ctx.restore();
    if (active) {
      rect(x - 20, y + 31, 40, 16, PAPER);
      center('YOU', x, y + 43, 14);
    } else if (node.type === 'boss') {
      center('BOSS', x, y + 43, 14);
    }
    if (open) hit(x - 26, y - 26, 52, 52, { type: 'node', node });
  }

  Object.entries(nodeLabels).forEach(([type, [jp, en, glyph]], i) => {
    const x = 47 + i * 176;
    text(glyph, x, 407, 20, { color: nodeColors[type] });
    text(en, x + 26, 406, 14);
    text(jp, x + 26, 428, 14, { color: MUTED });
  });
}

function emblem(card, x, y, radius) {
  const ink = inks[card.color];
  const fill = ink.hex;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(radius, radius);
  switch (card.effect) {
    case 'hit':
      poly([[-0.86, 0.75], [0.17, -0.9], [0.84, 0.49]], fill, 0.1);
      break;
    case 'all':
    case 'orange': {
      const points = Array.from({ length: 16 }, (_, i) => {
        const angle = i * Math.PI / 8 - Math.PI / 2;
        const r = i % 2 ? 0.47 : 0.95;
        return [Math.cos(angle) * r, Math.sin(angle) * r];
      });
      poly(points, fill, 0.08);
      if (card.effect === 'orange') dot(0, 0, 0.25, PAPER, 0.07);
      break;
    }
    case 'soot':
      for (const [bx, by, r] of [[-0.37, -0.21, 0.47], [0.3, -0.37, 0.37], [0.35, 0.29, 0.48], [-0.33, 0.44, 0.32]]) {
        dot(bx, by, r, fill, 0.06);
      }
      break;
    case 'block':
    case 'counter':
      poly([[-0.71, -0.66], [0.71, -0.66], [0.62, 0.23], [0, 0.87], [-0.62, 0.23]], fill, 0.1);
      break;
    case 'draw':
    case 'lift':
      for (let i = 0; i < 3; i++) rect(-0.82 + i * 0.12, -0.6 + i * 0.41, 1.4, 0.3, fill, DARK, 0.08);
      if (card.effect === 'lift') {
        poly([[0.25, 0.72], [0.25, -0.1], [-0.05, -0.1], [0.46, -0.67], [0.94, -0.1], [0.65, -0.1], [0.65, 0.72]], PAPER, 0.07);
      }
      break;
    case 'press':
      dot(0, 0, 0.68, fill, 0.09);
      for (let i = 0; i < 6; i++) {
        rect(-0.16, -0.91, 0.32, 0.28, fill, DARK, 0.07);
        ctx.rotate(Math.PI / 3);
      }
      dot(0, 0, 0.23, PAPER, 0.08);
      break;
    case 'rinse':
    case 'wash':
      ctx.strokeStyle = fill;
      ctx.lineWidth = 0.23;
      for (const y of [-0.28, 0.28]) {
        ctx.beginPath();
        ctx.moveTo(-0.83, y);
        ctx.bezierCurveTo(-0.3, y - 0.67, 0.25, y + 0.62, 0.83, y);
        ctx.stroke();
      }
      break;
    default:
      center(ink.icon, 0, 0.47, 1.5, fill);
  }
  ctx.restore();
}

function effectText(card) {
  let jp = card.jp, en = card.en;
  if (card.upgraded && card.effect === 'rinse') {
    jp = jp.replace('1/2', `${card.value}/${card.value + 1}`);
    en = en.replace('1-2', `${card.value}-${card.value + 1}`);
  } else if (card.upgraded) {
    const base = new RegExp(`(?<!\\d)${card.value - 2}(?!\\d)`);
    jp = jp.replace(base, String(card.value));
    en = en.replace(base, String(card.value));
  }
  return { jp, en, description: en.split(' · ')[1] ?? en };
}

function inkText(mask) {
  return mask === 0 || mask === 4 ? DARK : PAPER;
}

function cardFace(card, x, y, w, h, { large, selected, inkBonus = 0 } = {}) {
  const ink = inks[card.color];
  const { jp, description } = effectText(card);
  rect(x + 3, y + 4, w, h, '#a69a83');
  rect(x, y, w, h, PAPER, selected ? GOLD : DARK, selected ? 3 : 1.5);
  rect(x + 1, y + 1, w - 2, 25, ink.hex);
  line(x + 1, y + 26, x + w - 1, y + 26);
  if (!card.color) rect(x + 3, y + 3, w - 6, h - 6, null, DARK);
  text(`${ink.icon} ${ink.name}`, x + 7, y + 18, 14, { color: inkText(card.color) });
  dot(x + w - 15, y + 13, 9, PAPER, 1);
  center(card.cost, x + w - 15, y + 18, 14);
  text(card.name + (card.upgraded ? '+' : ''), x + 7, y + 44, 14, { maxWidth: w - 14 });
  emblem(card, x + (large ? w / 2 : w - 13), y + (large ? 76 : 57), large ? 20 : 9);
  text(jp, x + 7, y + (large ? 113 : 61), large ? 15 : 13, { maxWidth: w - (large ? 14 : 33) });
  text(description, x + 7, y + (large ? 131 : 77), large ? 13 : 11, { color: MUTED, maxWidth: w - 14 });
  if (large && card.rarity) {
    text(card.rarity.toUpperCase(), x + 7, y + 150, 12, { color: card.rarity === 'rare' ? RED : MUTED });
  }
  const bonus = inkBonus > 0 ? ` → ${card.power + inkBonus}` : '';
  text(`OVERPRINT ${card.power}${bonus}`, x + 7, y + h - 9, large ? 14 : 11, { maxWidth: w - 14 });
}

const heads = {
  blade: [[-26, -32], [-15, -55], [33, -50], [24, -31], [14, -19], [-20, -19]],
  shield: [[-29, -32], [-24, -48], [-12, -55], [12, -55], [25, -47], [29, -32], [18, -19], [-18, -19]],
  horns: [[-30, -51], [-12, -43], [13, -43], [30, -54], [24, -26], [14, -19], [-14, -19], [-25, -26]],
  flame: [[-26, -27], [-27, -48], [-14, -42], [-6, -63], [3, -52], [9, -47], [18, -59], [26, -38], [19, -19], [-16, -19]],
  tower: [[-27, -51], [-18, -51], [-18, -42], [-7, -42], [-7, -51], [7, -51], [7, -42], [18, -42], [18, -51], [27, -51], [22, -19], [-22, -19]],
  boss: [[-29, -54], [-13, -45], [0, -60], [13, -45], [29, -54], [23, -26], [15, -18], [-15, -18], [-23, -26]]
};

function foeArt(enemy, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (enemy.art === 'boss') ctx.scale(1.22, 1.05);
  const width = enemy.art === 'shield' ? 44 : 36;
  const body = [[-width, 31], [-width + 3, -6], [-22, -22], [22, -22], [width - 3, -6], [width, 31], [19, 36], [-19, 36]];
  poly(body, enemy.color, 3);
  ctx.save();
  ctx.clip();
  hatch(-width, 7, width * 2, 29, 'rgba(41,38,33,.45)', 6);
  ctx.restore();
  poly(heads[enemy.art], enemy.art === 'flame' ? '#d98246' : '#e7d7ad', 3);
  rect(-18, -35, 36, 9, DARK);
  const eyes = enemy.enraged ? '#ff3929' : PAPER;
  rect(-12, -32, 7, 3, eyes);
  rect(5, -32, 7, 3, eyes);
  if (enemy.art === 'shield' || enemy.art === 'boss') {
    dot(0, 9, 15, enemy.enraged ? RED : PAPER, 2);
    line(-6, 3, 6, 15, DARK, 2);
    line(-6, 15, 6, 3, DARK, 2);
  }
  ctx.restore();
}

export function locate(target) {
  return target < 0 ? { x: 111, y: 235 } : { x: 290 + target * 158, y: 194 };
}

function inkChip(mask, x, y, ghost = false) {
  const ink = inks[mask];
  rect(x, y, 23, 22, ink.hex, DARK);
  center(ink.icon, x + 11.5, y + 16, 14, inkText(mask));
  if (ghost) {
    hatch(x, y, 23, 22, 'rgba(255,252,243,.65)', 4);
    line(x, y + 22, x + 23, y, DARK, 2);
  }
}

function badge(enemy, i, x, y, selected) {
  const { intent } = enemy;
  const left = x - BADGE_W / 2;
  rect(left, y, BADGE_W, BADGE_H, PAPER, selected ? GOLD : DARK, selected ? 3 : 1.5);
  text('INTENT', left + 6, y + 15, 12);
  text(intent.name, left + 130, y + 15, 11, { align: 'right', color: MUTED, maxWidth: 80 });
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
  rect(left + 77, y + 22, 52, 28, '#ffffff', DARK);
  text(intent.left, left + 81, y + 42, 18, { maxWidth: 23 });
  text('LEFT', left + 126, y + 41, 11, { align: 'right', color: MUTED });
  hit(left, y, BADGE_W, BADGE_H, { type: 'enemy', index: i });
}

function battleHud(run, beat) {
  rect(26, 23, 716, 62, PAPER, DARK, 1.5);
  rect(26, 23, 6, 62, RED);
  text(`HP ${run.hp}/${run.maxHp}`, 42, 48, 18);
  rect(42, 60, 118, 9, '#d6cbb6');
  rect(42, 60, 118 * run.hp / run.maxHp, 9, RED);
  text(`鉛貨 / LEAD ${run.coins}`, 169, 62, 13, { maxWidth: 73 });
  line(244, 31, 244, 76, '#c3b69b');
  text('金属活字 / RELICS', 251, 45, 14);
  const summary = run.relics.map(relic => `${relic.en} · ${relic.short}`).join('  /  ') || '—';
  text(summary, 251, 68, 13, { maxWidth: 188 });
  if (run.relics.length) hit(247, 25, 196, 56, { type: 'relics' });

  rect(446, 29, 288, 49, '#ede1c9', DARK);
  beats.forEach((cell, i) => {
    const x = 449 + i * 70;
    if (cell === beat) rect(x, 32, 70, 26, '#f7ebcc', DARK);
    center(cell.name, x + 35, 43, 11);
    center(cell.en, x + 35, 54, 9);
  });
  const detail = beat.wash ? 'Normal +2 · draw or wash · no mix' : beat.detail;
  text(`${beat.name} / ${beat.en} · ${detail}`, 453, 73, 13, { color: MUTED, maxWidth: 275 });
}

function battleField(game) {
  const b = game.battle;
  line(33, 267, 734, 267, '#aa9676');
  hatch(35, 269, 698, 12, '#b6a584', 7);
  pressArt(110, 203, 0.62);
  poly([[167, 258], [170, 229], [179, 222], [191, 223], [200, 234], [205, 259]], '#283e58');
  ctx.save();
  ctx.clip();
  hatch(167, 222, 38, 37, '#1f2934', 5);
  ctx.restore();
  dot(183, 216, 10, '#e2b685', 2);
  poly([[171, 214], [175, 204], [187, 203], [195, 211], [191, 215]], DARK);
  rect(57, 249, 106, 25, PAPER, DARK);
  center(`SHIELD ${b.block}`, 110, 267, 14);

  b.enemies.forEach((enemy, i) => {
    const { x } = locate(i);
    if (enemy.hp <= 0) {
      center('✕', x, 213, 35, '#ad9b7f');
    } else {
      foeArt(enemy, x, 208);
      const hovered = game.hover?.type === 'enemy' && game.hover.index === i;
      badge(enemy, i, x, BADGE_Y, game.previewTarget === i || hovered);
      hit(x - 55, 152, 110, 91, { type: 'enemy', index: i });
    }
    const status = [];
    if (enemy.enraged) status.push('ENRAGED');
    if (enemy.block > 0) status.push(`▣ ${enemy.block}`);
    rect(x - 76, 245, 152, 35, PAPER, DARK);
    text(`${enemy.en}  ·  ${enemy.hp} / ${enemy.maxHp} HP`, x, status.length ? 259 : 267, 13,
      { align: 'center', maxWidth: 144, color: enemy.hp <= 0 ? MUTED : DARK });
    if (status.length) center(status.join(' · '), x, 274, 11, MUTED);
  });
}

function pile(x, label, count) {
  for (let i = 0; i < 3; i++) rect(x + 16 - i * 2, 402 - i * 2, 17, 9, PAPER, DARK);
  center(label, x + 26, 425, 12);
  center(count, x + 26, 442, 17);
}

function battleTray(game, focus, inkBonus) {
  const b = game.battle;
  rect(23, 312, 722, 136, '#e5d9c0', DARK, 1.5);
  dot(63, 358, 33, DARK, 2);
  dot(63, 358, 27, PAPER, 1);
  center('PRESS', 63, 352, 14);
  center(`${b.press}/${b.maxPress}`, 63, 378, 20, BLUE);
  pile(30, 'DRAW', b.queuedSmudges ? `${b.draw.length}+${b.queuedSmudges}` : b.draw.length);
  pile(93, 'DISC', b.disc.length);

  const spacing = b.hand.length > 1 ? Math.min(99, 377 / (b.hand.length - 1)) : 0;
  const start = 155 + (472 - (b.hand.length - 1) * spacing - 93) / 2;
  b.hand.forEach((card, index) => {
    const x = start + index * spacing;
    const y = index === focus ? 322 : 333;
    if (index !== focus) cardFace(card, x, y, 93, 103, { selected: game.selected === index, inkBonus });
    hit(x, y, 93, 103, { type: 'card', index, powerY: y + 84 });
  });
  if (b.hand[focus] && !game.drag) {
    const x = start + focus * spacing;
    cardFace(b.hand[focus], x, 322, 93, 103, { selected: game.selected === focus, inkBonus });
    hit(x, 322, 93, 11, { type: 'card', index: focus, powerY: 406 });
  }
  button('END TURN', 644, 351, 91, 48, { type: 'end' }, true);
  center(`TURN ${b.turn}`, 689, 423, 14, MUTED);
}

function previewBreakdown({ mask, parts }) {
  if (parts.deep) return 'DEEP PRINT · -40%';
  if (parts.blank) return 'COPIES LAST INK';
  if (parts.erased) return 'ERASED · SMUDGE +1';
  if (mask === 3) return `REFLECT ${parts.reflect} · SHIELD ${parts.shield}`;
  if (mask === 6) return `VOID ${parts.voided} · PRESS +${parts.pressGain} · DRAW ${parts.drawGain}`;
  return `SELF-HIT ${parts.selfHit} · SPLASH ${parts.splash}`;
}

function dragPreview(game, card, inkBonus) {
  const { drag, battle: b, previewTarget } = game;
  const cardTop = drag.y - 31;
  const enemy = b.enemies[previewTarget];
  const preview = printPreview(b, card, enemy);
  if (preview) {
    const { x } = locate(previewTarget);
    const { mask, color, type, basePower, wetBonus, power, left, cost } = preview;
    const ink = inks[mask];
    const badgeLeft = x - BADGE_W / 2;
    rect(badgeLeft - 3, BADGE_Y - 3, BADGE_W + 6, BADGE_H + 6, null, ink.hex, 2);

    const direction = drag.x >= x ? 1 : -1;
    const edgeX = x + direction * BADGE_W / 2;
    const edgeY = BADGE_Y + BADGE_H / 2;
    ctx.beginPath();
    ctx.moveTo(drag.x, cardTop);
    ctx.quadraticCurveTo(edgeX + direction * 35, edgeY, edgeX, edgeY);
    ctx.strokeStyle = ink.hex;
    ctx.lineWidth = 2;
    ctx.stroke();
    poly([[edgeX, edgeY], [edgeX + direction * 9, edgeY - 5], [edgeX + direction * 9, edgeY + 5]], ink.hex, 0);

    const bubbleX = x + 84 + 210 <= 742 ? x + 84 : x - 84 - 210;
    rect(bubbleX, BADGE_Y, 210, 78, PAPER, ink.hex, 2);
    let label;
    if (type === 'deep') label = '濃刷 / DEEP PRINT';
    else if (type === 'blank') label = '白紙 / BLANK';
    else label = `${inks[enemy.intent.original].name}+${inks[color].name}=${ink.name} ${mixLabel[mask]}`;
    text(label, bubbleX + 8, BADGE_Y + 19, 14, { maxWidth: 194 });
    const powerLine = wetBonus > 0 ? `INK ${basePower} +${wetBonus} WET TYPE = ${power}` : `INK ${power}`;
    text(powerLine, bubbleX + 8, BADGE_Y + 41, 12);
    const costLabel = cost ? `${cost} PRESS` : 'FREE';
    text(`${previewBreakdown(preview)} · ${left} LEFT · ${costLabel}`, bubbleX + 8, BADGE_Y + 63, 11, { maxWidth: 194 });
  }
  cardFace(card, drag.x - 46, cardTop, 93, 103, { selected: true, inkBonus });
}

function battle(game) {
  const { run, battle: b, drag, hover, selected, hint } = game;
  const inkBonus = b.beat.wet && has(run, 'wet') ? 3 : 0;
  const focus = drag?.index ?? (hover?.type === 'card' ? hover.index : selected);
  const card = b.hand[focus];
  battleHud(run, b.beat);
  battleField(game);
  battleTray(game, focus, inkBonus);

  rect(33, 285, 702, 21, PAPER);
  let tip = hint;
  if (!tip && card) {
    const { jp, en } = effectText(card);
    tip = `${jp}${card.upgraded ? ' (+2)' : ''}  /  ${en}  /  Click OVERPRINT to select`;
  }
  tip ||= 'Click to play on the leftmost foe. Drag onto an INTENT to overprint.';
  text(tip, 40, 301, 14, { color: hint ? RED : DARK, maxWidth: 687 });
  if (drag && card) dragPreview(game, card, inkBonus);
  if (hover?.type === 'relics') {
    rect(250, 83, 423, 13 + 23 * run.relics.length, PAPER, DARK, 2);
    run.relics.forEach((relic, i) => text(`${relic.en} · ${relic.detail}`, 260, 104 + i * 23, 14));
  }
}

const synergyInks = { REVERSAL: 3, REFLUX: 6, RUNAWAY: 5, ERASURE: 7, SMUDGE: 7, 'COPIES LAST INK': 0 };

function synergyStrip(card, x) {
  rect(x, 340, 178, 31, PAPER, '#a79171');
  ctx.font = '800 11px system-ui';
  const chips = synergy(card).split(' / ').map(label => ({ label, width: 13 + ctx.measureText(label).width }));
  const total = chips.reduce((sum, chip) => sum + chip.width, 0) + (chips.length - 1) * 8;
  let chipX = x + (178 - total) / 2;
  for (const { label, width } of chips) {
    const mask = synergyInks[label];
    dot(chipX + 4, 355, 4, inks[mask].hex, mask === 0 ? 1 : 0);
    text(label, chipX + 13, 359, 11);
    chipX += width + 8;
  }
}

function reward({ run, reward, newRelic }) {
  const note = newRelic
    ? `金属活字  /  ${newRelic.en} acquired. ${newRelic.detail}`
    : 'Add one card to the deck for the next fold.';
  heading('戦利品', 'CHOOSE A PRINT', note);
  text(`HP ${run.hp}/${run.maxHp} · LEAD ${run.coins}`, 733, 48, 14, { align: 'right' });
  reward.forEach((card, index) => {
    const x = 71 + index * 220;
    cardFace(card, x, 153, 178, 177, { large: true });
    synergyStrip(card, x);
    const action = { type: 'reward', index };
    button('TAKE CARD', x, 378, 178, 32, action, true);
    hit(x, 153, 178, 216, action);
  });
  button('SKIP  /  +15 鉛貨', 284, 428, 200, 29, { type: 'reward', index: -1 });
}

const offers = [
  ['repair', '修復', 'REPAIR', 'Restore 35% max HP'],
  ['upgrade', '版木強化', 'UPGRADE', '+2 effect and print power'],
  ['recolor', '再着色', 'RECOLOR', "Change a card's ink"]
];

function workshop({ run, shop }) {
  heading('製本工房', 'THE WORKSHOP', `HP ${run.hp}/${run.maxHp}    ·    鉛貨 ${run.coins}`);
  if (shop.mode === 'recolor' && shop.index != null) {
    const card = run.deck[shop.index];
    text(`${card.name}  /  Choose an ink`, 42, 164, 17);
    [1, 2, 4, 0].filter(color => color !== card.color).forEach((color, i) => {
      const ink = inks[color];
      button(`${ink.icon}  ${ink.name}`, 43 + i * 182, 187, 159, 48,
        { type: 'shopApply', action: 'recolor', index: shop.index, color });
    });
  } else if (shop.mode) {
    text(`Choose a card to ${shop.mode}.`, 43, 156, 16);
    let slot = 0;
    run.deck.forEach((card, index) => {
      if (shop.mode === 'upgrade' && card.upgraded) return;
      const label = `${inks[card.color].icon} ${card.name}${card.upgraded ? '+' : ''}`;
      button(label, 42 + (slot % 4) * 173, 174 + Math.floor(slot / 4) * 44, 157, 35, { type: 'shopCard', index });
      slot++;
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

function finalDeck(deck) {
  const groups = new Map();
  for (const card of deck) {
    const key = `${card.id}:${Boolean(card.upgraded)}`;
    if (!groups.has(key)) groups.set(key, { card, count: 0, colors: new Map() });
    const group = groups.get(key);
    group.count++;
    group.colors.set(card.color, (group.colors.get(card.color) ?? 0) + 1);
  }
  text(`版の束  /  FINAL DECK  ·  ${deck.length} CARDS`, 39, 218, 16, { color: RED });
  [...groups.values()].forEach(({ card, count, colors }, index) => {
    const x = 39 + (index % 3) * 231;
    const y = 227 + Math.floor(index / 3) * 22;
    rect(x, y, 224, 20, PAPER, '#9d8f75');
    let inkY = y;
    for (const [mask, copies] of colors) {
      const height = 20 * copies / count;
      rect(x, inkY, 5, height, inks[mask].hex);
      inkY += height;
    }
    if (colors.has(0)) rect(x + 3, y + 3, 218, 14, null, DARK);
    const label = `${card.name}${card.upgraded ? '+' : ''} / ${card.en.split(' · ')[0]} ×${count} · COST ${card.cost}`;
    text(label, x + 9, y + 14, 12, { maxWidth: 208 });
  });
  return groups.size;
}

function result({ screen, run }) {
  const win = screen === 'victory';
  const note = win ? 'The last seal breaks. Your edition goes to press.' : `The edition ends at fold ${run.route.length} of 8.`;
  heading(win ? '出版完了' : '絶版', win ? 'VICTORY' : 'DEFEAT', note);
  text('丁付け  /  ROUTE', 39, 153, 16, { color: RED });
  run.route.forEach((node, i) => {
    const x = 41 + i * 87;
    if (i) line(x - 21, 179, x, 179, RED, 3);
    rect(x, 164, 66, 31, nodeColors[node.type], DARK);
    center(`${i + 1}  ${nodeLabels[node.type][2]}`, x + 33, 186, 16, PAPER);
  });
  const groupCount = finalDeck(run.deck);
  const debriefY = Math.max(350, 227 + Math.ceil(groupCount / 3) * 22 + 13);
  const relicLines = run.relics.map(relic => `金属活字 / RELICS — ${relic.en}: ${relic.detail}`);
  if (!relicLines.length) relicLines.push('');
  relicLines.forEach((label, i) => {
    text(label, 39 + (i % 2) * 348, debriefY + Math.floor(i / 2) * 17, 12, { maxWidth: 338 });
  });
  if (win) text('BOSS — 大検閲官《黒印の裁定者》 / THE BLACK SEAL · CLEARED', 39, 412, 13);
  text(`RUN — TURNS ${run.stats.turns} · FINAL HP ${run.hp}/${run.maxHp} · OVERPRINT MIXES ${run.stats.mixes}`,
    39, 440, 13, { maxWidth: 432 });
  button(win ? 'PLAY AGAIN  /  再版' : 'RETRY  /  再挑戦', 481, 420, 243, 31, { type: 'start' }, true);
}

const screens = { title, map, battle, reward, workshop, victory: result, defeat: result };

export function render(context, game) {
  ctx = context;
  hits = [];
  frame();
  screens[game.screen](game);
  return hits;
}
