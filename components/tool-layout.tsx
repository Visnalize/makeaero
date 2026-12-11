"use client";

import { AeroBackground } from "@/components/aero-background";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { Check, ChevronDown, Copy, Download, type LucideIcon } from "lucide-react";
import { useState } from "react";

export type ToolAction =
  | { kind: "download"; label: string; onClick: () => void }
  | { kind: "copy"; label: string; text: string };

export function ToolLayout({
  title,
  description,
  toolbar,
  controls,
  preview,
  actions,
  afterActions,
  code,
}: {
  title: string;
  description: React.ReactNode;
  toolbar?: React.ReactNode;
  controls: React.ReactNode;
  preview: React.ReactNode;
  actions: ToolAction[];
  afterActions?: React.ReactNode;
  code?: React.ReactNode;
}) {
  return (
    <AeroBackground variant="page" className="flex flex-col px-4 sm:px-6 py-10">
      <div className="mx-auto w-full max-w-6xl">
        <div className="mb-8 text-center">
          <h1 className="aero-title mb-3 font-bold text-3xl sm:text-4xl">{title}</h1>
          <p className="aero-subtitle mx-auto max-w-xl">{description}</p>
        </div>

        {toolbar && <div className="flex justify-center mb-6">{toolbar}</div>}

        <div className="items-start gap-6 lg:gap-8 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="lg:top-20 lg:sticky lg:order-2 aero-glass p-4 sm:p-6">
            {preview}
            <ActionBar actions={actions} />
            {afterActions}
          </div>
          <div className="lg:order-1 aero-glass p-2 sm:p-3">{controls}</div>
        </div>

        {code && <div className="mt-8">{code}</div>}
      </div>
    </AeroBackground>
  );
}

export function ControlGroup({
  title,
  icon: Icon,
  defaultOpen = true,
  children,
}: {
  title: string;
  icon?: LucideIcon;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Collapsible defaultOpen={defaultOpen} className="group/cg border-white/70 [&:not(:last-child)]:border-b">
      <CollapsibleTrigger className="flex items-center gap-2 hover:bg-white/50 px-3 py-3 rounded-xl w-full font-semibold text-[#0a3d62] text-left transition-colors">
        {Icon && <Icon className="w-4 h-4 text-brand-dark" />}
        <span className="flex-1">{title}</span>
        <ChevronDown className="w-4 h-4 group-data-[state=open]/cg:rotate-180 transition-transform" />
      </CollapsibleTrigger>
      <CollapsibleContent className="space-y-5 px-3 pt-1 pb-5">{children}</CollapsibleContent>
    </Collapsible>
  );
}

function ActionBar({ actions }: { actions: ToolAction[] }) {
  const [copied, setCopied] = useState<string | null>(null);

  const copy = (label: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied((c) => (c === label ? null : c)), 2000);
  };

  return (
    <div className="flex flex-wrap gap-3 mt-4">
      {actions.map((a, i) => {
        const primary = i === 0;
        const isCopied = a.kind === "copy" && copied === a.label;
        const Icon = a.kind === "download" ? Download : isCopied ? Check : Copy;
        return (
          <Button
            key={a.label}
            variant={primary ? "aero" : "aeroSoft"}
            className={cn(primary ? "flex-[2_1_12rem]" : "flex-[1_1_8rem]")}
            onClick={() => (a.kind === "download" ? a.onClick() : copy(a.label, a.text))}
          >
            <Icon className="mr-2 w-4 h-4" />
            {isCopied ? "Copied!" : a.label}
          </Button>
        );
      })}
    </div>
  );
}

export function ToolCheckbox({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex items-center gap-2 text-slate-800 text-sm cursor-pointer">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="rounded" />
      {children}
    </label>
  );
}
