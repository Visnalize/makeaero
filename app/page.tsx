import type { Metadata } from "next";
import { SITE_NAME, SITE_URL, defaultOpenGraph, defaultTwitter, websiteJsonLd } from "@/lib/seo";
import { AeroBackground } from "@/components/aero-background";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";

const HOME_TITLE = `${SITE_NAME} - Frutiger Aero Style Generator`;
const HOME_DESCRIPTION =
  "Your go-to tools for creating authentic Frutiger Aero styles — glossy buttons, shiny orbs, glass window frames, dreamy wallpapers, and profile pictures, all customizable and filled with nostalgia.";

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESCRIPTION,
  keywords: [
    "frutiger aero",
    "aero style generator",
    "frutiger aero CSS",
    "Windows 7 aero",
    "glossy UI CSS",
    "aero glass effect",
    "glass morphism",
    "aero design tools",
    "frutiger aero wallpaper generator",
    "frutiger aero pfp generator",
    "aero profile picture",
    "soap bubble CSS",
  ],
  openGraph: {
    ...defaultOpenGraph,
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    url: SITE_URL,
  },
  twitter: {
    ...defaultTwitter,
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },
  alternates: {
    canonical: SITE_URL,
  },
};

const features = [
  {
    href: "/button",
    title: "Button Generator",
    description:
      "Create authentic Frutiger Aero-style buttons with customizable sizes, colors, and glossy effects.",
    preview: (
      <div
        className="relative rounded-full w-28 h-10 overflow-hidden"
        style={{
          background: "linear-gradient(to bottom, oklch(45% 0.2 140 / 0.75), oklch(75% 0.2 140 / 0.8))",
          boxShadow: "0 4px 4px rgba(0,0,0,0.3)",
        }}
      >
        <div
          className="top-[4%] right-3 left-3 absolute rounded-full h-[40%]"
          style={{
            background: "linear-gradient(to bottom, rgba(255,255,255,0.8), rgba(255,255,255,0.1))",
          }}
        />
        <span className="absolute inset-0 flex justify-center items-center font-bold text-green-950 text-xs">
          Accept
        </span>
        <div className="home-sheen" />
      </div>
    ),
  },
  {
    href: "/orb",
    title: "Glossy Orb Generator",
    description:
      "Generate glossy orb effects — as CSS code or as an image with your own logo embedded inside.",
    preview: (
      <div
        className="relative rounded-full w-16 h-16 home-float"
        style={{
          background:
            "radial-gradient(circle at 50% 88%, oklch(92% 0.15 245 / 0.75), transparent 40%), radial-gradient(120% 120% at 50% 90%, oklch(78% 0.15 245), oklch(58% 0.15 245) 45%, oklch(30% 0.15 245))",
          boxShadow:
            "inset 0 0 0 1px oklch(25% 0.15 245 / 0.6), inset 0 0 6px oklch(25% 0.15 245 / 0.5), 0 2px 4px oklch(25% 0.15 245 / 0.35)",
        }}
      >
        <div
          className="absolute rounded-full"
          style={{
            top: "3%",
            left: "17%",
            width: "66%",
            height: "46%",
            background: "linear-gradient(rgba(255,255,255,0.85), rgba(255,255,255,0.04))",
          }}
        />
      </div>
    ),
  },
  {
    href: "/window-glass",
    title: "Window Glass Generator",
    description:
      "Generate Windows 7 Aero-style glass window frames with customizable content and glass effects.",
    preview: (
      <div
        className="relative px-[3px] pb-[3px] rounded-[4px] w-32 overflow-hidden"
        style={{
          background:
            "linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.3) 34%, transparent 40%), linear-gradient(rgba(255,255,255,0.4), rgba(255,255,255,0.08) 12px), rgba(120,170,230,0.75)",
          boxShadow: "0 0 0 1px rgba(0,0,0,0.55), inset 0 0 0 1px rgba(255,255,255,0.55), 0 2px 8px rgba(0,0,0,0.3)",
        }}
      >
        <div className="flex items-start gap-1 h-4">
          <span className="flex-1 mt-[3px] text-[6px] text-black/80 truncate" style={{ textShadow: "0 0 3px #fff" }}>
            Untitled - Notepad
          </span>
          <div className="flex border border-black/50 border-t-0 rounded-b-[2px] overflow-hidden">
            <span className="border-black/40 border-r w-[7px] h-[6px]" style={{ background: "linear-gradient(rgba(255,255,255,0.6), rgba(255,255,255,0.3) 50%, rgba(0,0,0,0.15) 50%)" }} />
            <span className="border-black/40 border-r w-[7px] h-[6px]" style={{ background: "linear-gradient(rgba(255,255,255,0.6), rgba(255,255,255,0.3) 50%, rgba(0,0,0,0.15) 50%)" }} />
            <span className="w-[12px] h-[6px]" style={{ background: "linear-gradient(#e6a99f, #d78a7c 50%, #c74a33 50%)" }} />
          </div>
        </div>
        <div className="bg-white border border-black/50 h-10" />
        <div className="home-sheen" />
      </div>
    ),
  },
  {
    href: "/wallpaper",
    title: "Wallpaper Generator",
    description:
      "Generate the iconic Frutiger Aero desktop wallpaper — sunlit clouds, light rays, underwater scenes and aurora nights.",
    preview: (
      <div
        className="relative rounded-md w-32 h-16 overflow-hidden"
        style={{
          background:
            "radial-gradient(circle at 80% 18%, #fff 0 4%, rgba(255,252,235,0.6) 12%, transparent 45%), radial-gradient(60% 30% at 25% 40%, rgba(255,255,255,0.9), transparent), radial-gradient(45% 22% at 60% 55%, rgba(255,255,255,0.7), transparent), radial-gradient(75% 45% at 25% 104%, hsl(105, 62%, 48%) 0 70%, transparent 71%), radial-gradient(80% 40% at 85% 108%, hsl(130, 32%, 60%) 0 70%, transparent 71%), linear-gradient(hsl(210, 78%, 42%), hsl(205, 68%, 66%) 50%, hsl(200, 50%, 85%))",
          boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
        }}
      >
        <div
          className="absolute rounded-full w-5 h-5 home-bubble"
          style={{
            top: "22%",
            left: "14%",
            background: "radial-gradient(circle at 32% 28%, rgba(255,255,255,0.9) 0 12%, transparent 22%), radial-gradient(rgba(255,255,255,0.02) 70%, rgba(190,220,255,0.6) 96%, transparent)",
          }}
        />
        <div
          className="absolute rounded-full w-3 h-3 home-bubble [animation-delay:-1.5s]"
          style={{ top: "50%", left: "62%", background: "radial-gradient(rgba(255,255,255,0.02) 70%, rgba(255,220,240,0.7) 96%, transparent)" }}
        />
        <div
          className="absolute rounded-full w-2 h-2 home-bubble [animation-delay:-3s]"
          style={{ top: "30%", left: "48%", background: "radial-gradient(rgba(255,255,255,0.02) 65%, rgba(255,255,255,0.7) 96%, transparent)" }}
        />
      </div>
    ),
  },
  {
    href: "/pfp",
    title: "PFP Generator",
    description:
      "Make a glossy Aero profile picture — your photo, initials, or an emoji on a dreamy scene with an iridescent bubble rim.",
    preview: (
      <div className="relative w-16 h-16">
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 76% 16%, rgba(255,252,240,0.9), transparent 40%), radial-gradient(70% 30% at 40% 95%, rgba(255,255,255,0.95), transparent), radial-gradient(circle, transparent 55%, hsl(205 60% 15% / 0.3)), linear-gradient(hsl(205,80%,48%), hsl(205,72%,68%) 55%, hsl(205,55%,86%))",
            boxShadow: "0 0 0 1px hsl(205 40% 20% / 0.35), 0 3px 10px rgba(0,0,0,0.3)",
          }}
        />
        <div
          className="absolute inset-0 rounded-full home-spin"
          style={{
            background: "conic-gradient(from 150deg, #f6c6d0, #f8e2bb, #cdf2c6, #bfe3f8, #d9cbf5, #f5c9e6, #f6c6d0)",
            WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1.5px))",
            mask: "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1.5px))",
          }}
        />
        <span
          className="absolute inset-0 flex justify-center items-center pt-px font-bold text-white text-base"
          style={{ textShadow: "0 0 1px hsl(205 60% 20% / 0.5), 0 1px 3px hsl(205 60% 15% / 0.45)" }}
        >
          AE
        </span>
        <div className="absolute inset-0 rounded-full overflow-hidden">
          <div
            className="absolute rounded-[50%]"
            style={{ top: "-38%", left: "-12%", width: "124%", height: "88%", background: "linear-gradient(rgba(255,255,255,0.55) 40%, rgba(255,255,255,0.06))" }}
          />
        </div>
      </div>
    ),
  },
];

export default function HomePage() {
  return (
    <AeroBackground variant="page" className="flex flex-col px-4 sm:px-6 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd()) }}
      />
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-10 text-center">
          <h1 className="aero-title mb-4 font-bold text-4xl sm:text-5xl">Make Aero</h1>
          <p className="aero-subtitle mx-auto max-w-xl sm:text-lg">
            Free tools for Frutiger Aero art: glossy buttons, orbs, glass windows,
            wallpapers and profile pictures. Change every detail, then download a
            PNG or copy the CSS.
          </p>
          <a href="#tools" className="inline-flex items-center gap-2 mt-6 px-6 py-2.5 rounded-full font-semibold aero-btn">
            Pick a tool
            <ArrowDown className="w-4 h-4" />
          </a>
        </div>

        <div id="tools" className="flex flex-wrap justify-center gap-6 scroll-mt-20">
          {features.map((feature) => (
            <Link
              key={feature.href}
              href={feature.href}
              className="group block w-full sm:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)]"
            >
              <div className="flex flex-col p-6 h-full transition-all group-hover:-translate-y-1 duration-300 aero-glass group-hover:shadow-[0_16px_40px_rgba(29,84,148,0.28)]">
                <div className="flex justify-center items-center mb-5 rounded-xl h-36 aero-stage">
                  <div className="scale-[1.35]">{feature.preview}</div>
                </div>
                <h2 className="mb-2 font-semibold text-[#0a3d62] text-lg">{feature.title}</h2>
                <p className="flex-1 text-slate-700 text-sm leading-relaxed">{feature.description}</p>
                <span className="inline-flex items-center gap-1 mt-4 font-semibold text-brand-dark text-sm">
                  Open
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AeroBackground>
  );
}
