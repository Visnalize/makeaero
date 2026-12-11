import { AERO_HOME_URL, BRICK_1100_URL, WIN7_SIMU_URL } from "@/lib/links";

const projects = [
  { href: AERO_HOME_URL, label: "Aero Home" },
  { href: WIN7_SIMU_URL, label: "Win7 Simu" },
  { href: BRICK_1100_URL, label: "Brick 1100" },
];

export function SiteFooter() {
  return (
    <footer className="flex justify-center px-6 py-8">
      <div className="aero-glass px-6 py-4 text-slate-600 text-sm text-center">
        <p className="aero-subtitle">Retro fan? Check out our other projects</p>
        <p className="mt-1">
          {projects.map((p, i) => (
            <span key={p.href}>
              {i > 0 && " - "}
              <a href={p.href} target="_blank" className="font-medium text-brand-dark hover:underline">
                {p.label}
              </a>
            </span>
          ))}
        </p>
      </div>
    </footer>
  );
}
