"use client";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useCodeHighlight } from "@/hooks/use-code-highlight";
import { ChevronDown, Code2 } from "lucide-react";

export interface CodeBlock {
  label: string;
  code: string;
  language: string;
}

export function CodeOutput({ blocks }: { blocks: CodeBlock[] }) {
  return (
    <Collapsible className="group/code aero-glass">
      <CollapsibleTrigger className="flex items-center gap-2 hover:bg-white/40 px-6 py-4 w-full font-semibold text-[#0a3d62] text-left transition-colors">
        <Code2 className="w-5 h-5 text-brand-dark" />
        <span className="flex-1">View code ({blocks.map((b) => b.label).join(" & ")})</span>
        <ChevronDown className="w-5 h-5 group-data-[state=open]/code:rotate-180 transition-transform" />
      </CollapsibleTrigger>
      <CollapsibleContent className="space-y-4 px-6 pb-6">
        {blocks.map((b) => (
          <HighlightedCode key={b.label} {...b} />
        ))}
      </CollapsibleContent>
    </Collapsible>
  );
}

function HighlightedCode({ label, code, language }: CodeBlock) {
  const html = useCodeHighlight(code, language);
  return (
    <div>
      <p className="mb-2 font-medium text-slate-700 text-sm">{label}</p>
      {html ? (
        <div dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <pre className="bg-[#282A36] text-[#F8F8F2]">{code}</pre>
      )}
    </div>
  );
}
