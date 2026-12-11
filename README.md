# Make Aero

Your go-to tools for creating authentic **Frutiger Aero** styles - glossy buttons, shiny orbs, glass window frames, dreamy wallpapers, and profile pictures, all customizable and filled with nostalgia.

**[makeaero.com](https://makeaero.com)**

## Features

### Button Generator

Create Frutiger Aero-style buttons with customizable sizes, colors, and glossy effects using the OKLCH color system. Copy the generated CSS and HTML to use anywhere.

- 10 color presets + custom hue picker
- Adjustable saturation and glow intensity
- 3 size variants (small, medium, large) and 3 shapes (pill, rounded, Aero rect)
- Optional diagonal glass shine sweep — the classic Web 2.0 glare streak
- Period-authentic font choices (Lucida Grande, Segoe UI, Myriad Pro, Tahoma)
- Live preview with instant CSS output

### Glossy Orb Generator

Generate glossy orb and soap-bubble effects in two modes:

- **CSS Orb** - configure size, color, saturation, and gloss intensity to generate pure CSS code: a layered glass sphere with a bottom glow, thin rim and crisp top highlight
- **Image Orb** - upload your own logo or image; it is set inside the glass with a soft edge. Download as a high-res PNG
- **Soap Bubble style** - switch either mode to a transparent, thin-film glass bubble with an iridescent rainbow rim, available as CSS or a downloadable transparent PNG

### Window Glass Generator

Generate a self-contained Windows 7 Aero-style glass window — our own implementation with **zero dependencies** (no framework, no icon fonts, no images). Copy the CSS and HTML and drop it on any background.

- Configurable window title, dimensions, and body content
- The 16 Windows 7 glass colors plus a custom hue, opacity and border-radius controls, with real `backdrop-filter` blur, glass streaks and afterglow
- Caption buttons (minimize/maximize/close) at Windows 7 sizes, drawn in pure CSS with the real Aero colors and hover glows
- Optional menu bar (File, Edit, Format, View, Help) and status bar with resize gripper
- Active / inactive (focused) window states
- Copy both CSS and HTML output

### Aero Wallpaper Generator

Generate the iconic Frutiger Aero wallpaper across a range of scenes — sunlit clouds, green hills, underwater light and aurora nights, with floating iridescent bubbles.

- **Scene presets** - Clear Sky, Meadow, Sunset, Underwater, and Aurora Night, one click away
- **3 environments** - Day Sky, Underwater (surface caustics + light shafts), and Night (aurora curtains + stars over dark hills)
- 5 resolution presets (Desktop HD, 2K, Square, Mobile, Modern phone)
- 5 color presets + custom hue picker, adjustable sun position
- Noise-based clouds, light rays, caustics and aurora, so no two shapes repeat
- Depth layers: near and far clouds and hills, softer bubbles in the distance
- Color grading, vignette and film grain
- Adjustable bubbles, bokeh/stars and cloud cover, with a shuffleable random layout
- Download as a high-res PNG, or copy a lightweight CSS background

### Aero PFP Generator

Make a glossy Frutiger Aero profile picture (avatar) and download it as a transparent PNG.

- Content: upload a photo/logo, or use **initials** (with color) or an **emoji**
- Aero scene backgrounds: Sky, Meadow, Underwater, Sunset, Aurora Night, or a solid glossy color, with a custom hue picker
- Glossy initials with a soft shadow in the scene color
- Circle or rounded-square (squircle) shape
- Glossy Web 2.0 sheen with adjustable intensity
- Rim styles: none, glossy ring, or iridescent bubble
- Export at 256, 512, or 1024 px, with a shuffleable background layout

## Tech Stack

- [Next.js](https://nextjs.org) 15 (App Router, static export)
- [React](https://react.dev) 19
- [Tailwind CSS](https://tailwindcss.com) v3
- [shadcn/ui](https://ui.shadcn.com) components
- [Shiki](https://shiki.style) for syntax highlighting
- Canvas API for image generation

## Development

```bash
pnpm install
pnpm dev
```

Build for production:

```bash
pnpm build
```

The site is statically exported to the `out/` directory.

## Related Projects

- [Win7 Simu](https://visnalize.com/win7simu) - Windows 7 simulator in the browser
- [Brick 1100](https://visnalize.com/brick1100) - Nokia 1100 simulator

## License

MIT
