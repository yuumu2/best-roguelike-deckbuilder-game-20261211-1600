import { inks } from './colors.js';

export function particles(events, locate, rng) {
  const effects = [];
  for (const event of events) {
    const { x, y } = locate(event.target);
    const color = typeof event.color === 'number' ? inks[event.color].hex : event.color;
    const stamp = event.kind === 'stamp';
    effects.push({ x, y, vx: 0, vy: -38, life: 0.7, color, label: event.value, stamp });
    if (stamp) {
      for (let i = 0; i < 17; i++) {
        effects.push({
          x, y, color,
          vx: (rng() - 0.5) * 170,
          vy: -20 - rng() * 100,
          life: 0.35 + rng() * 0.3,
          size: 1 + rng() * 5
        });
      }
    }
  }
  return effects;
}

export function drawEffects(ctx, effects, dt) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '900 17px system-ui';
  for (const effect of effects) {
    effect.life -= dt;
    if (effect.life <= 0) continue;
    effect.x += effect.vx * dt;
    effect.y += effect.vy * dt;
    const { x, y, color, life } = effect;
    ctx.globalAlpha = Math.min(1, life * 3);
    ctx.fillStyle = color;
    if (effect.stamp && life > 0.45) {
      const radius = 9 + (0.7 - life) * 256;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.14);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.strokeRect(-radius, -radius * 0.55, radius * 2, radius * 1.1);
      ctx.restore();
    }
    if (effect.label !== undefined) {
      ctx.strokeStyle = '#fffaf0';
      ctx.lineWidth = 4;
      ctx.strokeText(effect.label, x, y);
      ctx.fillText(effect.label, x, y);
    } else {
      ctx.fillRect(x, y, effect.size, effect.size);
    }
  }
  ctx.restore();
  return effects.filter(effect => effect.life > 0);
}
