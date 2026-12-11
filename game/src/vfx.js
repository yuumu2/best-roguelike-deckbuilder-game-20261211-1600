import { inks } from './colors.js';

export function particles(events, locate, rng) {
  const result = [];
  for (const event of events) {
    const { x, y } = locate(event.target);
    const color = inks[event.color]?.hex ?? event.color;
    result.push({ x, y, vx: 0, vy: -38, life: 0.7, color, label: event.value, stamp: event.kind === 'stamp' });
    if (event.kind !== 'stamp') continue;
    for (let i = 0; i < 17; i++) {
      result.push({ x, y, vx: (rng() - 0.5) * 170, vy: (rng() - 0.7) * 120,
        life: 0.35 + rng() * 0.3, color, size: 1 + rng() * 5 });
    }
  }
  return result;
}

export function drawEffects(ctx, effects, dt) {
  ctx.save();
  for (const effect of effects) {
    effect.life -= dt;
    if (effect.life <= 0) continue;
    effect.x += effect.vx * dt;
    effect.y += effect.vy * dt;
    ctx.globalAlpha = Math.min(1, effect.life * 3);
    ctx.fillStyle = effect.color;
    if (effect.stamp && effect.life > 0.45) {
      const radius = 9 + (0.7 - effect.life) * 73;
      ctx.save();
      ctx.translate(effect.x, effect.y);
      ctx.rotate(-0.14);
      ctx.strokeStyle = effect.color;
      ctx.lineWidth = 2;
      ctx.strokeRect(-radius, -radius * 0.65, radius * 2, radius * 1.3);
      ctx.restore();
    }
    if (effect.label) {
      ctx.font = '900 17px system-ui';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#fffaf0';
      ctx.lineWidth = 4;
      ctx.strokeText(effect.label, effect.x, effect.y);
      ctx.fillText(effect.label, effect.x, effect.y);
    } else {
      ctx.fillRect(effect.x, effect.y, effect.size, effect.size);
    }
  }
  ctx.restore();
  return effects.filter(effect => effect.life > 0);
}
