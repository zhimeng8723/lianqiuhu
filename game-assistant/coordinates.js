// A landmark assistant lives in a shadow root. An arcade assistant is part of
// the player itself. Assistants inside a game iframe already get local events.
export function assistantRotation(element) {
  if (!element) return;
  const host = element.getRootNode().host;
  if (host?.hasAttribute('data-rotates-with-tour') &&
      document.documentElement.dataset.forceLandscape === 'true') return 'landscape';
  return element.closest('.game-player')?.dataset.rotation;
}

export function assistantRect(element) {
  if (!element) return;
  const box = element.getBoundingClientRect(), rotation = assistantRotation(element);
  if (!rotation) return box;
  const left = rotation === 'landscape' ? box.top : innerHeight - box.bottom;
  const top = rotation === 'landscape' ? innerWidth - box.right : box.left;
  return { left, top, width: box.height, height: box.width,
    right: left + box.height, bottom: top + box.width };
}

export function assistantPointerDelta(element, dx, dy) {
  const rotation = assistantRotation(element);
  if (rotation === 'landscape') return [dy, -dx];
  if (rotation === 'portrait') return [-dy, dx];
  return [dx, dy];
}
