export function DownloadTip({ text, linkLabel, href }: { text: string; linkLabel: string; href: string }) {
  return (
    <p className="mt-3 text-slate-700 text-sm text-center">
      {text}{" "}
      <a href={href} target="_blank" rel="noopener noreferrer" className="font-medium text-brand-dark hover:underline">
        {linkLabel}
      </a>
    </p>
  );
}
