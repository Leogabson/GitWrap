"use client";

import { motion } from "framer-motion";
import { ArrowRight, GitBranch, GitCompare } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { GitHubStarButton } from "@/components/GitHubStarButton";
import { GitwrapLogo } from "@/components/GitwrapLogo";
import { LoadingTerminal } from "@/components/LoadingTerminal";
import { parseGitHubInput, SUPPORTED_YEARS } from "@/lib/github";
import type { SupportedYear } from "@/lib/types";
import { cn } from "@/lib/utils";

const SAMPLE_PROFILES = ["torvalds", "shadcn", "leerob"] as const;
const SAMPLE_DIFFS: Array<[string, string]> = [
  ["shadcn", "leerob"],
  ["torvalds", "shadcn"],
];

export default function HomePage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [tab, setTab] = useState<"wrap" | "diff">("wrap");
  const [input, setInput] = useState("");
  const [userA, setUserA] = useState("");
  const [userB, setUserB] = useState("");
  const [year, setYear] = useState<SupportedYear>(2026);
  const [error, setError] = useState<string | null>(null);
  const [pendingTarget, setPendingTarget] = useState<string | null>(null);

  const launchWrap = (rawValue: string) => {
    const parsed = parseGitHubInput(rawValue);
    if (!parsed) {
      setError(
        "// ERR: Enter a valid GitHub username or profile URL (e.g. torvalds, @shadcn)."
      );
      return;
    }
    setError(null);
    setPendingTarget(parsed);
    startTransition(() => {
      router.push(`/wrap/${encodeURIComponent(parsed)}?year=${year}`);
    });
  };

  const launchDiff = (rawA: string, rawB: string) => {
    const parsedA = parseGitHubInput(rawA);
    const parsedB = parseGitHubInput(rawB);
    if (!parsedA || !parsedB) {
      setError(
        "// ERR: Enter two valid GitHub usernames or profile URLs to run git diff."
      );
      return;
    }
    setError(null);
    setPendingTarget(`${parsedA}..${parsedB}`);
    startTransition(() => {
      router.push(
        `/diff/${encodeURIComponent(parsedA)}/${encodeURIComponent(parsedB)}?year=${year}`
      );
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === "wrap") {
      launchWrap(input);
    } else {
      launchDiff(userA, userB);
    }
  };

  if (isPending && pendingTarget) {
    return <LoadingTerminal username={pendingTarget} year={year} />;
  }

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#09090B] px-4 py-16">
      {/* Dot-matrix & blueprint backdrop */}
      <div className="bg-dot-matrix pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_82%)]" />
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[680px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[140px]" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 h-[320px] w-[320px] rounded-full bg-cyan-500/10 blur-[140px]" />

      {/* Top Navigation Bar */}
      <header className="absolute inset-x-0 top-0 z-20 mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
        <GitwrapLogo size={20} textClassName="text-sm text-zinc-100" />
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1 rounded-md border border-[#27272A] bg-[#121215] px-2 py-1.5 font-mono text-[11px] text-slate-400 sm:inline-flex">
            ⌘K
          </span>
          <GitHubStarButton variant="navbar" />
        </div>
      </header>

      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center text-center">
        {/* Brand Lockup Pill */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-7 inline-flex items-center gap-2.5 rounded-md border border-white/10 bg-zinc-950/90 px-3.5 py-1.5 font-mono text-xs text-slate-400"
        >
          <GitwrapLogo size={18} textClassName="text-xs text-emerald-400" />
          <span className="text-slate-600">|</span>
          <span>no-oauth</span>
          <span className="text-slate-600">|</span>
          <span>public-graphql</span>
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
          or compare two devs head-to-head with{" "}
          <code className="font-mono text-emerald-400">git diff</code>.
        </motion.p>

        {/* Terminal Mode Tabs + Command Input */}
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.2 }}
          className="mt-9 w-full overflow-hidden rounded-lg border border-white/10 bg-zinc-950/95 shadow-2xl"
        >
          {/* Editor tab bar with git wrap | git diff */}
          <div className="flex items-center justify-between border-b border-white/10 bg-zinc-900/60 px-2.5 py-1.5 font-mono text-[11px] text-slate-400">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setTab("wrap");
                  setError(null);
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded px-2.5 py-1 transition-colors",
                  tab === "wrap"
                    ? "bg-zinc-950 text-emerald-400 border border-white/10"
                    : "text-slate-500 hover:text-slate-300"
                )}
              >
                <GitBranch className="h-3 w-3" />
                <span>git wrap</span>
                <span className="hidden text-[10px] text-slate-500 sm:inline">
                  (Single)
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab("diff");
                  setError(null);
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded px-2.5 py-1 transition-colors",
                  tab === "diff"
                    ? "bg-zinc-950 text-cyan-400 border border-white/10"
                    : "text-slate-500 hover:text-slate-300"
                )}
              >
                <GitCompare className="h-3 w-3" />
                <span>git diff</span>
                <span className="hidden text-[10px] text-slate-500 sm:inline">
                  (Compare 2 Devs)
                </span>
              </button>
            </div>
            <span className="hidden text-slate-500 sm:inline">utf-8</span>
          </div>

          {tab === "wrap" ? (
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
          ) : (
            <div className="flex flex-col gap-2.5 p-2.5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="flex items-center gap-2 rounded-md border border-white/10 bg-zinc-900/60 px-3 py-2">
                  <span className="font-mono text-[10px] font-bold text-cyan-400">
                    base
                  </span>
                  <input
                    type="text"
                    value={userA}
                    onChange={(e) => {
                      setUserA(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="@userA"
                    aria-label="Base GitHub username"
                    className="w-full bg-transparent font-mono text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-2 rounded-md border border-white/10 bg-zinc-900/60 px-3 py-2">
                  <span className="font-mono text-[10px] font-bold text-emerald-400">
                    head
                  </span>
                  <input
                    type="text"
                    value={userB}
                    onChange={(e) => {
                      setUserB(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="@userB"
                    aria-label="Head GitHub username"
                    className="w-full bg-transparent font-mono text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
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
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-cyan-400 px-4 py-2.5 font-mono text-xs font-bold text-zinc-950 transition hover:bg-cyan-300 active:scale-[0.99] sm:flex-initial"
                >
                  <GitCompare className="h-3.5 w-3.5" />
                  <span>Run git diff</span>
                </button>
              </div>
            </div>
          )}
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
          {tab === "wrap"
            ? SAMPLE_PROFILES.map((handle) => (
                <button
                  key={handle}
                  type="button"
                  onClick={() => launchWrap(handle)}
                  className="rounded-md border border-white/10 bg-zinc-950 px-3 py-1 text-cyan-400 transition-colors hover:border-emerald-500/40 hover:text-emerald-300"
                >
                  @{handle}
                </button>
              ))
            : SAMPLE_DIFFS.map(([a, b]) => (
                <button
                  key={`${a}-${b}`}
                  type="button"
                  onClick={() => launchDiff(a, b)}
                  className="rounded-md border border-white/10 bg-zinc-950 px-3 py-1 text-cyan-400 transition-colors hover:border-emerald-500/40 hover:text-emerald-300"
                >
                  {a} vs {b}
                </button>
              ))}
        </motion.div>
      </div>
    </main>
  );
}
