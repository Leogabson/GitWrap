"use client";

import { motion } from "framer-motion";
import { Ghost, Lock, Sparkles } from "lucide-react";
import { SpringCounter } from "@/components/SpringCounter";
import type { GitWrapData } from "@/lib/types";

interface SlideProps {
  data: GitWrapData;
}

export function OpenerSlide({ data }: SlideProps) {
  const proxiedAvatar = `/api/avatar?url=${encodeURIComponent(data.user.avatarUrl)}`;

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center px-6 py-10 text-center">
      {/* Glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/20 blur-[90px]" />

      {/* Year pill */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1 font-mono text-xs font-semibold tracking-widest text-emerald-300 uppercase"
      >
        <Sparkles className="h-3.5 w-3.5" />
        <span>{data.year} GitHub Wrapped</span>
      </motion.div>

      {/* Avatar with glowing ring */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 180, damping: 16, delay: 0.1 }}
        className="relative mb-5"
      >
        <div className="absolute -inset-1.5 rounded-full bg-gradient-to-tr from-emerald-400 via-cyan-400 to-violet-500 opacity-80 blur-md" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={proxiedAvatar}
          alt={data.user.login}
          className="relative h-24 w-24 rounded-full border-2 border-zinc-950 object-cover sm:h-28 sm:w-28"
        />
      </motion.div>

      {/* Name & Handle */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.2 }}
      >
        <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {data.user.name}
        </h2>
        <p className="mt-1 font-mono text-sm text-zinc-400">
          @{data.user.login}
        </p>
        {data.user.bio && (
          <p className="mx-auto mt-3 max-w-sm line-clamp-2 text-xs text-zinc-400 sm:text-sm">
            {data.user.bio}
          </p>
        )}
      </motion.div>

      {/* Big Stat Reveal */}
      {data.isGhostYear ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 backdrop-blur-md"
        >
          <Ghost className="mx-auto mb-3 h-10 w-10 text-zinc-400" />
          <p className="font-mono text-2xl font-bold text-zinc-100">
            Ghost Mode
          </p>
          <p className="mt-2 max-w-xs text-xs text-zinc-400">
            0 public contributions in {data.year}. Either shipping in stealth
            mode or enjoying an offline year.
          </p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.32 }}
          className="mt-8 flex flex-col items-center"
        >
          <span className="font-mono text-xs tracking-widest text-zinc-400 uppercase">
            Total Contributions
          </span>
          <div className="mt-1 bg-gradient-to-r from-emerald-300 via-cyan-300 to-violet-300 bg-clip-text font-mono text-6xl font-extrabold tracking-tight text-transparent sm:text-7xl">
            <SpringCounter value={data.totalContributions} />
          </div>

          {/* Tier Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.55 }}
            className="mt-5 inline-flex items-center gap-2 rounded-full border border-zinc-700/70 bg-zinc-900/80 px-4 py-1.5 text-xs font-semibold text-zinc-100 shadow-lg"
          >
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: data.tier.color }}
            />
            <span>{data.tier.label}</span>
            <span className="text-zinc-500">·</span>
            <span className="font-mono text-emerald-400">
              {data.tier.percentileText}
            </span>
          </motion.div>
        </motion.div>
      )}

      {/* Private contributions note */}
      {data.hasPrivateContributions && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="mt-6 inline-flex items-center gap-1.5 rounded-lg border border-zinc-800/80 bg-zinc-900/50 px-3 py-1.5 text-[11px] text-zinc-400"
        >
          <Lock className="h-3 w-3 text-zinc-500" />
          <span>
            Includes {data.restrictedContributionsCount} anonymized private
            contributions
          </span>
        </motion.div>
      )}
    </div>
  );
}
