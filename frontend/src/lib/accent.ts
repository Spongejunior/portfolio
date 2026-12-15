type Rgb = [number, number, number];

const parse = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const format = (rgb: Rgb) => `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`;

function luminance(rgb: Rgb): number {
  const [r, g, b] = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** Moves a colour towards `target` until it is readable on `background` (WCAG AA). */
function readable(color: Rgb, background: Rgb, target: Rgb): Rgb {
  let result = color;
  for (let step = 0; step <= 20 && contrast(result, background) < 4.6; step++) {
    const t = step / 20;
    result = color.map((c, i) => c + (target[i]! - c) * t) as Rgb;
  }
  return result;
}

const WHITE: Rgb = [255, 255, 255];
const BLACK: Rgb = [0, 0, 0];
const LIGHT_PAGE = parse('#f5f7fa');
const DARK_PANEL = parse('#16202f');

/** CSS for the owner's accent colour. Any colour they pick stays readable in both themes. */
export function accentCss(hex: string): string {
  const accent = parse(/^#[0-9a-f]{6}$/i.test(hex) ? hex : '#1d4ed8');
  const light = readable(accent, LIGHT_PAGE, BLACK);
  const dark = readable(accent, DARK_PANEL, WHITE);
  const on = (color: Rgb) => (contrast(color, WHITE) >= 4.5 ? '#ffffff' : '#0b1220');
  return `:root{--accent:${format(light)};--on-accent:${on(light)}}.dark{--accent:${format(dark)};--on-accent:${on(dark)}}`;
}
