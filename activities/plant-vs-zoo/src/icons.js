// Game-owned SVGs keep controls and status symbols identical across platforms.
const paths = Object.freeze({
  settings: '<path d="M9.5 2.5h5L15 5l1.8 1 2.4-.8 2.5 4.3-1.9 1.8v1.4l1.9 1.8-2.5 4.3-2.4-.8-1.8 1-.5 2.5h-5L9 19l-1.8-1-2.4.8-2.5-4.3 1.9-1.8v-1.4L2.3 9.5l2.5-4.3 2.4.8L9 5Z"/><circle cx="12" cy="12" r="3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
  sprout: '<path d="M12 21v-9M12 15C5 15 3 11 3 6c6 0 9 3 9 9Zm0-3c0-5 3-8 9-8 0 5-3 8-9 8ZM6 21h12"/>',
  'leaf-mark': '<path fill="currentColor" stroke="none" d="M10.8 22v-6.4C4.4 15.2 1 10.9 1 3.6c7.6-.1 11 3.7 11 10.1C12.2 7.3 15.6 3.5 23 3.6c0 7.3-3.4 11.6-9.8 12V22Z"/>',
  skull: '<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M12 1.5C5.8 1.5 2 5.6 2 10.8c0 3.7 2.2 6.4 5.2 7.2v3.6h3v-3.3h1v3.3h2v-3.3h1v3.3h3V18c3-.8 4.8-3.5 4.8-7.2C22 5.6 18.2 1.5 12 1.5Zm-4.4 7a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4Zm8.8 0a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4ZM12 13l-1.7 3h3.4Z"/>',
  heart: '<path d="M20.3 5.6a5.4 5.4 0 0 0-8.3.9 5.4 5.4 0 0 0-8.3-.9C.8 8.6 2.3 12.4 5 15l7 6 7-6c2.7-2.6 4.2-6.4 1.3-9.4Z"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M15 8.5c-.6-.7-1.7-1-3-1-1.7 0-3 .8-3 2.2s1.2 2 3 2.3 3 1 3 2.4-1.3 2.1-3 2.1c-1.3 0-2.4-.4-3-1.1M12 6v12"/>',
  dash: '<path d="M3 6h7M2 12h5M3 18h7M12 5l7 7-7 7m-4-7h11"/>',
  burst: '<path d="m12 2 2.3 6.1L21 6l-2.9 6 3.9 4.6-6.8.2L12 22l-3.2-5.2-6.8-.2L5.9 12 3 6l6.7 2.1Z"/>',
  melee: '<path d="m5 3 4 1 11 11-4 4L5 8Zm0 0 3 5m6 5 4-4M13 20l7-7m-3 7 3-3m-1 3 2 2"/>',
  flag: '<path d="M5 22V3m0 1c4-4 10 4 14 0v10c-4 4-10-4-14 0"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  potion: '<path d="M9 3h6m-5 0v5l-5.6 8.4A3 3 0 0 0 6.9 21h10.2a3 3 0 0 0 2.5-4.6L14 8V3M7.3 12h9.4M9 16h.1M14 18h.1"/>',
  horn: '<path d="M3 10h5l11-6v16L8 14H3Zm5 0v4m1 1 1 5h4l-2-3M22 8v8"/>',
  smoke: '<path d="M7 12c-4-3 3-5 0-9m6 9c-4-3 3-5 0-9m6 9c-4-3 3-5 0-9M7 21H6a3 3 0 0 1-.7-5.9 4 4 0 0 1 7-1.1 3 3 0 0 1 4.9 1.9A2.6 2.6 0 1 1 19 21Z"/>',
  claws: '<path d="M7 3 3 16l4-3m7-10L9 20l4-4m8-13-5 18 4-4"/>',
  boots: '<path d="M5 3h6v9l7 3a3 3 0 0 1 2 3v3H5V3Zm0 14h15M8 6h3M8 9h3"/>',
  bolt: '<path d="m13 2-9 12h7l-1 8 10-13h-7Z"/>',
  'arrow-up-right': '<path d="M6 18 18 6M7 6h11v11"/>',
  'chevron-right': '<path d="m9 5 7 7-7 7"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 5-5 4 4 4-7 5 8"/>',
  fullscreen: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/><path d="m3 3 6 6m12-6-6 6M3 21l6-6m12 6-6-6"/>',
  'fullscreen-exit': '<path d="M3 9h6V3m6 0v6h6M9 21v-6H3m18 0h-6v6"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  circle: '<circle cx="12" cy="12" r="8"/>',
  flower: '<path d="M12 8C8 2 4 4 6 9c-6 0-5 6 1 5-2 6 4 8 5 2 1 6 7 4 5-2 6 1 7-5 1-5 2-5-2-7-6-1Z"/><circle cx="12" cy="12" r="2.5"/>',
  sparkles: '<path d="m10 4 2.2 5.8L18 12l-5.8 2.2L10 20l-2.2-5.8L2 12l5.8-2.2ZM19 2v5m-2.5-2.5h5M20 17v5m-2.5-2.5h5"/>',
  shield: '<path d="M12 2 3 6v6c0 5 4.5 8.5 9 10 4.5-1.5 9-5 9-10V6Z"/><path d="m7 12 3 3 7-7"/>',
  shop: '<path d="M4 9h16v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1Z"/><path d="M4 9 5.6 4h12.8L20 9"/><path d="M9.5 20v-5h5v5"/>',
  'rotate-phone': '<rect x="8" y="5" width="8" height="14" rx="1.5"/><path d="M11 16h2M4 10a8.4 8.4 0 0 1 3.5-7M4 5v5H1m19 4a8.4 8.4 0 0 1-3.5 7M20 19v-5h3"/>',
  'sound-on': '<path d="M3 9h4l5-4v14l-5-4H3ZM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  'sound-off': '<path d="M3 9h4l5-4v14l-5-4H3Zm13 0 6 6m0-6-6 6"/>',
  'grave-soil': '<path fill="#a67252" stroke="#3a2335" stroke-width="1.2" d="M2.5 20.4c1.2-3.3 4.8-5.2 9.5-5.2s8.3 1.9 9.5 5.2c.3.8-.3 1.6-1.2 1.6H3.7c-.9 0-1.5-.8-1.2-1.6Z"/><path fill="#d49e76" stroke="none" d="M5.4 19.8c1.1-1.7 3.5-2.8 6.6-2.8 2 0 3.9.5 5.2 1.4-1.8-.5-3.7-.7-5.8-.6-2.1.1-4.3.7-6 2Z"/><path fill="#e4ceff" stroke="#3b2457" stroke-width="1.2" d="M7.6 16.1V9.7a4.4 4.4 0 0 1 8.8 0v6.4c-1.4-.5-2.9-.7-4.4-.7s-3 .2-4.4.7Z"/><path stroke="#3b2457" stroke-width="1.7" d="M12 7.8v4.6M9.9 10h4.2"/><circle cx="19.2" cy="6.2" r="1.4" fill="#eed6ff" stroke="none"/><circle cx="4.8" cy="8.4" r="1.1" fill="#c2f075" stroke="none"/>',
});

const escapeAttribute = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

export function icon(name, className = '') {
  const resolvedName = Object.hasOwn(paths, name) ? name : 'circle';
  const classes = className ? `ui-icon ${className}` : 'ui-icon';
  return `<svg xmlns="http://www.w3.org/2000/svg" class="${escapeAttribute(classes)}" data-icon-name="${resolvedName}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths[resolvedName]}</svg>`;
}

export function mountIcons(root = document) {
  const placeholders = Array.from(root.querySelectorAll('[data-icon]'));
  if (root.matches?.('[data-icon]')) placeholders.unshift(root);
  for (const placeholder of placeholders) {
    const name = placeholder.dataset.icon;
    if (placeholder.dataset.iconMounted === name && placeholder.firstElementChild?.matches('svg.ui-icon')) continue;
    placeholder.innerHTML = icon(name);
    placeholder.dataset.iconMounted = name;
  }
}
