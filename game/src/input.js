function contains(hit, x, y) {
  return x >= hit.x && y >= hit.y && x <= hit.x + hit.w && y <= hit.y + hit.h;
}

export function bindInput(canvas, game, dispatch) {
  let pointer = null;
  const point = event => {
    const bounds = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - bounds.left) * 768 / bounds.width,
      y: (event.clientY - bounds.top) * 480 / bounds.height
    };
  };
  const find = ({ x, y }) => game.hits?.findLast(hit => contains(hit, x, y));

  canvas.addEventListener('pointerdown', event => {
    if (game.static || event.button !== 0 || pointer) return;
    const at = point(event);
    pointer = { ...at, hit: find(at), id: event.pointerId };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (game.static) return;
    const at = point(event);
    game.hover = find(at);
    canvas.style.cursor = game.drag ? 'grabbing' : game.hover ? 'pointer' : 'default';
    if (!pointer || pointer.id !== event.pointerId) return;
    if (pointer.hit?.type !== 'card') return;
    if (!game.drag && Math.hypot(at.x - pointer.x, at.y - pointer.y) < 7) return;
    game.drag = { index: pointer.hit.index, ...at };
    game.previewTarget = game.hover?.type === 'enemy' ? game.hover.index : undefined;
  });
  canvas.addEventListener('pointerup', event => {
    if (pointer?.id !== event.pointerId) return;
    const at = point(event);
    const target = find(at);
    if (game.drag) {
      if (target?.type === 'enemy') dispatch({ type: 'print', index: game.drag.index, target: target.index });
    } else if (pointer.hit && target?.type === pointer.hit.type) {
      const action = { ...pointer.hit };
      if (action.type === 'card') {
        action.select = event.shiftKey || (at.y >= action.powerY && game.battle.hand[action.index]?.power);
      }
      dispatch(action);
    }
    game.drag = null;
    game.previewTarget = undefined;
    pointer = null;
  });
  canvas.addEventListener('pointercancel', () => {
    pointer = null;
    game.drag = null;
    game.previewTarget = undefined;
  });
  canvas.addEventListener('pointerleave', () => {
    if (!pointer) game.hover = null;
  });
  window.addEventListener('keydown', event => {
    if (game.static || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Escape') {
      if (game.screen === 'workshop') dispatch({ type: 'shopBack' });
      else dispatch({ type: 'deselect' });
    } else if (event.key === 'Enter') {
      if (game.screen === 'battle') dispatch({ type: 'end' });
      if (['title', 'victory', 'defeat'].includes(game.screen)) dispatch({ type: 'start' });
    }
  });
}
