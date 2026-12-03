"use client";

import { Terminal, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { parseGitHubInput } from "@/lib/github";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onCommand: (cmd: string) => void;
}

const SUGGESTIONS = [
  { cmd: "hype", desc: "Switch to --hype commentary" },
  { cmd: "roast", desc: "Switch to --roast commentary" },
  { cmd: "ide", desc: "Slide 7: IDE artifact layout" },
  { cmd: "neofetch", desc: "Slide 7: neofetch terminal card" },
  { cmd: "diff", desc: "Slide 7: git diff changelog card" },
  { cmd: "copy image", desc: "Copy 3x PNG card to clipboard" },
  { cmd: "copy link", desc: "Copy shareable URL" },
  { cmd: "whatsapp", desc: "Share card to WhatsApp" },
  { cmd: "x", desc: "Share card to X" },
  { cmd: "compare @leerob", desc: "Run git diff vs @leerob" },
  { cmd: "star", desc: "★ Star Leogabson/GitWrap on GitHub" },
];

export function CommandPalette({
  open,
  onClose,
  onCommand,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setErr(null);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  if (!open) return null;

  const filtered = SUGGESTIONS.filter((s) =>
    s.cmd.toLowerCase().includes(query.trim().toLowerCase())
  );

  const run = (raw: string) => {
    const trimmed = raw.trim().toLowerCase();
    if (!trimmed) return;

    if (trimmed.startsWith("compare ")) {
      const target = raw.trim().slice("compare ".length).trim();
      const parsed = parseGitHubInput(target);
      if (!parsed) {
        setErr("// ERR: usage: compare @username");
        return;
      }
      onCommand(`compare:${parsed}`);
      onClose();
      return;
    }

    const valid = [
      "hype",
      "roast",
      "ide",
      "neofetch",
      "diff",
      "copy image",
      "copy link",
      "whatsapp",
      "x",
      "star",
      "github",
    ];
    if (valid.includes(trimmed)) {
      onCommand(trimmed);
      onClose();
      return;
    }

    setErr(`// ERR: unknown command "${raw.trim()}"`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-20 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-lg border border-white/15 bg-zinc-950 font-mono shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 bg-zinc-900/80 px-3.5 py-2 text-[11px] text-slate-400">
          <span className="flex items-center gap-1.5 text-emerald-400">
            <Terminal className="h-3.5 w-3.5" />
            gitwrap::cli
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command bar"
            className="text-slate-500 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(query);
          }}
          className="flex items-center gap-2 border-b border-white/10 px-3.5 py-2.5"
        >
          <span className="text-sm font-bold text-emerald-400">&gt;</span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (err) setErr(null);
            }}
            placeholder="type a command... (e.g. roast, neofetch, compare @shadcn)"
            className="w-full bg-transparent text-xs text-white placeholder:text-zinc-600 focus:outline-none"
          />
        </form>

        {err && (
          <div className="border-b border-white/10 bg-rose-500/10 px-3.5 py-1.5 text-[11px] text-rose-400">
            {err}
          </div>
        )}

        <div className="max-h-60 overflow-y-auto divide-y divide-white/5">
          {filtered.map((item) => (
            <button
              key={item.cmd}
              type="button"
              onClick={() => run(item.cmd)}
              className="flex w-full items-center justify-between px-3.5 py-2 text-left text-xs transition hover:bg-zinc-900"
            >
              <span className="text-cyan-400">{item.cmd}</span>
              <span className="text-[11px] text-[#64748B]">{item.desc}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
