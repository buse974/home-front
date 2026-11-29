// CSS conic-gradient() with a fallback for browsers that lack it
// (Firefox < 83, e.g. Android 4.4 tablets): the gradient is painted once on a
// canvas and used as a background image.

const SIZE = 360;
const cache = new Map<string, string>();

let nativeSupport: boolean | null = null;
function supportsConicGradient(): boolean {
  if (nativeSupport === null) {
    try {
      nativeSupport = CSS.supports("background-image", "conic-gradient(red, blue)");
    } catch {
      nativeSupport = false;
    }
  }
  return nativeSupport;
}

function parseHex(color: string): [number, number, number] {
  const hex = color.replace("#", "");
  const full =
    hex.length === 3
      ? hex
          .split("")
          .map((c) => c + c)
          .join("")
      : hex;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [
    number,
    number,
    number,
  ];
}

function paintConicGradient(colors: string[], fromDeg: number): string {
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) return colors[0];

  const stops = colors.map(parseHex);
  const center = SIZE / 2;
  // CSS angles start at the top and go clockwise; canvas angles start on the right.
  const startRad = ((fromDeg - 90) * Math.PI) / 180;
  const STEPS = 360;

  for (let step = 0; step < STEPS; step++) {
    const position = (step / STEPS) * (stops.length - 1);
    const index = Math.min(Math.floor(position), stops.length - 2);
    const ratio = position - index;
    const [r, g, b] = stops[index].map((channel, i) =>
      Math.round(channel + (stops[index + 1][i] - channel) * ratio),
    );

    const from = startRad + (step / STEPS) * 2 * Math.PI;
    // Slight overlap between wedges avoids hairline seams.
    const to = startRad + ((step + 1.5) / STEPS) * 2 * Math.PI;
    ctx.beginPath();
    ctx.moveTo(center, center);
    ctx.arc(center, center, SIZE, from, to);
    ctx.closePath();
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fill();
  }

  return `url(${canvas.toDataURL()}) center / 100% 100% no-repeat`;
}

/**
 * Value for the CSS `background` property: an evenly spaced conic gradient.
 * @param colors hex colors (#rgb or #rrggbb); repeat the first one last to loop
 * @param fromDeg start angle, as in `conic-gradient(from <angle>, ...)`
 */
export function conicGradient(colors: string[], fromDeg = 0): string {
  if (supportsConicGradient()) {
    return `conic-gradient(from ${fromDeg}deg, ${colors.join(", ")})`;
  }
  const key = `${fromDeg}|${colors.join(",")}`;
  let background = cache.get(key);
  if (!background) {
    background = paintConicGradient(colors, fromDeg);
    cache.set(key, background);
  }
  return background;
}
