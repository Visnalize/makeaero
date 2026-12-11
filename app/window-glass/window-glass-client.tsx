"use client";

import { AeroBackground } from "@/components/aero-background";
import { cn } from "@/lib/utils";
import { CodeOutput } from "@/components/code-output";
import { ControlGroup, ToolCheckbox, ToolLayout } from "@/components/tool-layout";
import { AppWindow, Palette, Ruler, Type } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { useState } from "react";

// The 16 Windows 7 glass colors, same values as Aero Home.
const glassColors: Record<string, string> = {
  sky: "#aad1fb",
  twilight: "#5986ca",
  sea: "#61d4d7",
  leaf: "#6bc35b",
  lime: "#b3e165",
  sun: "#fcec8a",
  pumpkin: "#f0b85b",
  ruby: "#d35352",
  fuchsia: "#fb83cb",
  blush: "#fbd7f9",
  violet: "#9f81bf",
  lavender: "#d9c8db",
  taupe: "#cbc2a5",
  chocolate: "#8c6a6b",
  slate: "#ababab",
  frost: "#e9e9e9",
};

const hexToRgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(" ");

function hueToRgb(hue: number) {
  const s = 0.65;
  const l = 0.52;
  const f = (n: number) => {
    const k = (n + hue / 30) % 12;
    return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return `${f(0)} ${f(8)} ${f(4)}`;
}

// The document icon shipped inline in the copied HTML so the window has no
// external asset dependency.
const TITLE_ICON = `<svg class="aero-titlebar-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="1" y="1" width="14" height="14" rx="2" fill="#4a90d9"/><rect x="4" y="4" width="8" height="1.5" rx="0.75" fill="#fff"/><rect x="4" y="7" width="8" height="1.5" rx="0.75" fill="#fff"/><rect x="4" y="10" width="5" height="1.5" rx="0.75" fill="#fff"/></svg>`;

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// A busy scene behind the preview, so the blur and tint of the glass can be seen.
const PREVIEW_WALLPAPER = [
  "radial-gradient(circle at 16% 20%, #fffbe0 0 4%, rgba(255, 226, 120, 0.7) 6%, transparent 18%)",
  "radial-gradient(circle at 72% 30%, transparent 0 6%, rgba(255, 255, 255, 0.85) 6.4% 7%, transparent 7.4%)",
  "radial-gradient(circle at 86% 58%, transparent 0 4%, rgba(255, 255, 255, 0.85) 4.4% 5%, transparent 5.4%)",
  "radial-gradient(circle at 40% 70%, rgba(255, 90, 160, 0.9) 0 2%, transparent 2.3%)",
  "radial-gradient(circle at 46% 76%, rgba(255, 200, 40, 0.9) 0 1.6%, transparent 1.9%)",
  "radial-gradient(circle at 58% 72%, rgba(170, 90, 255, 0.9) 0 1.8%, transparent 2.1%)",
  "linear-gradient(120deg, transparent 30%, rgba(255, 255, 255, 0.35) 30% 33%, transparent 33% 48%, rgba(255, 255, 255, 0.25) 48% 49%, transparent 49%)",
  "radial-gradient(70% 45% at 25% 100%, #2f8f2a 0 70%, transparent 71%)",
  "radial-gradient(80% 50% at 90% 108%, #63c23d 0 70%, transparent 71%)",
  "linear-gradient(#1f6fc4, #5fb2ec 55%, #c4ebff)",
].join(", ");

const TITLE_H = 30;
const MENU_H = 29;
const STATUS_H = 24;

function PreviewTaskbar({
  tint,
  opacity,
  title,
  active,
}: {
  tint: string;
  opacity: number;
  title: string;
  active: boolean;
}) {
  return (
    <div
      aria-hidden
      className="right-0 bottom-0 left-0 absolute flex items-center gap-1.5 px-1.5 h-10"
      style={{
        background: `linear-gradient(to bottom, rgba(255,255,255,0.45), rgba(255,255,255,0.12) 50%, rgba(0,0,0,0.12) 51%), rgb(${tint} / ${opacity})`,
        backdropFilter: "blur(14px) saturate(1.6)",
        WebkitBackdropFilter: "blur(14px) saturate(1.6)",
        borderTop: "1px solid rgba(255,255,255,0.75)",
        boxShadow: "inset 0 1px 0 rgba(0,0,0,0.25)",
      }}
    >
      <span
        className="inline-block rounded-full w-8 h-8 shrink-0"
        style={{
          background: "radial-gradient(circle at 35% 30%, #eafff9, #12c6a6 55%, #0a7d67 100%)",
          boxShadow: "inset 0 -2px 4px rgba(0,0,0,0.3), 0 0 8px rgba(255,255,255,0.6), 0 1px 2px rgba(0,0,0,0.4)",
        }}
      />
      <span
        className="flex items-center gap-1.5 px-2 rounded max-w-[180px] h-8 text-[12px] text-white truncate"
        style={{
          background: active
            ? "linear-gradient(to bottom, rgba(255,255,255,0.55), rgba(255,255,255,0.2) 50%, rgba(255,255,255,0.1) 51%)"
            : "linear-gradient(to bottom, rgba(255,255,255,0.3), rgba(255,255,255,0.08))",
          border: "1px solid rgba(255,255,255,0.6)",
          boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.25)",
          textShadow: "0 0 4px rgba(0,0,0,0.8)",
        }}
      >
        <span className="truncate">{title}</span>
      </span>
      <span className="ml-auto px-2 text-[11px] text-white" style={{ textShadow: "0 0 4px rgba(0,0,0,0.8)" }}>
        12:00 PM
      </span>
    </div>
  );
}

export default function WindowGlassClient() {
  const [windowTitle, setWindowTitle] = useState("Untitled - Notepad");
  const [windowWidth, setWindowWidth] = useState([520]);
  const [windowHeight, setWindowHeight] = useState([360]);
  const [selectedColor, setSelectedColor] = useState("sky");
  const [customHue, setCustomHue] = useState([210]);
  const [glassOpacity, setGlassOpacity] = useState([0.6]);
  const [borderRadius, setBorderRadius] = useState([8]);
  const [showMenuBar, setShowMenuBar] = useState(true);
  const [showStatusBar, setShowStatusBar] = useState(false);
  const [active, setActive] = useState(true);
  const [showTaskbar, setShowTaskbar] = useState(true);
  const [content, setContent] = useState(
    "This Aero window is pure CSS — no images, no libraries.\nCopy the CSS and HTML and drop it anywhere."
  );

  const getCurrentTint = () =>
    selectedColor === "custom" ? hueToRgb(customHue[0]) : hexToRgb(glassColors[selectedColor]);

  const bodyMinHeight = Math.max(
    60,
    windowHeight[0] -
      TITLE_H -
      (showMenuBar ? MENU_H : 0) -
      (showStatusBar ? STATUS_H : 0) -
      12
  );

  const generateCSS = () => {
    const tint = getCurrentTint();
    const opacity = glassOpacity[0];
    const radius = borderRadius[0];
    const width = windowWidth[0];

    return `/* ---------------------------------------------------------------
   Aero Glass Window — self-contained, zero dependencies.
   Just copy this CSS and the matching HTML; it works on any
   background. Tweak the custom properties on .aero-window to taste.
   --------------------------------------------------------------- */

.aero-window {
  --tint: ${tint};
  --radius: ${radius}px;
  --glass-opacity: ${opacity};
  --glass: rgb(var(--tint) / var(--glass-opacity));
  --frame: 8px;

  position: relative;
  isolation: isolate;
  width: ${width}px;
  border-radius: var(--radius);
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, system-ui, sans-serif;
  font-size: 12px;
  color: #1b1b1b;
  box-shadow:
    0 0 0 1px rgba(0, 0, 0, 0.6),
    inset 0 0 0 1px rgba(255, 255, 255, 0.55),
    0 4px 22px 2px rgba(0, 0, 0, 0.45);
}

/* Glass sheet: streaks, afterglow and highlight over the tint */
.aero-window::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: var(--radius);
  background:
    linear-gradient(112deg,
      transparent 18%, rgba(255, 255, 255, 0.14) 20%, transparent 24%,
      transparent 44%, rgba(255, 255, 255, 0.1) 47%, rgba(255, 255, 255, 0.04) 52%, transparent 55%,
      transparent 70%, rgba(255, 255, 255, 0.12) 72%, transparent 73.5%),
    radial-gradient(90% 120px at 25% 0, rgba(255, 255, 255, 0.4), transparent),
    linear-gradient(rgba(255, 255, 255, 0.32), rgba(255, 255, 255, 0.08) 30px, rgba(255, 255, 255, 0.02)),
    var(--glass);
}

/* Blur whatever sits behind the window: this is what makes it glass */
.aero-window::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -2;
  border-radius: var(--radius);
  -webkit-backdrop-filter: blur(6px) saturate(1.3);
  backdrop-filter: blur(6px) saturate(1.3);
}

/* ---- Title bar ---- */
.aero-window .aero-titlebar {
  display: flex;
  align-items: flex-start;
  gap: 5px;
  padding: 0 6px 0 var(--frame);
  min-height: ${TITLE_H}px;
  border-radius: var(--radius) var(--radius) 0 0;
}

.aero-window .aero-titlebar-icon {
  width: 16px;
  height: 16px;
  margin-top: 7px;
  flex: none;
}

.aero-window .aero-titlebar-text {
  flex: 1;
  min-width: 0;
  margin-top: 7px;
  line-height: 16px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #0b0b0b;
  /* white halo keeps the caption legible over any glass color */
  text-shadow: 0 0 4px #fff, 0 0 4px #fff, 0 0 7px #fff, 0 0 10px #fff;
}

/* ---- Caption buttons (glass capsule hanging from the top edge) ---- */
.aero-window .aero-caption {
  display: flex;
  flex: none;
  margin-top: 1px;
  border: 1px solid rgba(0, 0, 0, 0.6);
  border-top: 0;
  border-radius: 0 0 5px 5px;
  overflow: hidden;
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.66), 1px 0 0 rgba(255, 255, 255, 0.5), -1px 0 0 rgba(255, 255, 255, 0.5);
}

.aero-window .aero-caption button {
  appearance: none;
  -webkit-appearance: none;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 19px;
  margin: 0;
  padding: 0;
  border: 0;
  border-right: 1px solid rgba(0, 0, 0, 0.45);
  color: #fff;
  cursor: pointer;
  background: linear-gradient(
    rgba(245, 245, 245, 0.57),
    rgba(211, 211, 211, 0.45) 48%,
    rgba(0, 0, 0, 0.18) 50%,
    rgba(144, 150, 173, 0.31) 92%,
    rgba(234, 236, 241, 0.58)
  );
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6), inset 1px 0 0 rgba(255, 255, 255, 0.35);
}
.aero-window .aero-caption .max {
  width: 27px;
}
.aero-window .aero-caption .close {
  width: 47px;
  border-right: 0;
}

/* White glyphs with a dark outline, drawn in CSS */
.aero-window .aero-caption .min::before {
  content: "";
  width: 9px;
  height: 2px;
  margin-top: 6px;
  background: currentColor;
  box-shadow: 0 0 0 1px rgba(30, 30, 40, 0.75);
}
.aero-window .aero-caption .max::before {
  content: "";
  width: 9px;
  height: 7px;
  border: 1px solid currentColor;
  border-top-width: 2px;
  box-shadow: 0 0 0 1px rgba(30, 30, 40, 0.75), inset 0 0 0 1px rgba(30, 30, 40, 0.75);
}
.aero-window .aero-caption .close::before {
  content: "\\2715";
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
  text-shadow: 1px 0 rgba(60, 10, 0, 0.7), -1px 0 rgba(60, 10, 0, 0.7), 0 1px rgba(60, 10, 0, 0.7), 0 -1px rgba(60, 10, 0, 0.7);
}

.aero-window .aero-caption button:not(.close):hover {
  background:
    radial-gradient(70% 60% at 50% 100%, rgba(11, 254, 251, 0.9), transparent),
    linear-gradient(#b6dbf3, #96c8e5 48%, #2581bd 50%, #1aaac8 70%, #2dd8e5);
}
.aero-window .aero-caption button:not(.close):active {
  background:
    radial-gradient(70% 60% at 50% 100%, rgba(18, 230, 230, 0.9), transparent),
    linear-gradient(#8fb3c9, #7aa0b8 48%, #0d3350 50%, #0e5a78);
}

.aero-window .aero-caption .close {
  background: linear-gradient(#e6a99f, #d78a7c 48%, #c74a33 50%, #c9583e 80%, #d8866a);
}
.aero-window .aero-caption .close:hover {
  background:
    radial-gradient(60% 50% at 50% 100%, rgba(245, 230, 119, 0.95), transparent),
    linear-gradient(#fb9d8b, #f1745e 48%, #d22202 50%, #d7461a 75%, #e69a2f);
}
.aero-window .aero-caption .close:active {
  background:
    radial-gradient(60% 50% at 50% 100%, rgba(230, 160, 40, 0.9), transparent),
    linear-gradient(#d99a8c, #c56a55 48%, #8b1500 50%, #a63a0a);
}

/* ---- Menu bar ---- */
.aero-window .aero-menubar {
  display: flex;
  align-items: stretch;
  margin: 0 var(--frame);
  background: linear-gradient(#ffffff 0%, #eef2f9 45%, #dbe3f1 55%, #e9eef8 100%);
  border: 1px solid rgba(0, 0, 0, 0.55);
  border-bottom: 0;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.9);
}
.aero-window .aero-menubar span {
  padding: 4px 10px;
  cursor: default;
  color: #1b1b1b;
}
.aero-window .aero-menubar span:hover {
  background: linear-gradient(#eaf4fd, #cfe8fb);
  box-shadow: inset 0 0 0 1px #b5dcfb;
  border-radius: 3px;
}

/* ---- Content area ---- */
.aero-window .aero-body {
  margin: 0 var(--frame);
  padding: 12px;
  min-height: ${bodyMinHeight}px;
  background: #fff;
  color: #1b1b1b;
  border: 1px solid rgba(0, 0, 0, 0.55);
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.45);
  white-space: pre-wrap;
  overflow: auto;
}
.aero-window .aero-body:last-child {
  margin-bottom: var(--frame);
}

/* ---- Status bar ---- */
.aero-window .aero-statusbar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 var(--frame) var(--frame);
  padding: 3px 8px;
  min-height: ${STATUS_H}px;
  font-size: 11px;
  color: #1b1b1b;
  background: linear-gradient(#f7f9fc, #e4e9f2);
  border: 1px solid rgba(0, 0, 0, 0.4);
  border-top: 0;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.85);
}
.aero-window .aero-statusbar .aero-status-grow {
  flex: 1;
}
/* Resize gripper (bottom-right dots) */
.aero-window .aero-statusbar .aero-gripper {
  width: 12px;
  height: 12px;
  background:
    radial-gradient(circle 1px at 2px 10px, rgba(0, 0, 0, 0.35) 99%, transparent),
    radial-gradient(circle 1px at 6px 10px, rgba(0, 0, 0, 0.35) 99%, transparent),
    radial-gradient(circle 1px at 10px 10px, rgba(0, 0, 0, 0.35) 99%, transparent),
    radial-gradient(circle 1px at 6px 6px, rgba(0, 0, 0, 0.35) 99%, transparent),
    radial-gradient(circle 1px at 10px 6px, rgba(0, 0, 0, 0.35) 99%, transparent),
    radial-gradient(circle 1px at 10px 2px, rgba(0, 0, 0, 0.35) 99%, transparent);
}

/* ---- Inactive (unfocused) window ---- */
.aero-window.inactive::before {
  background:
    linear-gradient(rgba(255, 255, 255, 0.5), rgba(255, 255, 255, 0.08) 44%, rgba(255, 255, 255, 0) 46%),
    color-mix(in srgb, rgb(var(--tint)) 20%, #d4d4d4);
  opacity: 0.82;
}
.aero-window.inactive .aero-caption .close:not(:hover):not(:active) {
  background: linear-gradient(
    rgba(245, 245, 245, 0.57),
    rgba(211, 211, 211, 0.45) 48%,
    rgba(0, 0, 0, 0.18) 50%,
    rgba(144, 150, 173, 0.31) 92%,
    rgba(234, 236, 241, 0.58)
  );
}
.aero-window.inactive .aero-caption {
  border-color: rgba(0, 0, 0, 0.4);
}
.aero-window.inactive .aero-titlebar-text {
  color: #5a5a5a;
  text-shadow: 0 0 4px #fff, 0 0 6px #fff;
}`;
  };

  const generateHTML = () => {
    const cls = active ? "aero-window" : "aero-window inactive";
    return `<div class="${cls}">
  <div class="aero-titlebar">
    ${TITLE_ICON}
    <span class="aero-titlebar-text">${escapeHtml(windowTitle)}</span>
    <div class="aero-caption">
      <button class="min" type="button" aria-label="Minimize"></button>
      <button class="max" type="button" aria-label="Maximize"></button>
      <button class="close" type="button" aria-label="Close"></button>
    </div>
  </div>${showMenuBar ? `
  <div class="aero-menubar">
    <span>File</span>
    <span>Edit</span>
    <span>Format</span>
    <span>View</span>
    <span>Help</span>
  </div>` : ""}
  <div class="aero-body">${escapeHtml(content)}</div>${showStatusBar ? `
  <div class="aero-statusbar">
    <span>Ready</span>
    <span class="aero-status-grow"></span>
    <span>100%</span>
    <span class="aero-gripper"></span>
  </div>` : ""}
</div>`;
  };

  return (
    <ToolLayout
      title="Window Glass Generator"
      description="Generate a self-contained Aero glass window — title bar, glossy caption buttons, menu bar, content and status bar. No frameworks, no images: just copy the CSS and HTML."
      controls={
        <>
          <ControlGroup title="Text" icon={Type}>
              <div>
                <Label htmlFor="title">Window Title</Label>
                <Input
                  id="title"
                  value={windowTitle}
                  onChange={(e) => setWindowTitle(e.target.value)}
                  placeholder="Enter window title"
                />
              </div>
              <div>
                <Label htmlFor="content">Content</Label>
                <Textarea
                  id="content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={3}
                  placeholder="Window body content"
                />
              </div>
          </ControlGroup>
          <ControlGroup title="Glass" icon={Palette}>
              <div>
                <Label>Glass Color</Label>
                <div className="flex items-center gap-2">
                  <Select value={selectedColor} onValueChange={setSelectedColor}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(glassColors).map(([key, hex]) => (
                        <SelectItem key={key} value={key}>
                          <span className="flex items-center gap-2">
                            <span className="inline-block border border-black/20 rounded-sm w-3 h-3" style={{ background: hex }} />
                            {key.charAt(0).toUpperCase() + key.slice(1)}
                          </span>
                        </SelectItem>
                      ))}
                      <SelectItem value="custom">(Custom)</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    variant={selectedColor === "custom" ? "secondary" : "link"}
                    onClick={() =>
                      setSelectedColor(
                        selectedColor === "custom" ? "sky" : "custom"
                      )
                    }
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
                    onValueChange={setCustomHue}
                    max={360}
                    min={0}
                    step={1}
                    className="mt-2"
                  />
                  <div
                    className="mt-2 border border-gray-300 rounded-lg h-8"
                    style={{
                      background: `linear-gradient(to right in oklch longer hue, oklch(50% 0.08 0), oklch(50% 0.08 360))`,
                    }}
                  />
                </div>
              )}
              <div>
                <Label>Glass Opacity: {glassOpacity[0].toFixed(2)}</Label>
                <Slider
                  value={glassOpacity}
                  onValueChange={setGlassOpacity}
                  max={0.9}
                  min={0.3}
                  step={0.05}
                  className="mt-2"
                />
              </div>
          </ControlGroup>
          <ControlGroup title="Size & Shape" icon={Ruler}>
              <div>
                <Label>Width: {windowWidth[0]}px</Label>
                <Slider
                  value={windowWidth}
                  onValueChange={setWindowWidth}
                  max={800}
                  min={300}
                  step={10}
                  className="mt-2"
                />
              </div>
              <div>
                <Label>Height: {windowHeight[0]}px</Label>
                <Slider
                  value={windowHeight}
                  onValueChange={setWindowHeight}
                  max={600}
                  min={150}
                  step={10}
                  className="mt-2"
                />
              </div>
              <div>
                <Label>Border Radius: {borderRadius[0]}px</Label>
                <Slider
                  value={borderRadius}
                  onValueChange={setBorderRadius}
                  max={16}
                  min={0}
                  step={1}
                  className="mt-2"
                />
              </div>
          </ControlGroup>
          <ControlGroup title="Parts" icon={AppWindow}>
              <div className="gap-x-6 gap-y-3 grid grid-cols-2">
                <ToolCheckbox checked={showMenuBar} onChange={setShowMenuBar}>Menu Bar</ToolCheckbox>
                <ToolCheckbox checked={showStatusBar} onChange={setShowStatusBar}>Status Bar</ToolCheckbox>
                <ToolCheckbox checked={active} onChange={setActive}>Active (focused)</ToolCheckbox>
                <ToolCheckbox checked={showTaskbar} onChange={setShowTaskbar}>Taskbar (preview only)</ToolCheckbox>
              </div>
          </ControlGroup>
        </>
      }
      preview={
              <AeroBackground
                variant="preview"
                className={cn(
                  "relative flex justify-center items-center p-8 rounded-xl min-h-[400px] overflow-auto",
                  showTaskbar && "pb-16",
                )}
              >
                <div aria-hidden className="absolute inset-0 rounded-[inherit]" style={{ background: PREVIEW_WALLPAPER }} />
                <style>{generateCSS()}</style>
                <div className={active ? "aero-window" : "aero-window inactive"}>
                  <div className="aero-titlebar">
                    <svg
                      className="aero-titlebar-icon"
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden="true"
                    >
                      <rect x="1" y="1" width="14" height="14" rx="2" fill="#4a90d9" />
                      <rect x="4" y="4" width="8" height="1.5" rx="0.75" fill="#fff" />
                      <rect x="4" y="7" width="8" height="1.5" rx="0.75" fill="#fff" />
                      <rect x="4" y="10" width="5" height="1.5" rx="0.75" fill="#fff" />
                    </svg>
                    <span className="aero-titlebar-text">{windowTitle}</span>
                    <div className="aero-caption">
                      <button className="min" type="button" aria-label="Minimize" />
                      <button className="max" type="button" aria-label="Maximize" />
                      <button className="close" type="button" aria-label="Close" />
                    </div>
                  </div>
                  {showMenuBar && (
                    <div className="aero-menubar">
                      <span>File</span>
                      <span>Edit</span>
                      <span>Format</span>
                      <span>View</span>
                      <span>Help</span>
                    </div>
                  )}
                  <div className="aero-body">{content}</div>
                  {showStatusBar && (
                    <div className="aero-statusbar">
                      <span>Ready</span>
                      <span className="aero-status-grow" />
                      <span>100%</span>
                      <span className="aero-gripper" />
                    </div>
                  )}
                </div>
                {showTaskbar && (
                  <PreviewTaskbar
                    tint={getCurrentTint()}
                    opacity={glassOpacity[0]}
                    title={windowTitle}
                    active={active}
                  />
                )}
              </AeroBackground>
      }
      actions={[
        { kind: "copy", label: "Copy CSS", text: generateCSS() },
        { kind: "copy", label: "Copy HTML", text: generateHTML() },
      ]}
      code={
        <CodeOutput
          blocks={[
            { label: "CSS", code: generateCSS(), language: "css" },
            { label: "HTML", code: generateHTML(), language: "html" },
          ]}
        />
      }
    />
  );
}
