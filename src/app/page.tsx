"use client";

import { motion } from "framer-motion";
import { ArrowRight, GitBranch, Terminal } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LoadingTerminal } from "@/components/LoadingTerminal";
import { parseGitHubInput, SUPPORTED_YEARS } from "@/lib/github";
import type { SupportedYear } from "@/lib/types";
import { cn } from "@/lib/utils";

const SAMPLE_PROFILES = ["torvalds", "shadcn", "leerob"] as const;

export default function HomePage() {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [year, setYear] = useState<SupportedYear>(2026);
  const [error, setError] = useState<string | null>(null);
  const [loadingUser, setLoadingUser] = useState<string | null>(null);

  const launchWrap = (rawValue: string) => {
    const parsed = parseGitHubInput(rawValue);
    if (!parsed) {
      setError(
        "// ERR: Enter a valid GitHub username or profile URL (e.g. torvalds, @shadcn)."
      );
      return;
    }
    setError(null);
    setLoadingUser(parsed);
    router.push(`/wrap/${encodeURIComponent(parsed)}?year=${year}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    launchWrap(input);
  };

  if (loadingUser) {
    return <LoadingTerminal username={loadingUser} year={year} />;
  }

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#09090B] px-4 py-16">
      {/* Dot-matrix & blueprint backdrop */}
      <div className="bg-dot-matrix pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_82%)]" />
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[680px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[140px]" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 h-[320px] w-[320px] rounded-full bg-cyan-500/10 blur-[140px]" />

      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center text-center">
        {/* IDE Path Pill */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-7 inline-flex items-center gap-2 rounded-md border border-white/10 bg-zinc-950/90 px-3.5 py-1.5 font-mono text-xs text-slate-400"
        >
          <Terminal className="h-3.5 w-3.5 text-emerald-400" />
          <span>
            <span className="text-emerald-400">~/gitwrap</span>{" "}
            <span className="text-slate-600">|</span> no-oauth{" "}
            <span className="text-slate-600">|</span> public-graphql
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="font-mono text-3xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl"
        >
          Your Year in Code,{" "}
          <span className="text-emerald-400">Wrapped.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.14 }}
          className="mt-4 max-w-xl text-sm text-zinc-400 sm:text-base"
        >
          Paste any GitHub profile URL or handle to generate an IDE-styled
          year-in-review with <code className="font-mono text-cyan-400">--hype</code>{" "}
          &amp; <code className="font-mono text-amber-400">--roast</code> modes,
          plus exportable <code className="font-mono text-emerald-400">neofetch</code>{" "}
          and <code className="font-mono text-emerald-400">git diff</code> cards.
        </motion.p>

        {/* Terminal Command Input */}
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.2 }}
          className="mt-9 w-full overflow-hidden rounded-lg border border-white/10 bg-zinc-950/95 shadow-2xl"
        >
          {/* Editor tab bar */}
          <div className="flex items-center justify-between border-b border-white/10 bg-zinc-900/60 px-3.5 py-2 font-mono text-[11px] text-slate-400">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span>gitwrap.cli.ts</span>
            </div>
            <span className="text-slate-500">utf-8</span>
          </div>

          <div className="flex flex-col gap-2.5 p-2.5 sm:flex-row sm:items-center">
            <div className="flex flex-1 items-center gap-2.5 px-2.5">
              <span className="font-mono text-sm font-bold text-emerald-400">
                $
              </span>
              <GitBranch className="h-4 w-4 shrink-0 text-cyan-400" />
              <input
                type="text"
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="github.com/torvalds or @shadcn"
                aria-label="GitHub profile URL or username"
                className="w-full bg-transparent py-2 font-mono text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
                autoFocus
              />
            </div>

            <div className="flex items-center justify-between gap-2 px-1 sm:px-0">
              <div
                role="group"
                aria-label="Select year"
                className="inline-flex rounded-md border border-white/10 bg-zinc-900 p-0.5"
              >
                {SUPPORTED_YEARS.map((y) => (
                  <button
                    key={y}
                    type="button"
                    onClick={() => setYear(y)}
                    className={cn(
                      "rounded px-2.5 py-1.5 font-mono text-xs font-semibold transition-colors",
                      year === y
                        ? "bg-zinc-800 text-amber-400"
                        : "text-zinc-500 hover:text-zinc-300"
                    )}
                  >
                    {y}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-emerald-500 px-4 py-2.5 font-mono text-xs font-bold text-zinc-950 transition hover:bg-emerald-400 active:scale-[0.99] sm:flex-initial"
              >
                <span>run gitwrap</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </motion.form>

        {error && (
          <p className="mt-3 w-full text-left font-mono text-xs text-rose-400">
            {error}
          </p>
        )}

        {/* Quick-try sample chips */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.3 }}
          className="mt-6 flex flex-wrap items-center justify-center gap-2 font-mono text-xs text-slate-500"
        >
          <span>{`// samples:`}</span>
          {SAMPLE_PROFILES.map((handle) => (
            <button
              key={handle}
              type="button"
              onClick={() => launchWrap(handle)}
              className="rounded-md border border-white/10 bg-zinc-950 px-3 py-1 text-cyan-400 transition-colors hover:border-emerald-500/40 hover:text-emerald-300"
            >
              @{handle}
            </button>
          ))}
        </motion.div>
      </div>
    </main>
  );
}
