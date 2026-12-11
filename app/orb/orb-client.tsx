"use client";

import { AeroBackground } from "@/components/aero-background";
import { CodeOutput } from "@/components/code-output";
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useCallback, useEffect, useRef, useState } from "react";
import { Circle, Image as ImageIcon, Palette, Sparkles, Upload } from "lucide-react";
import { ControlGroup, ToolLayout } from "@/components/tool-layout";

const huePresets: Record<string, number> = {
  blue: 245,
  green: 140,
  red: 15,
  purple: 280,
  orange: 35,
  pink: 320,
  teal: 180,
  yellow: 65,
  magenta: 300,
  cyan: 200,
};

const oklch = (l: number, c: number, h: number, a = 1) => `oklch(${l}% ${c} ${h} / ${a})`;
const white = (a: number) => `rgba(255, 255, 255, ${a})`;

// The faded edge makes the logo sit inside the glass, not on top of it.
function softImage(img: HTMLImageElement, box: number, inner: number, outer: number) {
  const c = document.createElement("canvas");
  c.width = c.height = Math.ceil(box);
  const g = c.getContext("2d")!;
  const k = Math.min(box / img.width, box / img.height);
  const w = img.width * k;
  const h = img.height * k;
  g.drawImage(img, (box - w) / 2, (box - h) / 2, w, h);
  g.globalCompositeOperation = "destination-in";
  const m = g.createRadialGradient(box / 2, box / 2, inner, box / 2, box / 2, outer);
  m.addColorStop(0, "#000");
  m.addColorStop(1, "rgba(0, 0, 0, 0)");
  g.fillStyle = m;
  g.fillRect(0, 0, box, box);
  return c;
}

export default function OrbClient() {
  const [mode, setMode] = useState("css");
  const [orbStyle, setOrbStyle] = useState<"glossy" | "bubble">("glossy");
  const [orbSize, setOrbSize] = useState([200]);
  const [selectedHue, setSelectedHue] = useState("blue");
  const [customHue, setCustomHue] = useState([245]);
  const [saturation, setSaturation] = useState([0.15]);
  const [glossIntensity, setGlossIntensity] = useState([0.7]);
  const [uploadedImage, setUploadedImage] = useState<HTMLImageElement | null>(null);
  const [imageName, setImageName] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getCurrentHue = () => {
    return selectedHue === "custom"
      ? customHue[0]
      : huePresets[selectedHue];
  };

  const generateCSS = () => {
    const hue = getCurrentHue();
    const sat = saturation[0];
    const gloss = glossIntensity[0];
    const size = orbSize[0];

    if (orbStyle === "bubble") {
      return `/* Frutiger Aero Soap Bubble CSS */
.glossy-orb {
  --hue: ${hue};
  --sat: ${sat};
  --gloss: ${gloss};

  width: ${size}px;
  height: ${size}px;
  border-radius: 50%;
  position: relative;

  /* Thin-film glass fill — mostly transparent, faintly tinted */
  background:
    radial-gradient(circle at 30% 25%, rgba(255, 255, 255, ${(0.5 + gloss * 0.4).toFixed(2)}), transparent 22%),
    radial-gradient(circle at 68% 74%, rgba(255, 255, 255, 0.12), transparent 35%),
    radial-gradient(
      circle at 50% 50%,
      oklch(95% var(--sat) var(--hue) / 0.12),
      oklch(85% var(--sat) var(--hue) / 0.04) 70%,
      transparent 100%
    );

  /* Rim-lit glass edge, no heavy depth shadow like a solid sphere */
  box-shadow:
    inset 0 0 0 1px rgba(255, 255, 255, 0.5),
    inset -6px -6px 16px rgba(255, 255, 255, 0.18),
    inset 6px 10px 22px rgba(0, 0, 0, 0.06),
    0 6px 16px rgba(0, 0, 0, 0.12);
}

/* Iridescent rainbow rim — the classic soap-bubble thin-film effect */
.glossy-orb::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: conic-gradient(
    from 200deg,
    rgba(255, 150, 150, 0.55),
    rgba(255, 220, 140, 0.55),
    rgba(170, 255, 180, 0.55),
    rgba(140, 220, 255, 0.55),
    rgba(190, 150, 255, 0.55),
    rgba(255, 150, 220, 0.55),
    rgba(255, 150, 150, 0.55)
  );
  -webkit-mask-image: radial-gradient(circle, transparent 82%, black 87%, black 97%, transparent 100%);
  mask-image: radial-gradient(circle, transparent 82%, black 87%, black 97%, transparent 100%);
  mix-blend-mode: screen;
  pointer-events: none;
}

/* Specular highlight */
.glossy-orb::after {
  content: "";
  position: absolute;
  top: 8%;
  left: 18%;
  width: 45%;
  height: 35%;
  background: radial-gradient(
    ellipse,
    rgba(255, 255, 255, ${Math.min(gloss + 0.2, 1).toFixed(2)}),
    transparent
  );
  border-radius: 50%;
  transform: rotate(-20deg);
  pointer-events: none;
}`;
    }

    const px = (k: number) => Math.max(1, Math.round(size * k));
    return `/* Frutiger Aero Glossy Orb CSS */
.glossy-orb {
  --hue: ${hue};
  --sat: ${sat};

  width: ${size}px;
  height: ${size}px;
  border-radius: 50%;
  position: relative;

  /* Light enters at the top and collects at the bottom */
  background:
    radial-gradient(circle at 50% 88%, oklch(92% var(--sat) var(--hue) / 0.75), transparent 40%),
    radial-gradient(120% 120% at 50% 90%,
      oklch(78% var(--sat) var(--hue)),
      oklch(58% var(--sat) var(--hue)) 45%,
      oklch(30% var(--sat) var(--hue)) 100%);

  box-shadow:
    inset 0 0 0 ${px(0.006)}px oklch(25% var(--sat) var(--hue) / 0.6),
    inset 0 0 0 ${px(0.012)}px rgba(255, 255, 255, 0.35),
    inset 0 0 ${px(0.1)}px oklch(25% var(--sat) var(--hue) / 0.5),
    0 ${px(0.025)}px ${px(0.06)}px oklch(25% var(--sat) var(--hue) / 0.35);
}

/* Top highlight */
.glossy-orb::after {
  content: "";
  position: absolute;
  top: 3%;
  left: 17%;
  width: 66%;
  height: 46%;
  border-radius: 50%;
  background: linear-gradient(
    rgba(255, 255, 255, ${(0.25 + gloss * 0.7).toFixed(2)}),
    rgba(255, 255, 255, 0.04)
  );
  pointer-events: none;
}`;
  };

  const drawOrbToCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const size = orbSize[0];
    const scale = 2;
    canvas.width = size * scale;
    canvas.height = size * scale;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(scale, scale);

    const cx = size / 2;
    const cy = size / 2;
    const r = size * 0.44;
    const h = getCurrentHue();
    const c = saturation[0];
    const gloss = glossIntensity[0];
    const circle = () => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
    };
    const drawLogo = (scale: number, alpha: number) => {
      if (!uploadedImage) return;
      const box = r * 2 * scale * 1.15;
      const img = softImage(uploadedImage, box * 2, box * 0.62, box);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, cx - box / 2, cy - box / 2, box, box);
      ctx.restore();
    };
    const topHighlight = (alpha: number) => {
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy - r * 0.47, r * 0.66, r * 0.44, 0, 0, Math.PI * 2);
      const g = ctx.createLinearGradient(0, cy - r * 0.91, 0, cy - r * 0.03);
      g.addColorStop(0, white(alpha));
      g.addColorStop(1, white(0.04));
      ctx.fillStyle = g;
      ctx.fill();
      ctx.restore();
    };

    if (orbStyle === "bubble") {
      // Canvas stays transparent so the exported PNG has no background.
      const fill = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      fill.addColorStop(0, oklch(95, c, h, 0.04));
      fill.addColorStop(0.75, oklch(90, c, h, 0.1));
      fill.addColorStop(1, oklch(85, c, h, 0.3));
      circle();
      ctx.fillStyle = fill;
      ctx.fill();

      drawLogo(0.5, 0.85);

      const segments = 180;
      const rimWidth = Math.max(2, r * 0.05);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < segments; i++) {
        const a0 = (i / segments) * Math.PI * 2;
        const a1 = ((i + 1) / segments) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r - rimWidth / 2, a0, a1 + 0.02);
        ctx.strokeStyle = oklch(85, 0.12, (i / segments) * 360, 0.45);
        ctx.lineWidth = rimWidth;
        ctx.stroke();
      }
      ctx.restore();

      topHighlight(Math.min(gloss + 0.15, 1) * 0.8);

      ctx.save();
      ctx.translate(cx + r * 0.5, cy + r * 0.55);
      ctx.rotate((-40 * Math.PI) / 180);
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.16, r * 0.06, 0, 0, Math.PI * 2);
      const spec = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.16);
      spec.addColorStop(0, white(gloss * 0.7));
      spec.addColorStop(1, white(0));
      ctx.fillStyle = spec;
      ctx.fill();
      ctx.restore();
      return;
    }

    ctx.save();
    ctx.shadowColor = oklch(25, c, h, 0.35);
    ctx.shadowBlur = r * 0.12;
    ctx.shadowOffsetY = r * 0.05;
    circle();
    ctx.fillStyle = oklch(45, c, h);
    ctx.fill();
    ctx.restore();

    ctx.save();
    circle();
    ctx.clip();

    // Light enters at the top and collects at the bottom, so the core is
    // brightest below center and darkest at the top edge.
    const base = ctx.createRadialGradient(cx, cy + r * 0.45, 0, cx, cy + r * 0.1, r * 1.15);
    base.addColorStop(0, oklch(78, c, h));
    base.addColorStop(0.45, oklch(58, c, h));
    base.addColorStop(1, oklch(30, c, h));
    ctx.fillStyle = base;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    drawLogo(0.62, 1);

    const edge = ctx.createRadialGradient(cx, cy, r * 0.6, cx, cy, r);
    edge.addColorStop(0, oklch(25, c, h, 0));
    edge.addColorStop(1, oklch(25, c, h, 0.55));
    ctx.fillStyle = edge;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    const glow = ctx.createRadialGradient(cx, cy + r * 0.75, 0, cx, cy + r * 0.75, r * 0.7);
    glow.addColorStop(0, oklch(92, c, h, 0.75));
    glow.addColorStop(1, oklch(92, c, h, 0));
    ctx.globalCompositeOperation = "screen";
    ctx.fillStyle = glow;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.restore();

    topHighlight(0.25 + gloss * 0.7);

    ctx.lineWidth = Math.max(1, r * 0.012);
    ctx.beginPath();
    ctx.arc(cx, cy, r - ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.strokeStyle = oklch(25, c, h, 0.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r - ctx.lineWidth * 1.5, 0, Math.PI * 2);
    ctx.strokeStyle = white(0.35);
    ctx.stroke();
  }, [orbSize, orbStyle, selectedHue, customHue, saturation, glossIntensity, uploadedImage]);

  useEffect(() => {
    if (mode === "image") {
      drawOrbToCanvas();
    }
  }, [mode, drawOrbToCanvas]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageName(file.name);
    const img = new Image();
    img.onload = () => setUploadedImage(img);
    img.src = URL.createObjectURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    setImageName(file.name);
    const img = new Image();
    img.onload = () => setUploadedImage(img);
    img.src = URL.createObjectURL(file);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = orbStyle === "bubble" ? "soap-bubble.png" : "glossy-orb.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const sharedControls = (
    <>
      <ControlGroup title="Shape" icon={Circle}>
      <div>
        <Label htmlFor="orb-style">Style</Label>
        <ToggleGroup
          type="single"
          variant="outline"
          value={orbStyle}
          onValueChange={(v) => v && setOrbStyle(v as "glossy" | "bubble")}
          className="justify-start"
        >
          <ToggleGroupItem value="glossy">Glossy Orb</ToggleGroupItem>
          <ToggleGroupItem value="bubble">Soap Bubble</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div>
        <Label>Orb Size: {orbSize[0]}px</Label>
        <Slider
          value={orbSize}
          onValueChange={setOrbSize}
          max={400}
          min={80}
          step={10}
          className="mt-2"
        />
      </div>
      </ControlGroup>
      <ControlGroup title="Color" icon={Palette}>
      <div>
        <Label>Color</Label>
        <div className="flex items-center gap-2">
          <Select value={selectedHue} onValueChange={setSelectedHue}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.keys(huePresets).map((key) => (
                <SelectItem key={key} value={key}>
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                </SelectItem>
              ))}
              <SelectItem value="custom">(Custom)</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant={selectedHue === "custom" ? "secondary" : "link"}
            onClick={() =>
              setSelectedHue(selectedHue === "custom" ? "blue" : "custom")
            }
          >
            Custom
          </Button>
        </div>
      </div>
      {selectedHue === "custom" && (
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
          <div
            className="mt-2 border border-gray-300 rounded-lg h-8"
            style={{
              background: `linear-gradient(to right in oklch longer hue, oklch(75% 0.1 0), oklch(75% 0.1 360))`,
            }}
          />
        </div>
      )}
      <div>
        <Label>Color Saturation: {saturation[0].toFixed(2)}</Label>
        <Slider
          value={saturation}
          onValueChange={setSaturation}
          max={0.4}
          min={0.02}
          step={0.02}
          className="mt-2"
        />
      </div>
      </ControlGroup>
      <ControlGroup title="Gloss" icon={Sparkles}>
      <div>
        <Label>Gloss Intensity: {glossIntensity[0].toFixed(2)}</Label>
        <Slider
          value={glossIntensity}
          onValueChange={setGlossIntensity}
          max={1.0}
          min={0.2}
          step={0.05}
          className="mt-2"
        />
      </div>
      </ControlGroup>
    </>
  );

  const orbHTML = `<div class="glossy-orb"></div>`;

  return (
    <ToolLayout
      title="Glossy Orb Generator"
      description="Generate glossy Frutiger Aero-style orbs — as pure CSS or as a downloadable image with your own logo."
      toolbar={
        <Tabs value={mode} onValueChange={setMode}>
          <TabsList>
            <TabsTrigger value="css">CSS Orb</TabsTrigger>
            <TabsTrigger value="image">Image Orb</TabsTrigger>
          </TabsList>
        </Tabs>
      }
      controls={
        mode === "image" ? (
          <>
            <ControlGroup title="Logo" icon={ImageIcon}>
                  <div>
                    <Label>Logo / Image</Label>
                    <div
                      className="hover:bg-blue-50/50 mt-2 p-6 border-2 border-slate-300 hover:border-blue-400 border-dashed rounded-xl text-center transition-colors cursor-pointer"
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={handleDrop}
                    >
                      <Upload className="mx-auto mb-2 w-8 h-8 text-slate-500" />
                      {imageName ? (
                        <p className="text-slate-700 text-sm">{imageName}</p>
                      ) : (
                        <p className="text-slate-600 text-sm">
                          Click or drag & drop an image
                        </p>
                      )}
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileUpload}
                      />
                    </div>
                    {uploadedImage && (
                      <Button
                        variant="link"
                        className="mt-1 p-0 h-auto text-xs"
                        onClick={() => {
                          setUploadedImage(null);
                          setImageName("");
                        }}
                      >
                        Remove image
                      </Button>
                    )}
                  </div>
            </ControlGroup>
            {sharedControls}
          </>
        ) : (
          sharedControls
        )
      }
      preview={
        mode === "image" ? (
          <AeroBackground
            variant="preview"
            className="relative flex justify-center items-center p-8 rounded-xl min-h-[400px]"
          >
            <canvas ref={canvasRef} />
          </AeroBackground>
        ) : (
          <AeroBackground
            variant="preview"
            className="relative flex justify-center items-center p-8 rounded-xl min-h-[400px]"
          >
            <style>{generateCSS()}</style>
            <div className="glossy-orb" />
          </AeroBackground>
        )
      }
      actions={
        mode === "image"
          ? [{ kind: "download", label: "Download PNG", onClick: handleDownload }]
          : [
              { kind: "copy", label: "Copy CSS", text: generateCSS() },
              { kind: "copy", label: "Copy HTML", text: orbHTML },
            ]
      }
      code={
        mode === "css" && (
          <CodeOutput
            blocks={[
              { label: "CSS", code: generateCSS(), language: "css" },
              { label: "HTML", code: orbHTML, language: "html" },
            ]}
          />
        )
      }
    />
  );
}
