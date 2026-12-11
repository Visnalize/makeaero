"use client";

import { ControlGroup, ToolCheckbox, ToolLayout } from "@/components/tool-layout";
import { Mountain, Palette, Sparkles, Ruler } from "lucide-react";

import { AeroBackground } from "@/components/aero-background";
import { CodeOutput } from "@/components/code-output";
import { DownloadTip } from "@/components/download-tip";
import { AERO_HOME_URL, isAndroid } from "@/lib/links";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Shuffle } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type Env = "day" | "underwater" | "night";
type SunPos = "left" | "center" | "right";

const resolutionPresets: Record<string, { label: string; w: number; h: number }> = {
  hd: { label: "Desktop HD (1920×1080)", w: 1920, h: 1080 },
  qhd: { label: "Desktop 2K (2560×1440)", w: 2560, h: 1440 },
  square: { label: "Square (1080×1080)", w: 1080, h: 1080 },
  mobile: { label: "Mobile (1080×1920)", w: 1080, h: 1920 },
  phone: { label: "Modern phone (1080×2400)", w: 1080, h: 2400 },
};

const colorPresets: Record<string, { label: string; hue: number }> = {
  sky: { label: "Sky Blue", hue: 205 },
  ocean: { label: "Ocean Teal", hue: 185 },
  meadow: { label: "Meadow Green", hue: 135 },
  twilight: { label: "Twilight Purple", hue: 265 },
  sunset: { label: "Sunset Coral", hue: 20 },
};

const envPresets: Record<Env, string> = {
  day: "Day Sky",
  underwater: "Underwater",
  night: "Night",
};

interface ScenePreset {
  label: string;
  env: Env;
  hue: number;
  sun: SunPos;
  bubbles: number;
  bokeh: number;
  clouds: number;
  rays: boolean;
  showClouds: boolean;
  horizon: boolean;
  aurora: boolean;
  vignette: boolean;
}

const scenePresets: Record<string, ScenePreset> = {
  clearSky: { label: "Clear Sky", env: "day", hue: 205, sun: "right", bubbles: 10, bokeh: 40, clouds: 4, rays: true, showClouds: true, horizon: false, aurora: false, vignette: true },
  meadow: { label: "Meadow", env: "day", hue: 205, sun: "right", bubbles: 8, bokeh: 30, clouds: 5, rays: true, showClouds: true, horizon: true, aurora: false, vignette: true },
  sunset: { label: "Sunset", env: "day", hue: 18, sun: "center", bubbles: 8, bokeh: 35, clouds: 5, rays: true, showClouds: true, horizon: false, aurora: false, vignette: true },
  underwater: { label: "Underwater", env: "underwater", hue: 195, sun: "center", bubbles: 18, bokeh: 55, clouds: 0, rays: true, showClouds: false, horizon: false, aurora: false, vignette: true },
  aurora: { label: "Aurora Night", env: "night", hue: 225, sun: "center", bubbles: 5, bokeh: 80, clouds: 0, rays: false, showClouds: false, horizon: false, aurora: true, vignette: true },
};

const sunX: Record<SunPos, number> = { left: 0.18, center: 0.5, right: 0.82 };

// Deterministic PRNG so a given seed always reproduces the same layout.
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawGrain(ctx: CanvasRenderingContext2D, w: number, h: number, opacity: number) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 128;
  const tctx = tile.getContext("2d");
  if (!tctx) return;
  const img = tctx.createImageData(128, 128);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 120 + Math.random() * 135;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  tctx.putImageData(img, 0, 0);
  const pat = ctx.createPattern(tile, "repeat");
  if (!pat) return;
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.globalCompositeOperation = "overlay";
  ctx.fillStyle = pat;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

interface Bubble { x: number; y: number; r: number; hueShift: number; op: number; }
interface Bokeh { x: number; y: number; r: number; op: number; tint: number; }

function buildLayout(seed: number, bubbleCount: number, bokehCount: number) {
  const rand = mulberry32(seed);
  const bubbles: Bubble[] = Array.from({ length: bubbleCount }, () => ({
    x: rand(), y: rand() * 0.85 + 0.05, r: 0.02 + rand() * 0.06, hueShift: rand() * 360, op: 0.5 + rand() * 0.35,
  }));
  const bokeh: Bokeh[] = Array.from({ length: bokehCount }, () => ({
    x: rand(), y: rand(), r: 0.008 + rand() * 0.03, op: 0.06 + rand() * 0.2, tint: rand(),
  }));
  return { bubbles, bokeh };
}

interface DrawOpts {
  env: Env;
  hue: number;
  sun: SunPos;
  seed: number;
  cloudCover: number; // 0..1
  showRays: boolean;
  showClouds: boolean;
  showHorizon: boolean;
  showAurora: boolean;
  vignette: boolean;
  grain: boolean;
  bubbles: Bubble[];
  bokeh: Bokeh[];
}

type Noise = (x: number, y: number) => number;
type RGB = [number, number, number];

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

function makeNoise(seed: number): Noise {
  const rand = mulberry32(seed);
  const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  const perm = new Uint8Array(512).map((_, i) => p[i & 255]);
  const val = new Float32Array(256).map(() => rand());
  return (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    const X = xi & 255;
    const Y = yi & 255;
    const a = val[perm[perm[X] + Y]];
    const b = val[perm[perm[X + 1] + Y]];
    const c = val[perm[perm[X] + Y + 1]];
    const d = val[perm[perm[X + 1] + Y + 1]];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}

function fbm(n: Noise, x: number, y: number, octaves: number) {
  let sum = 0, amp = 0.5, freq = 1, norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * n(x * freq, y * freq);
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / norm;
}

function hslToRgb(h: number, s: number, l: number): RGB {
  h = ((h % 360) + 360) % 360;
  const a = s * Math.min(l, 1 - l);
  const f = (k: number) => {
    const t = (k + h / 30) % 12;
    return 255 * (l - a * Math.max(-1, Math.min(t - 3, 9 - t, 1)));
  };
  return [f(0), f(8), f(4)];
}

// Evaluated on a coarse grid and upscaled: softer edges, and per-pixel noise stays fast.
function field(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  step: number,
  composite: GlobalCompositeOperation,
  fn: (x: number, y: number, out: number[]) => void
) {
  const lw = Math.ceil(w / step);
  const lh = Math.ceil(h / step);
  const img = new ImageData(lw, lh);
  const out = [0, 0, 0, 0];
  for (let j = 0; j < lh; j++) {
    for (let i = 0; i < lw; i++) {
      out[3] = 0;
      fn((i + 0.5) * step, (j + 0.5) * step, out);
      const k = (j * lw + i) * 4;
      img.data[k] = out[0];
      img.data[k + 1] = out[1];
      img.data[k + 2] = out[2];
      img.data[k + 3] = clamp01(out[3]) * 255;
    }
  }
  const tmp = document.createElement("canvas");
  tmp.width = lw;
  tmp.height = lh;
  tmp.getContext("2d")!.putImageData(img, 0, 0);
  ctx.save();
  ctx.globalCompositeOperation = composite;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(tmp, 0, 0, lw * step, lh * step);
  ctx.restore();
}

function radial(
  ctx: CanvasRenderingContext2D, x: number, y: number, r: number,
  rgb: RGB, a: number, composite: GlobalCompositeOperation = "screen"
) {
  const c = rgb.map(Math.round).join(",");
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${c},${a})`);
  g.addColorStop(0.25, `rgba(${c},${a * 0.45})`);
  g.addColorStop(0.6, `rgba(${c},${a * 0.12})`);
  g.addColorStop(1, `rgba(${c},0)`);
  ctx.save();
  ctx.globalCompositeOperation = composite;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

// Light shafts whose width and strength vary with angular noise, so no two
// rays look alike and none has a hard edge.
function drawRays(
  ctx: CanvasRenderingContext2D, w: number, h: number, n: Noise,
  ox: number, oy: number, len: number, freq: number, rgb: RGB, strength: number, depthFade: boolean
) {
  field(ctx, w, h, 4, "screen", (x, y, out) => {
    const dx = x - ox;
    const dy = y - oy;
    const d = Math.hypot(dx, dy);
    const ang = Math.atan2(dy, dx);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const r = fbm(n, ca * freq + 40, sa * freq + 40, 3);
    const fine = n(ca * freq * 4 + 90, sa * freq * 4 + 90);
    const ray = Math.pow(smooth(0.42, 0.78, r), 2) * (0.6 + 0.4 * fine);
    let fall = Math.exp(-d / len) * smooth(0, len * 0.1, d);
    if (depthFade) fall *= Math.pow(clamp01(1 - y / h), 1.5);
    out[0] = rgb[0]; out[1] = rgb[1]; out[2] = rgb[2];
    out[3] = ray * fall * strength;
  });
}

interface CloudLayer {
  scale: number;
  stretch: number;
  band: number;
  bandWidth: number;
  alpha: number;
  step: number;
  light: RGB;
  shade: RGB;
  haze: RGB;
  hazeAmt: number;
}

// Domain-warped fbm clouds, lit from the sun side: density that drops toward
// the sun marks the lit edge.
function drawClouds(
  ctx: CanvasRenderingContext2D, w: number, h: number, n: Noise, md: number,
  cover: number, sunX: number, sunY: number, L: CloudLayer
) {
  field(ctx, w, h, L.step, "source-over", (x, y, out) => {
    const bd = (y / h - L.band) / L.bandWidth;
    const band = Math.exp(-bd * bd);
    if (band < 0.02) return;
    const X = (x / md) * L.scale;
    const Y = (y / md) * L.scale * L.stretch;
    const q = fbm(n, X * 0.6 + 3.1, Y * 0.6 + 7.7, 3);
    const wx = X + q * 1.1;
    const wy = Y + q * 0.6;
    const f = fbm(n, wx, wy, 5);
    const th = 0.68 - cover * 0.2 - band * 0.06;
    const dens = smooth(th, th + 0.14, f) * smooth(0.02, 0.35, band);
    if (dens <= 0) return;
    const sdx = sunX - x, sdy = sunY - y;
    const sd = Math.hypot(sdx, sdy) || 1;
    const f2 = fbm(n, wx + (sdx / sd) * 0.08, wy + (sdy / sd) * 0.08 * L.stretch, 4);
    const lit = clamp01(0.55 + (f - f2) * 7);
    const near = Math.exp(-sd / (md * 0.4));
    for (let k = 0; k < 3; k++) {
      let c = L.shade[k] + (L.light[k] - L.shade[k]) * lit;
      c += (255 - c) * near * (1 - dens) * 0.8;
      out[k] = c + (L.haze[k] - c) * L.hazeAmt;
    }
    out[3] = dens * L.alpha;
  });
}

function hillPath(
  ctx: CanvasRenderingContext2D, w: number, h: number, n: Noise,
  base: number, amp: number, freq: number, tilt: number, seedY: number
) {
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let i = 0; i <= 120; i++) {
    const t = i / 120;
    const y = h * (base + (fbm(n, t * freq, seedY, 4) - 0.5) * amp + Math.sin(t * Math.PI) * tilt);
    ctx.lineTo(t * w, y);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
}

function drawBubble(ctx: CanvasRenderingContext2D, b: Bubble, w: number, h: number, md: number, far: boolean) {
  const bx = b.x * w;
  const by = b.y * h;
  const br = b.r * md;
  const op = far ? b.op * 0.6 : b.op;
  ctx.save();
  if (far) ctx.filter = `blur(${Math.max(1, md * 0.0025)}px)`;

  const fill = ctx.createRadialGradient(bx, by, 0, bx, by, br);
  fill.addColorStop(0, "rgba(255,255,255,0.02)");
  fill.addColorStop(0.8, `rgba(255,255,255,${0.07 * op})`);
  fill.addColorStop(1, `rgba(255,255,255,${0.4 * op})`);
  ctx.beginPath();
  ctx.arc(bx, by, br, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();

  ctx.globalCompositeOperation = "screen";
  const conic = ctx.createConicGradient((b.hueShift * Math.PI) / 180, bx, by);
  [0, 60, 130, 200, 270, 330, 360].forEach((deg) =>
    conic.addColorStop(deg / 360, `hsla(${deg}, 85%, 75%, ${op * 0.7})`)
  );
  ctx.beginPath();
  ctx.arc(bx, by, br * 0.96, 0, Math.PI * 2);
  ctx.strokeStyle = conic;
  ctx.lineWidth = Math.max(1, br * 0.07);
  ctx.stroke();

  ctx.globalCompositeOperation = "source-over";
  ctx.translate(bx - br * 0.36, by - br * 0.42);
  ctx.rotate(-0.6);
  const spec = ctx.createRadialGradient(0, 0, 0, 0, 0, br * 0.3);
  spec.addColorStop(0, `rgba(255,255,255,${Math.min(op + 0.3, 0.95)})`);
  spec.addColorStop(0.6, `rgba(255,255,255,${Math.min(op + 0.3, 0.95) * 0.7})`);
  spec.addColorStop(1, "rgba(255,255,255,0)");
  ctx.scale(1, 0.55);
  ctx.beginPath();
  ctx.arc(0, 0, br * 0.3, 0, Math.PI * 2);
  ctx.fillStyle = spec;
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(bx + br * 0.45, by + br * 0.5, br * 0.07, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(255,255,255,${op * 0.6})`;
  ctx.fill();
  ctx.restore();
}

function drawWallpaper(canvas: HTMLCanvasElement, w: number, h: number, o: DrawOpts) {
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const { env, hue, sun, showRays, showClouds, showHorizon, showAurora, vignette, grain } = o;
  const md = Math.min(w, h);
  const MD = Math.max(w, h);
  const warm = hue < 45 || hue > 330;
  const n = makeNoise(o.seed);
  const linear = (stops: [number, string][]) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    stops.forEach(([t, c]) => g.addColorStop(t, c));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  };

  const sx = w * sunX[sun];
  const sy = env === "underwater" ? -h * 0.05 : warm ? h * 0.6 : h * 0.15;
  const sunRgb: RGB = warm ? [255, 214, 160] : [255, 252, 238];

  if (env === "day") {
    if (warm) {
      linear([
        [0, `hsl(${hue + 225}, 40%, 36%)`],
        [0.35, `hsl(${hue + 335}, 55%, 62%)`],
        [0.62, `hsl(${hue + 12}, 92%, 70%)`],
        [1, `hsl(${hue + 30}, 95%, 82%)`],
      ]);
    } else {
      linear([
        [0, `hsl(${hue + 5}, 78%, 42%)`],
        [0.45, `hsl(${hue}, 68%, 66%)`],
        [0.8, `hsl(${hue - 5}, 50%, 85%)`],
        [1, `hsl(${hue - 10}, 40%, 93%)`],
      ]);
    }
    radial(ctx, sx, sy, MD * 0.75, sunRgb, 0.45);
    radial(ctx, sx, sy, md * 0.35, sunRgb, 0.6);
    radial(ctx, sx, sy, md * 0.06, [255, 255, 255], 1);

    if (showClouds && o.cloudCover > 0) {
      const light: RGB = warm ? hslToRgb(hue + 25, 1, 0.88) : [255, 255, 255];
      const shade: RGB = warm ? hslToRgb(hue + 310, 0.3, 0.58) : hslToRgb(hue, 0.3, 0.8);
      const hazeC: RGB = warm ? hslToRgb(hue + 15, 0.9, 0.78) : hslToRgb(hue - 5, 0.5, 0.86);
      drawClouds(ctx, w, h, n, md, o.cloudCover, sx, sy, {
        scale: 3, stretch: 4, band: warm ? 0.5 : 0.62, bandWidth: 0.08, alpha: 0.6, step: 3,
        light, shade, haze: hazeC, hazeAmt: 0.5,
      });
      drawClouds(ctx, w, h, n, md, o.cloudCover, sx, sy, {
        scale: 1.3, stretch: 2.4, band: warm ? 0.32 : 0.3, bandWidth: 0.2, alpha: 0.95, step: 2,
        light, shade, haze: hazeC, hazeAmt: 0.05,
      });
    }

    if (showRays) drawRays(ctx, w, h, n, sx, sy, MD * 0.55, 5, sunRgb, 0.4, false);
    radial(ctx, sx, sy, md * 0.2, sunRgb, 0.35);

    if (showHorizon) {
      const far = ctx.createLinearGradient(0, h * 0.66, 0, h);
      far.addColorStop(0, `hsl(${warm ? hue + 20 : 150}, 28%, ${warm ? 60 : 74}%)`);
      far.addColorStop(0.2, `hsl(${warm ? hue + 10 : 125}, 32%, ${warm ? 48 : 58}%)`);
      hillPath(ctx, w, h, n, 0.72, 0.25, 3, -0.03, 5.5);
      ctx.save();
      ctx.filter = `blur(${Math.max(1, md * 0.002)}px)`;
      ctx.fillStyle = far;
      ctx.fill();
      ctx.restore();

      const near = ctx.createLinearGradient(0, h * 0.74, 0, h);
      near.addColorStop(0, warm ? `hsl(${hue + 50}, 55%, 42%)` : "hsl(95, 68%, 50%)");
      near.addColorStop(0.35, warm ? `hsl(${hue + 80}, 50%, 28%)` : "hsl(110, 65%, 36%)");
      near.addColorStop(1, warm ? `hsl(${hue + 100}, 50%, 14%)` : "hsl(128, 70%, 18%)");
      hillPath(ctx, w, h, n, 0.82, 0.2, 1.6, -0.06, 9.1);
      ctx.fillStyle = near;
      ctx.fill();

      ctx.save();
      ctx.clip();
      field(ctx, w, h, 2, "soft-light", (x, y, out) => {
        const v = fbm(n, (x / md) * 40, (y / md) * 16, 3);
        out[0] = out[1] = out[2] = v * 255;
        out[3] = 0.3 * smooth(h * 0.75, h, y);
      });
      radial(ctx, sx, h * 0.76, MD * 0.45, warm ? [255, 200, 120] : [235, 255, 170], 0.35);
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = warm ? "rgba(255,210,150,0.35)" : "rgba(240,255,200,0.4)";
      ctx.lineWidth = Math.max(1, md * 0.004);
      ctx.filter = `blur(${Math.max(1, md * 0.003)}px)`;
      hillPath(ctx, w, h, n, 0.82, 0.2, 1.6, -0.06, 9.1);
      ctx.stroke();
      ctx.restore();
    }
  } else if (env === "underwater") {
    linear([
      [0, `hsl(${hue}, 75%, 62%)`],
      [0.35, `hsl(${hue + 3}, 78%, 38%)`],
      [1, `hsl(${hue + 12}, 85%, 9%)`],
    ]);
    radial(ctx, sx, sy, MD * 0.6, hslToRgb(hue, 0.9, 0.9), 0.75);

    // Caustics: iso-lines of warped noise read as the rippling surface.
    field(ctx, w, h, 2, "screen", (x, y, out) => {
      const fade = 1 - y / (h * 0.42);
      if (fade <= 0) return;
      const X = (x / md) * 3.5;
      const Y = Math.pow(y / md, 0.8) * 8;
      const wv = fbm(n, X * 0.5 + 13, Y * 0.5 + 2, 2);
      const v = fbm(n, X + wv * 2, Y + wv * 2, 3);
      const line = Math.pow(1 - Math.abs(v - 0.5) * 2.2, 12);
      out[0] = 225; out[1] = 250; out[2] = 255;
      out[3] = line * fade * fade * 0.55;
    });
    if (showRays) drawRays(ctx, w, h, n, sx, -h * 0.45, h * 1.1, 14, [230, 250, 255], 0.55, true);
  } else {
    linear([
      [0, `hsl(${hue + 10}, 60%, 6%)`],
      [0.6, `hsl(${hue}, 50%, 13%)`],
      [1, `hsl(${hue - 10}, 45%, 22%)`],
    ]);
  }

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (const b of o.bokeh) {
    const bx = b.x * w;
    const by = b.y * h;
    if (env === "night") {
      if (b.y > 0.8) continue;
      const r = Math.max(0.6, (md / 1080) * (0.6 + b.r * 50));
      const g = ctx.createRadialGradient(bx, by, 0, bx, by, r * 3);
      g.addColorStop(0, `rgba(255,255,255,${0.4 + b.op * 2.5})`);
      g.addColorStop(0.3, `rgba(220,235,255,${0.2 + b.op})`);
      g.addColorStop(1, "rgba(200,220,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(bx - r * 3, by - r * 3, r * 6, r * 6);
      continue;
    }
    const br = b.r * md;
    const nearSun = Math.exp(-Math.hypot(bx - sx, by - sy) / (md * 0.6));
    const a = env === "day" ? b.op * (0.2 + 0.8 * nearSun) : b.op * (0.3 + 0.7 * (1 - b.y));
    const c = b.tint > 0.6 ? hslToRgb(hue, 0.7, 0.82).map(Math.round).join(",") : "255,255,255";
    const g = ctx.createRadialGradient(bx, by, 0, bx, by, br);
    g.addColorStop(0, `rgba(${c},${a * 0.5})`);
    g.addColorStop(0.85, `rgba(${c},${a * 0.75})`);
    g.addColorStop(0.95, `rgba(${c},${a})`);
    g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  if (env === "night") {
    if (showAurora) {
      field(ctx, w, h, 3, "screen", (x, y, out) => {
        const X = x / md;
        const Y = y / md;
        const base = h * (0.55 + (fbm(n, X * 0.7 + 11, 3.3, 3) - 0.5) * 0.6);
        const t = (base - y) / (h * 0.5);
        if (t < -0.1) return;
        const envl = smooth(0.4, 0.6, fbm(n, X * 0.9 + 21, 7.1, 3));
        if (envl <= 0) return;
        const warp = fbm(n, X * 1.2, Y * 0.6 + 5, 3);
        const s = smooth(0.38, 0.72, fbm(n, X * 10 + warp * 5, Y * 0.7 + 2, 4));
        const I = t >= 0
          ? (s * 1.4 + 0.15) * Math.exp(-t * 2.4) * (1 - Math.exp(-t * 14)) * envl
          : Math.exp(t * 40) * 0.12 * envl;
        const c = hslToRgb(140 + clamp01(t * 1.5) * 150, 0.9, 0.5 + s * 0.15);
        out[0] = c[0]; out[1] = c[1]; out[2] = c[2];
        out[3] = I;
      });
    }
    hillPath(ctx, w, h, n, 0.84, 0.4, 2.5, -0.04, 3.7);
    ctx.fillStyle = `hsl(${hue}, 35%, 9%)`;
    ctx.fill();
    hillPath(ctx, w, h, n, 0.93, 0.3, 1.4, -0.05, 8.2);
    ctx.fillStyle = `hsl(${hue}, 40%, 4%)`;
    ctx.fill();
  }

  // Bubbles: small ones sit further back, so they are softer and dimmer.
  const sorted = [...o.bubbles].sort((a, b) => a.r - b.r);
  for (const b of sorted) drawBubble(ctx, b, w, h, md, b.r < 0.04);

  const grade = ctx.createLinearGradient(0, 0, 0, h);
  if (env === "day") {
    grade.addColorStop(0, `hsla(${hue + 10}, 70%, 35%, 0.3)`);
    grade.addColorStop(1, warm ? "rgba(255,170,90,0.35)" : "rgba(255,230,190,0.25)");
  } else if (env === "underwater") {
    grade.addColorStop(0, "rgba(150,255,240,0.2)");
    grade.addColorStop(1, `hsla(${hue + 20}, 80%, 20%, 0.35)`);
  } else {
    grade.addColorStop(0, `hsla(${hue + 20}, 60%, 20%, 0.3)`);
    grade.addColorStop(1, "rgba(80,200,170,0.12)");
  }
  ctx.save();
  ctx.globalCompositeOperation = "soft-light";
  ctx.fillStyle = grade;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  if (vignette) {
    const strength = env === "day" ? 0.14 : 0.35;
    const vig = ctx.createRadialGradient(w / 2, h / 2, md * 0.35, w / 2, h / 2, MD * 0.75);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, `rgba(0,0,0,${strength})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  if (grain) drawGrain(ctx, w, h, 0.05);
}

export default function WallpaperClient() {
  const [resolution, setResolution] = useState("hd");
  const [showAeroHomeTip, setShowAeroHomeTip] = useState(false);
  const [scene, setScene] = useState("clearSky");
  const [env, setEnv] = useState<Env>("day");
  const [selectedColor, setSelectedColor] = useState("sky");
  const [customHue, setCustomHue] = useState([205]);
  const [sun, setSun] = useState<SunPos>("right");
  const [bubbleCount, setBubbleCount] = useState([10]);
  const [bokehCount, setBokehCount] = useState([40]);
  const [cloudCount, setCloudCount] = useState([4]);
  const [showRays, setShowRays] = useState(true);
  const [showClouds, setShowClouds] = useState(true);
  const [showHorizon, setShowHorizon] = useState(false);
  const [showAurora, setShowAurora] = useState(false);
  const [vignette, setVignette] = useState(true);
  const [grain, setGrain] = useState(true);
  const [seed, setSeed] = useState(42);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const { w: fullW, h: fullH } = resolutionPresets[resolution];
  const hue = selectedColor === "custom" ? customHue[0] : colorPresets[selectedColor].hue;

  const applyScene = (key: string) => {
    setScene(key);
    if (key === "custom") return;
    const p = scenePresets[key];
    setEnv(p.env);
    setSelectedColor("custom");
    setCustomHue([p.hue]);
    setSun(p.sun);
    setBubbleCount([p.bubbles]);
    setBokehCount([p.bokeh]);
    setCloudCount([p.clouds]);
    setShowRays(p.rays);
    setShowClouds(p.showClouds);
    setShowHorizon(p.horizon);
    setShowAurora(p.aurora);
    setVignette(p.vignette);
  };

  const layout = useMemo(
    () => buildLayout(seed, bubbleCount[0], bokehCount[0]),
    [seed, bubbleCount, bokehCount]
  );

  const render = useCallback(
    (canvas: HTMLCanvasElement | null, w: number, h: number) => {
      if (!canvas) return;
      drawWallpaper(canvas, w, h, {
        env, hue, sun, seed, cloudCover: cloudCount[0] / 8,
        showRays, showClouds, showHorizon, showAurora, vignette, grain,
        bubbles: layout.bubbles, bokeh: layout.bokeh,
      });
    },
    [env, hue, sun, seed, cloudCount, showRays, showClouds, showHorizon, showAurora, vignette, grain, layout]
  );

  // Preview renders at a capped internal resolution so dragging stays snappy;
  // the full-resolution render only happens on download.
  useEffect(() => {
    const aspect = fullW / fullH;
    const maxSide = 640;
    const previewW = aspect >= 1 ? maxSide : Math.round(maxSide * aspect);
    const previewH = aspect >= 1 ? Math.round(maxSide / aspect) : maxSide;
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.style.width = "100%";
      canvas.style.maxWidth = `${previewW}px`;
      canvas.style.height = "auto";
    }
    render(canvas, previewW, previewH);
  }, [render, fullW, fullH]);

  const handleDownload = () => {
    const offscreen = document.createElement("canvas");
    render(offscreen, fullW, fullH);
    const link = document.createElement("a");
    link.download = `frutiger-aero-wallpaper-${fullW}x${fullH}.png`;
    link.href = offscreen.toDataURL("image/png");
    link.click();
    if (isAndroid()) setShowAeroHomeTip(true);
  };

  const generateCSS = () => {
    const warm = hue < 45 || hue > 330;
    const md = Math.min(fullW, fullH);
    const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
    // Radii in % of each side, so a circle stays round at this aspect ratio.
    const ellipse = (r: number) => `ellipse ${pct((r * md) / fullW)} ${pct((r * md) / fullH)}`;

    const bubbleLayers = layout.bubbles.slice(0, 10).flatMap((b) => [
      `radial-gradient(${ellipse(b.r * 0.16)} at ${pct(b.x - (b.r * md * 0.36) / fullW)} ${pct(b.y - (b.r * md * 0.42) / fullH)}, rgba(255,255,255,${Math.min(b.op + 0.3, 0.95).toFixed(2)}), transparent)`,
      `radial-gradient(${ellipse(b.r)} at ${pct(b.x)} ${pct(b.y)}, rgba(255,255,255,0.02) 0 78%, hsla(${Math.round(b.hueShift)}, 85%, 85%, ${(b.op * 0.5).toFixed(2)}) 95%, transparent 100%)`,
    ]);

    const bokehLayers = env === "night"
      ? layout.bokeh.filter((b) => b.y < 0.8).map(
          (b) => `radial-gradient(${ellipse(0.0025)} at ${pct(b.x)} ${pct(b.y)}, rgba(255,255,255,${(0.4 + b.op * 2).toFixed(2)}), transparent)`
        )
      : layout.bokeh.slice(0, 16).map(
          (b) => `radial-gradient(${ellipse(b.r)} at ${pct(b.x)} ${pct(b.y)}, rgba(255,255,255,${(b.op * 0.6).toFixed(2)}) 0 90%, transparent)`
        );

    const sx = pct(sunX[sun]);
    let scene: string[];
    if (env === "underwater") {
      scene = [
        `radial-gradient(ellipse 70% 60% at ${sx} -5%, hsla(${hue}, 90%, 90%, 0.75), transparent)`,
        `linear-gradient(hsl(${hue}, 75%, 62%), hsl(${hue + 3}, 78%, 38%) 35%, hsl(${hue + 12}, 85%, 9%))`,
      ];
    } else if (env === "night") {
      scene = [`linear-gradient(hsl(${hue + 10}, 60%, 6%), hsl(${hue}, 50%, 13%) 60%, hsl(${hue - 10}, 45%, 22%))`];
    } else {
      const sy = warm ? "60%" : "15%";
      scene = [
        `radial-gradient(circle at ${sx} ${sy}, #fff 0 2%, rgba(255,250,235,0.6) 6%, transparent 35%)`,
        warm
          ? `linear-gradient(hsl(${hue + 225}, 40%, 36%), hsl(${hue + 335}, 55%, 62%) 35%, hsl(${hue + 12}, 92%, 70%) 62%, hsl(${hue + 30}, 95%, 82%))`
          : `linear-gradient(hsl(${hue + 5}, 78%, 42%), hsl(${hue}, 68%, 66%) 45%, hsl(${hue - 5}, 50%, 85%) 80%, hsl(${hue - 10}, 40%, 93%))`,
      ];
    }

    return `/* Frutiger Aero Wallpaper CSS: a lightweight version of the PNG */
/* Clouds, light rays, hills, caustics and aurora are only in the PNG download */
.frutiger-aero-wallpaper {
  width: 100%;
  aspect-ratio: ${fullW} / ${fullH};
  background:
    ${[...bubbleLayers, ...bokehLayers, ...scene].join(",\n    ")};
}`;
  };

  const cloudsAvailable = env === "day";

  return (
    <ToolLayout
      title="Aero Wallpaper Generator"
      description="Generate the iconic Frutiger Aero wallpaper — sunlit clouds, green hills, underwater light and aurora nights, with floating iridescent bubbles. Download a high-res PNG or copy a lightweight CSS background."
      controls={
        <>
          <ControlGroup title="Scene" icon={Mountain}>
              <div>
                <Label htmlFor="scene">Scene Preset</Label>
                <Select value={scene} onValueChange={applyScene}>
                  <SelectTrigger id="scene">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(scenePresets).map(([key, p]) => (
                      <SelectItem key={key} value={key}>
                        {p.label}
                      </SelectItem>
                    ))}
                    <SelectItem value="custom">(Custom)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="env">Environment</Label>
                <Select
                  value={env}
                  onValueChange={(v) => {
                    setEnv(v as Env);
                    setScene("custom");
                  }}
                >
                  <SelectTrigger id="env">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(envPresets).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {env !== "night" && (
                <div>
                  <Label htmlFor="sun">Sun Position</Label>
                  <Select value={sun} onValueChange={(v) => { setSun(v as SunPos); setScene("custom"); }}>
                    <SelectTrigger id="sun">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="left">Left</SelectItem>
                      <SelectItem value="center">Center</SelectItem>
                      <SelectItem value="right">Right</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
          </ControlGroup>
          <ControlGroup title="Colors" icon={Palette}>
              <div>
                <Label htmlFor="color">
                  {env === "underwater" ? "Water Color" : env === "night" ? "Sky Tint" : "Sky Color"}
                </Label>
                <div className="flex items-center gap-2">
                  <Select
                    value={selectedColor}
                    onValueChange={(v) => {
                      setSelectedColor(v);
                      setScene("custom");
                    }}
                  >
                    <SelectTrigger id="color">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(colorPresets).map(([key, preset]) => (
                        <SelectItem key={key} value={key}>
                          {preset.label}
                        </SelectItem>
                      ))}
                      <SelectItem value="custom">(Custom)</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    variant={selectedColor === "custom" ? "secondary" : "link"}
                    onClick={() => {
                      setSelectedColor(selectedColor === "custom" ? "sky" : "custom");
                      setScene("custom");
                    }}
                  >
                    Custom
                  </Button>
                </div>
              </div>
              {selectedColor === "custom" && (
                <div>
                  <Label>Custom Hue: {customHue[0]}°</Label>
                  <Slider
                    value={customHue}
                    onValueChange={(v) => {
                      setCustomHue(v);
                      setScene("custom");
                    }}
                    max={360}
                    min={0}
                    step={1}
                    className="mt-2"
                  />
                </div>
              )}
          </ControlGroup>
          <ControlGroup title="Elements" icon={Sparkles}>
              <div>
                <Label>Bubble Count: {bubbleCount[0]}</Label>
                <Slider value={bubbleCount} onValueChange={(v) => { setBubbleCount(v); setScene("custom"); }} max={24} min={0} step={1} className="mt-2" />
              </div>
              <div>
                <Label>{env === "night" ? "Star" : "Bokeh"} Count: {bokehCount[0]}</Label>
                <Slider value={bokehCount} onValueChange={(v) => { setBokehCount(v); setScene("custom"); }} max={100} min={0} step={5} className="mt-2" />
              </div>
              {cloudsAvailable && (
                <div>
                  <Label>Cloud Cover: {cloudCount[0]}/8</Label>
                  <Slider value={cloudCount} onValueChange={(v) => { setCloudCount(v); setScene("custom"); }} max={8} min={0} step={1} className="mt-2" />
                </div>
              )}
              <div className="gap-x-6 gap-y-3 grid grid-cols-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={showRays} onChange={(e) => { setShowRays(e.target.checked); setScene("custom"); }} className="rounded" />
                  <span className="text-sm">{env === "underwater" ? "God Rays" : "Light Rays"}</span>
                </label>

                {cloudsAvailable && (
                  <>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={showClouds} onChange={(e) => { setShowClouds(e.target.checked); setScene("custom"); }} className="rounded" />
                      <span className="text-sm">Clouds</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={showHorizon} onChange={(e) => { setShowHorizon(e.target.checked); setScene("custom"); }} className="rounded" />
                      <span className="text-sm">Horizon / Grass</span>
                    </label>
                  </>
                )}

                {env === "night" && (
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={showAurora} onChange={(e) => { setShowAurora(e.target.checked); setScene("custom"); }} className="rounded" />
                    <span className="text-sm">Aurora</span>
                  </label>
                )}

                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={vignette} onChange={(e) => { setVignette(e.target.checked); setScene("custom"); }} className="rounded" />
                  <span className="text-sm">Vignette</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={grain} onChange={(e) => { setGrain(e.target.checked); setScene("custom"); }} className="rounded" />
                  <span className="text-sm">Film Grain</span>
                </label>
              </div>
              <Button variant="aeroSoft" onClick={() => setSeed(Math.floor(Math.random() * 1_000_000))} className="w-full">
                <Shuffle className="mr-2 w-4 h-4" />
                Shuffle Layout
              </Button>
          </ControlGroup>
          <ControlGroup title="Export Size" icon={Ruler}>
              <div>
                <Label htmlFor="resolution">Resolution</Label>
                <Select value={resolution} onValueChange={setResolution}>
                  <SelectTrigger id="resolution">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(resolutionPresets).map(([key, preset]) => (
                      <SelectItem key={key} value={key}>
                        {preset.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
          </ControlGroup>
        </>
      }
      preview={
              <div className="flex justify-center items-center aero-stage p-4 rounded-xl min-h-[300px]">
                <canvas ref={canvasRef} className="shadow-lg rounded-lg" />
              </div>
      }
      actions={[
        { kind: "download", label: `Download ${fullW}×${fullH} PNG`, onClick: handleDownload },
        { kind: "copy", label: "Copy CSS", text: generateCSS() },
      ]}
      afterActions={
        showAeroHomeTip && (
          <DownloadTip
            text="Pair it with a Windows 7 style home screen:"
            linkLabel="Get Aero Home"
            href={AERO_HOME_URL}
          />
        )
      }
      code={
        <CodeOutput
          blocks={[
            { label: "CSS (approximation of the PNG)", code: generateCSS(), language: "css" },
            { label: "HTML", code: `<div class="frutiger-aero-wallpaper"></div>`, language: "html" },
          ]}
        />
      }
    />
  );
}
