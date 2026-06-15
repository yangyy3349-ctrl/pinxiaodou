import { beadColors, type BeadColor } from "@/lib/beads/palette";

type Lab = [number, number, number];

type Rgb = [number, number, number];

const pivotRgb = (channel: number) => {
  const value = channel / 255;

  return value > 0.04045 ? ((value + 0.055) / 1.055) ** 2.4 : value / 12.92;
};

const pivotXyz = (value: number) => {
  return value > 0.008856 ? Math.cbrt(value) : 7.787 * value + 16 / 116;
};

export const rgbToLab = ([red, green, blue]: Rgb): Lab => {
  const r = pivotRgb(red);
  const g = pivotRgb(green);
  const b = pivotRgb(blue);

  const x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047;
  const y = r * 0.2126 + g * 0.7152 + b * 0.0722;
  const z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;

  const fx = pivotXyz(x);
  const fy = pivotXyz(y);
  const fz = pivotXyz(z);

  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
};

export const deltaE = (left: Lab, right: Lab) => {
  return Math.hypot(left[0] - right[0], left[1] - right[1], left[2] - right[2]);
};

const paletteLab = beadColors.map((color) => ({
  color,
  lab: rgbToLab(color.rgb),
}));

export const findNearestBeadColor = (rgb: Rgb): BeadColor => {
  const target = rgbToLab(rgb);
  let best = paletteLab[0];
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const candidate of paletteLab) {
    const distance = deltaE(target, candidate.lab);
    if (distance < bestDistance) {
      best = candidate;
      bestDistance = distance;
    }
  }

  return best.color;
};
