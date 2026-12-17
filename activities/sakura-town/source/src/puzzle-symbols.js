// The journal, engraved plaques and raised star-disc emblems share these paths.
// Coordinates are normalized to a radius of one, with Canvas/SVG's downward Y.
export const PUZZLE_SYMBOLS = Object.freeze({
  moon: Object.freeze({ fill: '#c6c3ff', outline: '#484775', detail: '#f7f3ff' }),
  star: Object.freeze({ fill: '#45b5c6', outline: '#173f54', detail: '#d9fbff' }),
  flower: Object.freeze({ fill: '#f278a5', outline: '#762943', detail: '#ffd36a' }),
  sun: Object.freeze({ fill: '#ffbe47', outline: '#774213', detail: '#fff0ad' }),
});

const TAU = Math.PI * 2;
const circle = radius => {
  const k = radius * .55228475;
  return [['moveTo', radius, 0], ['bezierCurveTo', radius, k, k, radius, 0, radius],
    ['bezierCurveTo', -k, radius, -radius, k, -radius, 0],
    ['bezierCurveTo', -radius, -k, -k, -radius, 0, -radius],
    ['bezierCurveTo', k, -radius, radius, -k, radius, 0], ['closePath']];
};
const rotate = (commands, angle) => commands.map(([command, ...coordinates]) => {
  const rotated = [];
  for (let i = 0; i < coordinates.length; i += 2) {
    const x = coordinates[i], y = coordinates[i + 1];
    rotated.push(x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle));
  }
  return [command, ...rotated];
});

const star = Array.from({ length: 10 }, (_, index) => {
  const angle = index * Math.PI / 5 - Math.PI / 2, radius = index % 2 ? .4 : 1;
  return [index ? 'lineTo' : 'moveTo', Math.cos(angle) * radius, Math.sin(angle) * radius];
});
star.push(['closePath']);

// Broad, curved petal caps remain visibly round when viewed obliquely or small.
const petal = [['moveTo', -.2586255, -.3559675],
  ['bezierCurveTo', -.63, -.62, -.45, -1.04, 0, -1],
  ['bezierCurveTo', .45, -1.04, .63, -.62, .2586255, -.3559675]];
const flower = Array.from({ length: 5 }, (_, index) => {
  const commands = rotate(petal, index * TAU / 5);
  return index ? commands.slice(1) : commands;
}).flat();
flower.push(['closePath']);

const sunRays = Array.from({ length: 8 }, (_, index) => ({
  commands: rotate([['moveTo', -.075, -.72], ['lineTo', -.075, -1],
    ['lineTo', .075, -1], ['lineTo', .075, -.72], ['closePath']], index * TAU / 8),
}));
const paths = {
  star: [{ commands: star }, { detail: true, commands: [['moveTo', 0, -.25], ['lineTo', .13, -.04],
    ['lineTo', 0, .12], ['lineTo', -.13, -.04], ['closePath']] }],
  flower: [{ commands: flower }, { detail: true, commands: circle(.23) }],
  sun: [...sunRays, { commands: circle(.48) }, { detail: true, commands: circle(.19) }],
  moon: [{ commands: [['moveTo', .42, -.87], ['bezierCurveTo', -.22, -1.12, -1, -.61, -.98, 0],
    ['bezierCurveTo', -.96, .69, -.25, 1.11, .42, .87],
    ['bezierCurveTo', -.08, .68, -.36, .34, -.36, 0],
    ['bezierCurveTo', -.36, -.34, -.08, -.68, .42, -.87], ['closePath']] }],
};

export function symbolPaths(kind) {
  if (!paths[kind]) throw new RangeError(`Unknown puzzle symbol: ${kind}`);
  return paths[kind];
}

export function drawPuzzleSymbol(context, kind, x, y, size) {
  const palette = PUZZLE_SYMBOLS[kind];
  context.save(); context.translate(x, y); context.scale(size, size);
  context.strokeStyle = palette.outline; context.lineWidth = .11;
  context.lineJoin = 'round';
  for (const path of symbolPaths(kind)) {
    context.beginPath();
    for (const [command, ...coordinates] of path.commands) context[command](...coordinates);
    context.fillStyle = path.detail ? palette.detail : palette.fill;
    context.fill(); context.stroke();
  }
  context.restore();
}

const svgCommands = { moveTo: 'M', lineTo: 'L', bezierCurveTo: 'C', quadraticCurveTo: 'Q', closePath: 'Z' };
export function puzzleSymbolSVG(kind, x, y, size) {
  const palette = PUZZLE_SYMBOLS[kind];
  const content = symbolPaths(kind).map(path => {
    const d = path.commands.map(([command, ...coordinates]) => svgCommands[command]
      + coordinates.map(value => Number(value.toFixed(5))).join(' ')).join(' ');
    return `<path d="${d}" fill="${path.detail ? palette.detail : palette.fill}"/>`;
  }).join('');
  return `<g transform="translate(${x} ${y}) scale(${size})" stroke="${palette.outline}" stroke-width=".11" stroke-linejoin="round">${content}</g>`;
}
