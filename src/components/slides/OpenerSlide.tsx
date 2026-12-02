"use client";

import { motion } from "framer-motion";
import { Ghost, Lock } from "lucide-react";
import { SpringCounter } from "@/components/SpringCounter";
import type { GitWrapData, ToneMode } from "@/lib/types";
import { getSlideComment } from "@/lib/utils";

interface SlideProps {
  data: GitWrapData;
  mode: ToneMode;
}

export function OpenerSlide({ data, mode }: SlideProps) {
  const proxiedAvatar = `/api/avatar?url=${encodeURIComponent(data.user.avatarUrl)}`;
  const comment = getSlideComment(data, mode, "opener");

  return (
    <div className="relative flex h-full w-full flex-col justify-center px-5 py-6">
      {/* Terminal command header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mb-5 rounded-md border border-white/10 bg-zinc-900/60 px-3 py-2 font-mono text-[11px] text-slate-300"
      >
        <span className="text-emerald-400">$</span> git log --author=
        <span className="text-cyan-400">&quot;{data.user.login}&quot;</span>{" "}
        --since=<span className="text-amber-400">&quot;{data.year}-01-01&quot;</span>
      </motion.div>

      {/* Profile Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.08 }}
        className="flex items-center gap-4 rounded-lg border border-white/10 bg-zinc-900/40 p-4"
      >
        <div className="relative shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={proxiedAvatar}
            alt={data.user.login}
            className="h-16 w-16 rounded-md border border-emerald-500/50 object-cover sm:h-20 sm:w-20"
          />
          <span className="absolute -bottom-1 -right-1 rounded border border-white/10 bg-zinc-950 px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-400">
            {data.year}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="truncate font-mono text-lg font-bold text-white sm:text-xl">
            {data.user.name}
          </h2>
          <p className="font-mono text-xs text-cyan-400">@{data.user.login}</p>
          {data.user.bio && (
            <p className="mt-1.5 line-clamp-2 text-xs text-zinc-400">
              {data.user.bio}
            </p>
          )}
        </div>
      </motion.div>

      {/* Big Stat Reveal */}
      {data.isGhostYear ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.2 }}
          className="mt-4 rounded-lg border border-white/10 bg-zinc-900/50 p-5 text-center"
        >
          <Ghost className="mx-auto mb-2.5 h-8 w-8 text-slate-400" />
          <p className="font-mono text-xl font-bold text-white">GHOST_MODE</p>
          <p className="mt-1.5 text-xs text-zinc-400">
            0 public contributions in {data.year}.
          </p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.2 }}
          className="mt-4 rounded-lg border border-white/10 bg-zinc-900/40 p-5"
        >
          <div className="flex items-center justify-between font-mono text-[11px] text-slate-400">
            <span>total_contributions</span>
            <span className="text-emerald-400">+{data.tier.percentileText}</span>
          </div>

          <div className="mt-2 font-mono text-5xl font-extrabold tracking-tight text-amber-400 sm:text-6xl">
            <SpringCounter value={data.totalContributions} />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3 font-mono text-xs">
            <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-emerald-300">
              tier: {data.tier.label}
            </span>
            {data.hasPrivateContributions && (
              <span className="inline-flex items-center gap-1 rounded border border-white/10 bg-zinc-950 px-2 py-0.5 text-[11px] text-slate-400">
                <Lock className="h-3 w-3" />+{data.restrictedContributionsCount} private
              </span>
            )}
          </div>
        </motion.div>
      )}

      {/* Mode-aware // comment */}
      <motion.p
        key={`${mode}-opener`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.15 }}
        className="mt-4 font-mono text-xs leading-relaxed text-[#64748B]"
      >
        {comment}
      </motion.p>
    </div>
  );
}
