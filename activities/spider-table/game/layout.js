/**
 * Find connected face-up runs for the renderer, including runs blocked below.
 * Both endpoints are inclusive; only a run at the bottom can move as a whole.
 */
export function getSequenceGroups(cards) {
  if (!Array.isArray(cards)) throw new TypeError('Cards must be an array.');
  const groups = [];
  let start = 0;
  for (let index = 1; index <= cards.length; index += 1) {
    const previous = cards[index - 1];
    const current = cards[index];
    if (previous?.faceUp && current?.faceUp && previous.suit === current.suit && previous.rank === current.rank + 1) continue;
    const length = index - start;
    if (length >= 2) groups.push({ start, end: index - 1, length, movable: index === cards.length });
    start = index;
  }
  return groups;
}

/**
 * Place a Spider column by changing only the space between cards.
 * Card dimensions and type size belong to the renderer and are never scaled here.
 * `steps[i]` is the distance between cards i and i + 1.
 */
export function layoutColumn(cards, { cardWidth, cardHeight, availableHeight, minimumOpenGap }) {
  if (!Array.isArray(cards)) throw new TypeError('Cards must be an array.');
  if (![cardWidth, cardHeight, availableHeight].every(value => Number.isFinite(value) && value >= 0)) {
    throw new RangeError('Layout dimensions must be finite, nonnegative numbers.');
  }
  if (minimumOpenGap !== undefined && (!Number.isFinite(minimumOpenGap) || minimumOpenGap <= 0)) {
    throw new RangeError('The minimum open gap must be a finite, positive number.');
  }
  if (!cards.length) return { positions: [], steps: [], height: 0, overflow: false };

  const clamp = (value, minimum, maximum) => Math.min(maximum, Math.max(minimum, value));
  const hiddenGap = clamp(cardWidth * .16, 3, 18);
  // The renderer measures its corner so larger portrait ranks stay fully visible.
  const readableGap = minimumOpenGap ?? clamp(cardWidth * .22, 10, 30) + 4;
  const openGap = Math.max(readableGap, clamp(cardWidth * .34, 12, 42));
  const hidden = [];
  const ordered = [];
  const breaks = [];
  const steps = cards.slice(0, -1).map((card, index) => {
    const next = cards[index + 1];
    if (!card.faceUp) {
      hidden.push(index);
      return hiddenGap;
    }
    if (next.faceUp && card.suit === next.suit && card.rank === next.rank + 1) ordered.push(index);
    else breaks.push(index);
    return openGap;
  });

  let remaining = Math.max(0, cardHeight + steps.reduce((sum, step) => sum + step, 0) - availableHeight);
  const compress = (indices, minimum) => {
    if (!remaining || !indices.length) return;
    const capacity = indices.reduce((sum, index) => sum + Math.max(0, steps[index] - minimum), 0);
    if (!capacity) return;
    const amount = Math.min(remaining, capacity);
    const fraction = amount / capacity;
    for (const index of indices) steps[index] -= Math.max(0, steps[index] - minimum) * fraction;
    remaining = Math.max(0, remaining - amount);
  };

  // First recover space from hidden cards, then from ordered runs.
  // Even predictable runs retain the full fixed-size rank and suit corner.
  compress(hidden, 3);
  compress(ordered, readableGap);
  // If the remaining room is insufficient, compact boundaries to the same floor.
  compress(breaks, readableGap);

  const positions = [0];
  for (const step of steps) positions.push(positions.at(-1) + step);
  const height = positions.at(-1) + cardHeight;
  return { positions, steps, height, overflow: height > availableHeight + 1e-7 };
}
