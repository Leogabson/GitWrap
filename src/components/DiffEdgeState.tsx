"use client";

import { ArrowLeft, GitCompare, UserX } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { GitwrapIcon } from "@/components/GitwrapLogo";
import { parseGitHubInput } from "@/lib/github";
import type { SupportedYear } from "@/lib/types";

interface DiffEdgeStateProps {
  kind: "same-user" | "not-found" | "error";
  userA: string;
  userB: string;
  year: SupportedYear;
  failedHandle?: string;
  message?: string;
}

export function DiffEdgeState({
  kind,
  userA,
  userB,
  year,
  failedHandle,
  message,
}: DiffEdgeStateProps) {
  const router = useRouter();
  const isBaseFailed =
    failedHandle?.toLowerCase() === userA.toLowerCase();
  const [replacement, setReplacement] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const handleFixSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseGitHubInput(replacement);
    if (!parsed) {
      setErr("// ERR: Enter a valid GitHub handle or URL.");
      return;
    }
    const nextA = kind === "same-user" ? userA : isBaseFailed ? parsed : userA;
    const nextB = kind === "same-user" ? parsed : isBaseFailed ? userB : parsed;
    router.push(
      `/diff/${encodeURIComponent(nextA)}/${encodeURIComponent(nextB)}?year=${year}`
    );
  };

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-[#09090B] px-6">
      <div className="bg-dot-matrix pointer-events-none fixed inset-0 opacity-60" />

      <div className="relative z-10 w-full max-w-lg rounded-lg border border-white/10 bg-zinc-950 p-6 font-mono shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3 text-xs text-slate-400">
          <span className="flex items-center gap-2 text-cyan-400">
            <GitwrapIcon size={16} />
            git diff @{userA}..@{userB}
          </span>
          <span>{year}</span>
        </div>

        {kind === "same-user" ? (
          <div className="space-y-3">
            <div className="flex items-center gap-2.5 text-emerald-400">
              <GitCompare className="h-5 w-5" />
              <h1 className="text-base font-bold text-white">
                working tree clean
              </h1>
            </div>
            <p className="rounded-md border border-white/10 bg-zinc-900/60 p-3 text-xs text-[#64748B]">
              {`// nothing to diff, working tree clean (you vs. yourself)`}
            </p>
            <p className="text-xs text-zinc-400">
              Pick an opponent to compare against{" "}
              <span className="text-cyan-400">@{userA}</span>:
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center gap-2.5 text-rose-400">
              <UserX className="h-5 w-5" />
              <h1 className="text-base font-bold text-white">
                {failedHandle
                  ? `Could not resolve @${failedHandle}`
                  : "Diff Failed"}
              </h1>
            </div>
            <p className="text-xs text-zinc-400">
              {message || "One of the GitHub handles could not be loaded."}
            </p>
          </div>
        )}

        {(kind === "same-user" || kind === "not-found") && (
          <form onSubmit={handleFixSubmit} className="mt-4 flex gap-2">
            <input
              type="text"
              value={replacement}
              onChange={(e) => {
                setReplacement(e.target.value);
                if (err) setErr(null);
              }}
              placeholder={
                kind === "same-user"
                  ? "Enter opponent (e.g. shadcn)"
                  : `Fix @${failedHandle || "username"}`
              }
              className="flex-1 rounded-md border border-white/10 bg-zinc-900 px-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:border-emerald-500/50 focus:outline-none"
              autoFocus
            />
            <button
              type="submit"
              className="rounded-md bg-emerald-500 px-4 py-2 text-xs font-bold text-zinc-950 transition hover:bg-emerald-400"
            >
              run diff
            </button>
          </form>
        )}

        {err && <p className="mt-2 text-xs text-rose-400">{err}</p>}

        <div className="mt-5 border-t border-white/10 pt-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to ~/gitwrap</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
