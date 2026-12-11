import GitHub from "@/components/icon/github";
import { AERO_HOME_URL, BRICK_1100_URL, WIN7_SIMU_URL } from "@/lib/links";
import { TOOLS } from "@/lib/tools";
import Link from "next/link";

const projects = [
  { href: AERO_HOME_URL, label: "Aero Home", note: "Windows 7 look for Android" },
  { href: WIN7_SIMU_URL, label: "Win7 Simu", note: "Windows 7 in your browser" },
  { href: BRICK_1100_URL, label: "Brick 1100", note: "A classic brick phone on your smartphone" },
];

const linkClass = "text-slate-700 hover:text-brand-dark hover:underline";

export function SiteFooter() {
  return (
    <footer className="mt-8 aero-header border-t border-white/70">
      <div className="gap-8 grid sm:grid-cols-3 mx-auto px-6 py-10 max-w-6xl text-sm">
        <div>
          <p className="mb-2 font-bold text-[#0a3d62] text-lg">Make Aero</p>
          <p className="text-slate-700">Free tools for Frutiger Aero art.</p>
          <p className="mt-3 text-slate-700">
            A project by{" "}
            <a href="https://visnalize.com" target="_blank" className="font-medium text-brand-dark hover:underline">
              Visnalize
            </a>
          </p>
          <a
            href="https://github.com/Visnalize/makeaero"
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-2 mt-3 ${linkClass}`}
          >
            <GitHub className="w-4 h-4" />
            Source on GitHub
          </a>
        </div>
        <nav>
          <p className="mb-2 font-semibold text-[#0a3d62]">Tools</p>
          <ul className="space-y-1.5">
            {TOOLS.map((t) => (
              <li key={t.href}>
                <Link href={t.href} className={linkClass}>
                  {t.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/about" className={linkClass}>
                About
              </Link>
            </li>
          </ul>
        </nav>
        <div>
          <p className="mb-2 font-semibold text-[#0a3d62]">Retro fan? Try our other projects</p>
          <ul className="space-y-1.5">
            {projects.map((p) => (
              <li key={p.href}>
                <a href={p.href} target="_blank" className="font-medium text-brand-dark hover:underline">
                  {p.label}
                </a>
                <span className="text-slate-600"> — {p.note}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
