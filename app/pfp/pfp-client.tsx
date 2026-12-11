"use client";

import { ControlGroup, ToolCheckbox, ToolLayout } from "@/components/tool-layout";
import { CircleUser, Mountain, Sparkles, Ruler } from "lucide-react";

import { AeroBackground } from "@/components/aero-background";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Shuffle, Upload } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type Shape = "circle" | "squircle";
type Content = "initials" | "emoji" | "image";
type Rim = "none" | "ring" | "bubble";

const scenes: Record<string, { label: string; hue: number }> = {
  sky: { label: "Sky", hue: 205 },
  meadow: { label: "Meadow", hue: 205 },
  underwater: { label: "Underwater", hue: 190 },
  sunset: { label: "Sunset", hue: 20 },
  aurora: { label: "Aurora Night", hue: 225 },
  solid: { label: "Solid Glossy", hue: 210 },
};

const sizePresets: Record<string, number> = {
  "256": 256,
  "512": 512,
  "1024": 1024,
};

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

function traceShape(ctx: CanvasRenderingContext2D, S: number, inset: number, shape: Shape) {
  ctx.beginPath();
  if (shape === "circle") {
    ctx.arc(S / 2, S / 2, S / 2 - inset, 0, Math.PI * 2);
  } else {
    const r = S * 0.24;
    ctx.roundRect(inset, inset, S - inset * 2, S - inset * 2, r - inset);
  }
}

function glow(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, rx: number, ry: number, rot: number,
  hsl: string, a: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `hsl(${hsl} / ${a})`);
  g.addColorStop(0.4, `hsl(${hsl} / ${a * 0.6})`);
  g.addColorStop(1, `hsl(${hsl} / 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
  ctx.restore();
}

function vertical(ctx: CanvasRenderingContext2D, S: number, stops: [number, string][]) {
  const g = ctx.createLinearGradient(0, 0, 0, S);
  stops.forEach(([t, c]) => g.addColorStop(t, c));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
}

function drawBubble(ctx: CanvasRenderingContext2D, bx: number, by: number, br: number, hueShift: number) {
  const fill = ctx.createRadialGradient(bx, by, br * 0.2, bx, by, br);
  fill.addColorStop(0, "rgba(255,255,255,0.04)");
  fill.addColorStop(1, "rgba(255,255,255,0.22)");
  ctx.beginPath();
  ctx.arc(bx, by, br, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();

  const conic = ctx.createConicGradient(hueShift, bx, by);
  [0, 60, 140, 220, 300, 360].forEach((deg) =>
    conic.addColorStop(deg / 360, `hsl(${deg} 80% 82% / 0.55)`)
  );
  ctx.beginPath();
  ctx.arc(bx, by, br - br * 0.05, 0, Math.PI * 2);
  ctx.strokeStyle = conic;
  ctx.lineWidth = Math.max(1, br * 0.1);
  ctx.stroke();

  glow(ctx, bx - br * 0.35, by - br * 0.4, br * 0.32, br * 0.2, -0.5, "0 0% 100%", 0.9);
}

function drawBackground(
  ctx: CanvasRenderingContext2D,
  S: number,
  scene: string,
  hue: number,
  rand: () => number
) {
  const h = hue;

  if (scene === "solid") {
    const g = ctx.createRadialGradient(S * 0.38, S * 0.34, S * 0.05, S * 0.5, S * 0.55, S * 0.7);
    g.addColorStop(0, `hsl(${h} 75% 72%)`);
    g.addColorStop(0.55, `hsl(${h} 70% 52%)`);
    g.addColorStop(1, `hsl(${h} 72% 32%)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
    return;
  }

  ctx.save();
  ctx.globalCompositeOperation = "source-over";
  if (scene === "sky" || scene === "meadow") {
    vertical(ctx, S, [[0, `hsl(${h} 80% 48%)`], [0.55, `hsl(${h} 72% 68%)`], [1, `hsl(${h} 55% 86%)`]]);
    glow(ctx, S * 0.76, S * 0.16, S * 0.55, S * 0.55, 0, "50 100% 97%", 0.85);
  }

  if (scene === "sky") {
    // Overlapping soft puffs read as one cloud bank, even at small sizes.
    for (let i = 0; i < 6; i++) {
      const r = S * (0.17 + rand() * 0.08);
      glow(ctx, S * (i * 0.2 + rand() * 0.06), S * (0.9 - rand() * 0.1), r, r * 0.7, 0, "0 0% 100%", 0.95);
    }
  }

  if (scene === "meadow") {
    for (let i = 0; i < 4; i++) {
      const r = S * (0.12 + rand() * 0.06);
      glow(ctx, S * (i * 0.3 + rand() * 0.1), S * (0.66 - rand() * 0.06), r, r * 0.6, 0, "0 0% 100%", 0.8);
    }
    const hill = (x: number, y: number, rx: number, ry: number, l: number) => {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      const g = ctx.createLinearGradient(0, y - ry, 0, S);
      g.addColorStop(0, `hsl(105 62% ${l}%)`);
      g.addColorStop(1, `hsl(130 68% ${l - 28}%)`);
      ctx.fillStyle = g;
      ctx.fill();
    };
    hill(S * 0.95, S * 1.22, S * 0.75, S * 0.5, 50);
    hill(S * 0.25, S * 1.28, S * 0.95, S * 0.5, 58);
    glow(ctx, S * 0.35, S * 0.82, S * 0.35, S * 0.08, -0.08, "90 90% 85%", 0.5);
  }

  if (scene === "underwater") {
    vertical(ctx, S, [[0, `hsl(${h} 80% 58%)`], [0.55, `hsl(${h} 75% 34%)`], [1, `hsl(${h + 10} 80% 14%)`]]);
    glow(ctx, S * 0.5, -S * 0.05, S * 0.8, S * 0.35, 0, `${h} 90% 92%`, 0.85);
    const ox = S * (0.4 + rand() * 0.2);
    for (let i = 0; i < 4; i++) {
      const ang = -0.45 + i * 0.3 + (rand() - 0.5) * 0.1;
      const len = S * (0.55 + rand() * 0.2);
      glow(ctx, ox + Math.sin(-ang) * len, -S * 0.1 + Math.cos(ang) * len, S * 0.05, len, ang, `${h} 80% 95%`, 0.3);
    }
  }

  if (scene === "sunset") {
    vertical(ctx, S, [
      [0, `hsl(${h + 235} 45% 42%)`],
      [0.45, `hsl(${h + 320} 60% 66%)`],
      [0.75, `hsl(${h + 10} 92% 66%)`],
      [1, `hsl(${h + 25} 95% 76%)`],
    ]);
    glow(ctx, S * 0.5, S * 0.8, S * 0.5, S * 0.45, 0, `${h + 30} 100% 85%`, 0.9);
    glow(ctx, S * 0.5, S * 0.8, S * 0.12, S * 0.12, 0, "45 100% 97%", 1);
    glow(ctx, S * 0.3, S * 0.56, S * 0.45, S * 0.04, 0.05, `${h + 5} 90% 82%`, 0.55);
    glow(ctx, S * 0.75, S * 0.64, S * 0.4, S * 0.035, -0.04, `${h + 340} 80% 80%`, 0.45);
  }

  if (scene === "aurora") {
    const g = ctx.createRadialGradient(S * 0.5, S * 1.1, 0, S * 0.5, S * 1.1, S * 1.1);
    g.addColorStop(0, `hsl(${h} 50% 30%)`);
    g.addColorStop(1, `hsl(${h + 5} 60% 7%)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
    for (let i = 0; i < 25; i++) {
      ctx.beginPath();
      ctx.arc(rand() * S, rand() * S * 0.7, S * (0.002 + rand() * 0.003), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${0.3 + rand() * 0.5})`;
      ctx.fill();
    }
    ctx.globalCompositeOperation = "screen";
    const curtains: [number, number, number, number][] = [
      [0.28, 0.42, -0.45, 150],
      [0.58, 0.34, -0.1, 165],
      [0.82, 0.48, 0.3, 285],
    ];
    curtains.forEach(([x, y, rot, ch]) => {
      const c = ch + (rand() - 0.5) * 20;
      glow(ctx, S * x, S * y, S * 0.11, S * 0.42, rot, `${c} 90% 60%`, 0.6);
      glow(ctx, S * x, S * (y - 0.05), S * 0.04, S * 0.32, rot, `${c} 90% 80%`, 0.4);
    });
  }
  ctx.restore();

  // Same sphere shading as Solid Glossy, so every scene reads as one glossy badge.
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  glow(ctx, S * 0.5, S * 0.95, S * 0.45, S * 0.25, 0, "0 0% 100%", scene === "aurora" ? 0.12 : 0.3);
  ctx.restore();
  const edge = ctx.createRadialGradient(S / 2, S / 2, S * 0.3, S / 2, S / 2, S * 0.72);
  edge.addColorStop(0, `hsl(${h} 60% 15% / 0)`);
  edge.addColorStop(1, `hsl(${h} 60% 15% / 0.35)`);
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, S, S);

  if (scene === "sky" || scene === "meadow" || scene === "underwater") {
    for (let i = 0; i < 3; i++) {
      const left = i % 2 === 0;
      const bx = S * (left ? 0.1 + rand() * 0.12 : 0.78 + rand() * 0.12);
      const by = S * (0.2 + rand() * 0.6);
      drawBubble(ctx, bx, by, S * (0.035 + rand() * 0.04), rand() * Math.PI * 2);
    }
  }
}

interface RenderOpts {
  shape: Shape;
  content: Content;
  scene: string;
  hue: number;
  initials: string;
  initialsColor: string;
  emoji: string;
  gloss: number; // 0..1, 0 = off
  rim: Rim;
  image: HTMLImageElement | null;
  seed: number;
}

function render(canvas: HTMLCanvasElement, S: number, o: RenderOpts) {
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, S, S);
  const rand = mulberry32(o.seed);

  // Clip to shape
  ctx.save();
  traceShape(ctx, S, 0, o.shape);
  ctx.clip();

  // Background scene
  drawBackground(ctx, S, o.scene, o.hue, rand);

  // Image subject (cover-fit), drawn over the background
  if (o.content === "image" && o.image) {
    const img = o.image;
    const ar = img.width / img.height;
    let dw = S, dh = S;
    if (ar > 1) { dh = S; dw = S * ar; } else { dw = S; dh = S / ar; }
    ctx.drawImage(img, (S - dw) / 2, (S - dh) / 2, dw, dh);
  }

  if (o.content === "initials" && o.initials.trim()) {
    drawGlossyText(ctx, S, o.initials.trim().slice(0, 2).toUpperCase(), o.initialsColor, o.hue);
  }
  if (o.content === "emoji" && o.emoji.trim()) {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = `hsl(${o.hue} 60% 15% / 0.4)`;
    ctx.shadowBlur = S * 0.03;
    ctx.shadowOffsetY = S * 0.012;
    ctx.font = `${Math.round(S * 0.5)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    ctx.fillText([...o.emoji.trim()][0] ?? "", S / 2, S * 0.54);
    ctx.shadowColor = "rgba(0,0,0,0)";
  }

  // Glossy sheen (Web 2.0 badge dome)
  if (o.gloss > 0) {
    const grad = ctx.createLinearGradient(0, 0, 0, S * 0.5);
    grad.addColorStop(0, `rgba(255,255,255,${0.6 * o.gloss})`);
    grad.addColorStop(1, `rgba(255,255,255,${0.06 * o.gloss})`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(S / 2, S * 0.06, S * 0.62, S * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore(); // end clip

  // Rim (drawn on top, inset so the full stroke stays visible)
  if (o.rim !== "none") {
    const lw = S * 0.024;
    traceShape(ctx, S, lw / 2, o.shape);
    if (o.rim === "ring") {
      const g = ctx.createLinearGradient(0, 0, 0, S);
      g.addColorStop(0, "rgba(255,255,255,0.95)");
      g.addColorStop(0.5, "rgba(255,255,255,0.45)");
      g.addColorStop(1, `hsl(${o.hue} 30% 60% / 0.85)`);
      ctx.strokeStyle = g;
    } else {
      const conic = ctx.createConicGradient(2.6, S / 2, S / 2);
      [0, 60, 140, 210, 280, 330, 360].forEach((deg) =>
        conic.addColorStop(deg / 360, `hsl(${deg} 65% 85% / 0.8)`)
      );
      ctx.strokeStyle = conic;
    }
    ctx.lineWidth = lw;
    ctx.stroke();
    traceShape(ctx, S, 0.5, o.shape);
    ctx.strokeStyle = `hsl(${o.hue} 40% 20% / 0.35)`;
    ctx.lineWidth = 1;
    ctx.stroke();
    traceShape(ctx, S, lw + 0.5, o.shape);
    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.lineWidth = Math.max(1, S * 0.004);
    ctx.stroke();
  }
}

function drawGlossyText(ctx: CanvasRenderingContext2D, S: number, text: string, color: string, hue: number) {
  const font = `700 ${Math.round(S * 0.32)}px "Segoe UI", "Myriad Pro", system-ui, sans-serif`;
  const layer = document.createElement("canvas");
  layer.width = layer.height = S;
  const t = layer.getContext("2d")!;
  t.font = font;
  t.textAlign = "center";
  t.textBaseline = "middle";
  t.fillStyle = color;
  t.fillText(text, S / 2, S * 0.53);

  t.globalCompositeOperation = "source-atop";
  const g = t.createLinearGradient(0, S * 0.38, 0, S * 0.66);
  g.addColorStop(0, "rgba(255,255,255,0.55)");
  g.addColorStop(0.48, "rgba(255,255,255,0.1)");
  g.addColorStop(0.52, "rgba(0,0,0,0.04)");
  g.addColorStop(1, "rgba(0,0,0,0.16)");
  t.fillStyle = g;
  t.fillRect(0, 0, S, S);

  ctx.save();
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.strokeStyle = `hsl(${hue} 60% 20% / 0.3)`;
  ctx.lineWidth = S * 0.012;
  ctx.strokeText(text, S / 2, S * 0.53);
  ctx.shadowColor = `hsl(${hue} 60% 15% / 0.45)`;
  ctx.shadowBlur = S * 0.03;
  ctx.shadowOffsetY = S * 0.012;
  ctx.drawImage(layer, 0, 0);
  ctx.restore();
}

export default function PfpClient() {
  const [shape, setShape] = useState<Shape>("circle");
  const [content, setContent] = useState<Content>("initials");
  const [scene, setScene] = useState("sky");
  const [customHue, setCustomHue] = useState([205]);
  const [useCustomHue, setUseCustomHue] = useState(false);
  const [initials, setInitials] = useState("AE");
  const [initialsColor, setInitialsColor] = useState("#ffffff");
  const [emoji, setEmoji] = useState("🫧");
  const [gloss, setGloss] = useState([0.85]);
  const [rim, setRim] = useState<Rim>("bubble");
  const [size, setSize] = useState("512");
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [imageName, setImageName] = useState("");
  const [seed, setSeed] = useState(7);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hue = useCustomHue ? customHue[0] : scenes[scene].hue;
  const S = sizePresets[size];

  const opts: RenderOpts = useMemo(
    () => ({
      shape, content, scene, hue, initials, initialsColor, emoji,
      gloss: gloss[0], rim, image, seed,
    }),
    [shape, content, scene, hue, initials, initialsColor, emoji, gloss, rim, image, seed]
  );

  const draw = useCallback(() => {
    if (canvasRef.current) render(canvasRef.current, S, opts);
  }, [S, opts]);

  useEffect(() => {
    draw();
  }, [draw]);

  const handleFile = (file?: File) => {
    if (!file || !file.type.startsWith("image/")) return;
    setImageName(file.name);
    const img = new Image();
    img.onload = () => {
      setImage(img);
      setContent("image");
    };
    img.src = URL.createObjectURL(file);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `aero-pfp-${S}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <ToolLayout
      title="Aero PFP Generator"
      description="Make a glossy Frutiger Aero profile picture — your photo, initials or an emoji on a dreamy Aero scene, finished with a shiny sheen and an iridescent bubble rim. Download a transparent PNG."
      controls={
        <>
          <ControlGroup title="Content" icon={CircleUser}>
              <div>
                <Label>Content</Label>
                <ToggleGroup
                  type="single"
                  variant="outline"
                  value={content}
                  onValueChange={(v) => v && setContent(v as Content)}
                  className="justify-start"
                >
                  <ToggleGroupItem value="initials">Initials</ToggleGroupItem>
                  <ToggleGroupItem value="emoji">Emoji</ToggleGroupItem>
                  <ToggleGroupItem value="image">Image</ToggleGroupItem>
                </ToggleGroup>
              </div>
              {content === "initials" && (
                <div className="gap-3 grid grid-cols-[1fr_auto]">
                  <div>
                    <Label htmlFor="initials">Initials</Label>
                    <Input
                      id="initials"
                      value={initials}
                      maxLength={2}
                      onChange={(e) => setInitials(e.target.value)}
                      placeholder="AE"
                    />
                  </div>
                  <div>
                    <Label htmlFor="ic">Color</Label>
                    <input
                      id="ic"
                      type="color"
                      value={initialsColor}
                      onChange={(e) => setInitialsColor(e.target.value)}
                      className="mt-1 border border-white/60 rounded-md w-12 h-10 cursor-pointer"
                    />
                  </div>
                </div>
              )}
              {content === "emoji" && (
                <div>
                  <Label htmlFor="emoji">Emoji</Label>
                  <Input
                    id="emoji"
                    value={emoji}
                    onChange={(e) => setEmoji(e.target.value)}
                    placeholder="🫧"
                  />
                </div>
              )}
              {content === "image" && (
                <div>
                  <Label>Photo / Logo</Label>
                  <div
                    className="hover:bg-white/40 mt-2 p-6 border-2 border-slate-400/60 hover:border-brand border-dashed rounded-xl text-center transition-colors cursor-pointer"
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleFile(e.dataTransfer.files?.[0]);
                    }}
                  >
                    <Upload className="mx-auto mb-2 w-8 h-8 text-slate-500" />
                    <p className="text-slate-700 text-sm">
                      {imageName || "Click or drag & drop an image"}
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFile(e.target.files?.[0])}
                    />
                  </div>
                </div>
              )}
          </ControlGroup>
          <ControlGroup title="Background" icon={Mountain}>
              <div>
                <Label htmlFor="scene">Background</Label>
                <div className="flex items-center gap-2">
                  <Select
                    value={scene}
                    onValueChange={(v) => {
                      setScene(v);
                      setUseCustomHue(false);
                    }}
                  >
                    <SelectTrigger id="scene">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(scenes).map(([key, s]) => (
                        <SelectItem key={key} value={key}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    variant={useCustomHue ? "secondary" : "link"}
                    onClick={() => setUseCustomHue((v) => !v)}
                  >
                    Custom
                  </Button>
                </div>
              </div>
              {useCustomHue && (
                <div>
                  <Label>Custom Hue: {customHue[0]}°</Label>
                  <Slider
                    value={customHue}
                    onValueChange={setCustomHue}
                    max={360}
                    min={0}
                    step={1}
                    className="mt-2"
                  />
                </div>
              )}
              <Button
                variant="aeroSoft"
                onClick={() => setSeed(Math.floor(Math.random() * 1_000_000))}
                className="w-full"
              >
                <Shuffle className="mr-2 w-4 h-4" />
                Shuffle Background
              </Button>
          </ControlGroup>
          <ControlGroup title="Finish" icon={Sparkles}>
              <div>
                <Label>Shape</Label>
                <ToggleGroup
                  type="single"
                  variant="outline"
                  value={shape}
                  onValueChange={(v) => v && setShape(v as Shape)}
                  className="justify-start"
                >
                  <ToggleGroupItem value="circle">Circle</ToggleGroupItem>
                  <ToggleGroupItem value="squircle">Rounded Square</ToggleGroupItem>
                </ToggleGroup>
              </div>
              <div>
                <Label>Rim</Label>
                <ToggleGroup
                  type="single"
                  variant="outline"
                  value={rim}
                  onValueChange={(v) => v && setRim(v as Rim)}
                  className="justify-start"
                >
                  <ToggleGroupItem value="none">None</ToggleGroupItem>
                  <ToggleGroupItem value="ring">Glossy Ring</ToggleGroupItem>
                  <ToggleGroupItem value="bubble">Iridescent</ToggleGroupItem>
                </ToggleGroup>
              </div>
              <div>
                <Label>Gloss Sheen: {gloss[0].toFixed(2)}</Label>
                <Slider
                  value={gloss}
                  onValueChange={setGloss}
                  max={1}
                  min={0}
                  step={0.05}
                  className="mt-2"
                />
              </div>
          </ControlGroup>
          <ControlGroup title="Export Size" icon={Ruler}>
              <div>
                <Label htmlFor="size">Export Size</Label>
                <Select value={size} onValueChange={setSize}>
                  <SelectTrigger id="size">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.keys(sizePresets).map((k) => (
                      <SelectItem key={k} value={k}>
                        {k}×{k}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
          </ControlGroup>
        </>
      }
      preview={
              <AeroBackground
                variant="preview"
                className="flex justify-center items-center p-8 rounded-xl min-h-[400px]"
              >
                <div
                  className="p-4 rounded-2xl"
                  style={{
                    // checkerboard to convey PNG transparency
                    backgroundImage:
                      "linear-gradient(45deg,#cbd5e1 25%,transparent 25%),linear-gradient(-45deg,#cbd5e1 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#cbd5e1 75%),linear-gradient(-45deg,transparent 75%,#cbd5e1 75%)",
                    backgroundSize: "20px 20px",
                    backgroundPosition: "0 0,0 10px,10px -10px,-10px 0",
                    backgroundColor: "#f1f5f9",
                  }}
                >
                  <canvas
                    ref={canvasRef}
                    className="w-[300px] max-w-full h-auto"
                    style={{ imageRendering: "auto" }}
                  />
                </div>
              </AeroBackground>
      }
      actions={[{ kind: "download", label: `Download ${S}×${S} PNG`, onClick: handleDownload }]}
    />
  );
}
