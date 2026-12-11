"use client";

import { ControlGroup, ToolCheckbox, ToolLayout } from "@/components/tool-layout";
import { Palette, Ruler, Sparkles, Type } from "lucide-react";

import { AeroBackground } from "@/components/aero-background";
import { CodeOutput } from "@/components/code-output";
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
import { useState } from "react";

const huePresets = {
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

const shapePresets = {
  pill: { label: "Pill", radius: "9999px" },
  rounded: { label: "Rounded", radius: "14px" },
  rect: { label: "Aero Rect", radius: "5px" },
};

const fontPresets = {
  lucida: {
    label: "Lucida Grande (Mac OS X)",
    stack: `"Lucida Grande", "Lucida Sans Unicode", "Segoe UI", system-ui, sans-serif`,
  },
  segoe: {
    label: "Segoe UI (Windows Aero)",
    stack: `"Segoe UI", Tahoma, "Segoe UI Web", system-ui, sans-serif`,
  },
  myriad: {
    label: "Myriad Pro (closest to Frutiger)",
    stack: `"Myriad Pro", "Myriad", "Helvetica Neue", Helvetica, Arial, sans-serif`,
  },
  tahoma: {
    label: "Tahoma (Windows XP era)",
    stack: `Tahoma, Verdana, Geneva, sans-serif`,
  },
};

export default function ButtonClient() {
  const initialHue = "green";
  const [buttonText, setButtonText] = useState("Accept");
  const [buttonSize, setButtonSize] = useState("large");
  const [selectedHue, setSelectedHue] = useState(initialHue);
  const [customHue, setCustomHue] = useState([140]);
  const [glowIntensity, setGlowIntensity] = useState([0.7]);
  const [saturation, setSaturation] = useState([0.2]);
  const [shape, setShape] = useState<keyof typeof shapePresets>("pill");
  const [shineSweep, setShineSweep] = useState(true);
  const [font, setFont] = useState<keyof typeof fontPresets>("lucida");

  const getCurrentHue = () => {
    return selectedHue === "custom"
      ? customHue[0]
      : huePresets[selectedHue as keyof typeof huePresets];
  };

  const generateCSS = () => {
    const hue = getCurrentHue();
    const sat = saturation[0];
    const glow = glowIntensity[0];
    const radius = shapePresets[shape].radius;
    const fontStack = fontPresets[font].stack;

    return `/* Authentic Frutiger Aero Button CSS */
.frutiger-aero-button {
  /* OKLCH Color System for accurate colors */
  --hue: ${hue};
  --sat: ${sat};
  --glow-intensity: ${glow};

  /* Color Variables */
  --fg: oklch(15% calc(var(--sat) * 0.5) var(--hue));
  --bg: oklch(75% var(--sat) var(--hue) / 0.8);
  --bg-dark: oklch(45% var(--sat) var(--hue) / 0.75);
  --bottom-glow: radial-gradient(
    farthest-corner at bottom center,
    rgba(255, 255, 255, var(--glow-intensity)),
    transparent
  );

  /* Base Styling */
  background-color: var(--bg);
  background:
    var(--bottom-glow),
    linear-gradient(to bottom, var(--bg-dark), var(--bg));

  border: 1px solid var(--bg);
  border-radius: ${radius};

  /* Shadows and Effects */
  box-shadow: 0 4px 4px rgba(0, 0, 0, 0.4);

  /* Typography */
  color: var(--fg);
  font-family: ${fontStack};
  font-weight: 700;
  text-shadow: 0 2px 0.5em rgba(0, 0, 0, 0.2);

  /* Layout */
  cursor: pointer;
  position: relative;
  transition: all 300ms ease;

  /* Prevent text selection */
  user-select: none;
  -webkit-user-select: none;
}
${shineSweep ? `
/* Diagonal Glass Shine Sweep — the classic Web 2.0 glare streak */
.frutiger-aero-button::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(
    120deg,
    transparent 30%,
    rgba(255, 255, 255, 0.35) 45%,
    rgba(255, 255, 255, 0.05) 55%,
    transparent 70%
  );
  border-radius: inherit;
  pointer-events: none;
}
` : ""}
/* Top Highlight Effect */
.frutiger-aero-button::after {
  content: "";
  position: absolute;
  top: 4%;
  left: 0.75em;
  width: calc(100% - 1.5em);
  height: 40%;
  background: linear-gradient(
    to bottom,
    rgba(255, 255, 255, 0.8),
    rgba(255, 255, 255, 0.1)
  );
  border-radius: inherit;
  transition: background 400ms ease;
  pointer-events: none;
}

/* Hover State */
.frutiger-aero-button:hover,
.frutiger-aero-button:focus {
  box-shadow: 0 6px 8px rgba(0, 0, 0, 0.4);
  transform: translateY(-1px);
}

/* Active State */
.frutiger-aero-button:active {
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.4);
  transform: translateY(1px);
}

/* Size Variations */
.frutiger-aero-button.small {
  padding: 0.5em 1.5em;
  font-size: 0.875rem;
}

.frutiger-aero-button.medium {
  padding: 0.75em 2em;
  font-size: 1rem;
}

.frutiger-aero-button.large {
  padding: 1em 3em;
  font-size: 1.125rem;
}`;
  };

  const glow = glowIntensity[0];

  const buttonHTML = `<button class="frutiger-aero-button ${buttonSize}">${buttonText}</button>`;

  return (
    <ToolLayout
      title="Frutiger Aero Button Generator"
      description="Create authentic Frutiger Aero-style buttons with customizable sizes, colors, and effects using the OKLCH color system."
      controls={
        <>
          <ControlGroup title="Text" icon={Type}>
              <div>
                <Label htmlFor="text">Button Text</Label>
                <Input
                  id="text"
                  value={buttonText}
                  onChange={(e) => setButtonText(e.target.value)}
                  placeholder="Enter button text"
                />
              </div>
              <div>
                <Label htmlFor="font">Font</Label>
                <Select value={font} onValueChange={(v) => setFont(v as keyof typeof fontPresets)}>
                  <SelectTrigger id="font">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(fontPresets).map(([key, preset]) => (
                      <SelectItem key={key} value={key}>
                        {preset.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="mt-1 text-slate-600 text-xs">
                  The real Frutiger typeface inspired this era&apos;s UI fonts —
                  Myriad Pro is its closest widely-available relative.
                </p>
              </div>
          </ControlGroup>
          <ControlGroup title="Size & Shape" icon={Ruler}>
              <div>
                <Label htmlFor="size">Size</Label>
                <ToggleGroup
                  type="single"
                  variant="outline"
                  value={buttonSize}
                  onValueChange={setButtonSize}
                  className="justify-start"
                >
                  <ToggleGroupItem value="small">Small</ToggleGroupItem>
                  <ToggleGroupItem value="medium">Medium</ToggleGroupItem>
                  <ToggleGroupItem value="large">Large</ToggleGroupItem>
                </ToggleGroup>
              </div>
              <div>
                <Label htmlFor="shape">Shape</Label>
                <ToggleGroup
                  type="single"
                  variant="outline"
                  value={shape}
                  onValueChange={(v) => v && setShape(v as keyof typeof shapePresets)}
                  className="justify-start"
                >
                  {Object.entries(shapePresets).map(([key, preset]) => (
                    <ToggleGroupItem key={key} value={key}>
                      {preset.label}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </div>
          </ControlGroup>
          <ControlGroup title="Color" icon={Palette}>
              <div>
                <Label htmlFor="hue">Color</Label>
                <div className="flex items-center gap-2">
                  <Select value={selectedHue} onValueChange={setSelectedHue}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="blue">Blue</SelectItem>
                      <SelectItem value="green">Green</SelectItem>
                      <SelectItem value="red">Red</SelectItem>
                      <SelectItem value="purple">Purple</SelectItem>
                      <SelectItem value="orange">Orange</SelectItem>
                      <SelectItem value="pink">Pink</SelectItem>
                      <SelectItem value="teal">Teal</SelectItem>
                      <SelectItem value="yellow">Yellow</SelectItem>
                      <SelectItem value="magenta">Magenta</SelectItem>
                      <SelectItem value="cyan">Cyan</SelectItem>
                      <SelectItem value="custom">(Custom)</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    variant={selectedHue === "custom" ? "secondary" : "link"}
                    onClick={() =>
                      setSelectedHue(
                        selectedHue === "custom" ? initialHue : "custom"
                      )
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
                  max={0.6}
                  min={0.02}
                  step={0.02}
                  className="mt-2"
                />
              </div>
          </ControlGroup>
          <ControlGroup title="Effects" icon={Sparkles}>
              <div>
                <Label>Bottom Glow Intensity: {glow.toFixed(2)}</Label>
                <Slider
                  value={glowIntensity}
                  onValueChange={setGlowIntensity}
                  max={1.0}
                  min={0.3}
                  step={0.05}
                  className="mt-2"
                />
              </div>
              <ToolCheckbox checked={shineSweep} onChange={setShineSweep}>Diagonal Glass Shine Sweep</ToolCheckbox>
          </ControlGroup>
        </>
      }
      preview={
              <AeroBackground
                variant="preview"
                className="relative flex justify-center items-center p-16 rounded-xl min-h-[400px]"
              >
                <style>{generateCSS()}</style>
                <button className={`frutiger-aero-button ${buttonSize}`}>
                  {buttonText}
                </button>
              </AeroBackground>
      }
      actions={[
        { kind: "copy", label: "Copy CSS", text: generateCSS() },
        { kind: "copy", label: "Copy HTML", text: buttonHTML },
      ]}
      code={
        <CodeOutput
          blocks={[
            { label: "CSS", code: generateCSS(), language: "css" },
            { label: "HTML", code: buttonHTML, language: "html" },
          ]}
        />
      }
    />
  );
}
