"use client";

import { motion } from "framer-motion";
import {
  Eye,
  Flame,
  Ghost,
  GitCommit,
  GitPullRequest,
  Globe,
  Layers,
  MessageSquare,
  Moon,
  ShieldCheck,
  Terminal,
  Zap,
} from "lucide-react";
import type { ArchetypeId, GitWrapData } from "@/lib/types";
import { formatNumber } from "@/lib/utils";

interface SlideProps {
  data: GitWrapData;
}

function ArchetypeIcon({
  id,
  color,
}: {
  id: ArchetypeId;
  color: string;
}) {
  const props = { className: "h-7 w-7", style: { color } };
  switch (id) {
    case "weekend-architect":
      return <Moon {...props} />;
    case "pr-machine":
      return <GitPullRequest {...props} />;
    case "code-guardian":
      return <ShieldCheck {...props} />;
    case "polyglot-builder":
      return <Layers {...props} />;
    case "streak-monster":
      return <Flame {...props} />;
    case "silent-shipper":
      return <Terminal {...props} />;
    case "open-source-catalyst":
      return <Globe {...props} />;
    case "stealth-ghost":
      return <Ghost {...props} />;
    default:
      return <Zap {...props} />;
  }
}

export function PersonaSlide({ data }: SlideProps) {
  const { archetype } = data;
  const stats = [
    {
      label: "Commits",
      value: data.commits,
      icon: GitCommit,
      color: "text-emerald-400",
    },
    {
      label: "Pull Requests",
      value: data.pullRequests,
      icon: GitPullRequest,
      color: "text-cyan-400",
    },
    {
      label: "Reviews",
      value: data.reviews,
      icon: Eye,
      color: "text-violet-400",
    },
    {
      label: "Issues",
      value: data.issues,
      icon: MessageSquare,
      color: "text-amber-400",
    },
  ];

  return (
    <div className="relative flex h-full w-full flex-col justify-center px-6 py-8">
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[110px]"
        style={{ backgroundColor: `${archetype.accentColor}26` }}
      />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-5"
      >
        <span className="font-mono text-xs tracking-widest text-cyan-400 uppercase">
          Collaboration & Persona
        </span>
        <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
          How You Shipped
        </h2>
      </motion.div>

      {/* 4-way Collaboration Split */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {stats.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + idx * 0.06 }}
              className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3 backdrop-blur-md"
            >
              <Icon className={`h-4 w-4 ${item.color}`} />
              <div className="mt-2 font-mono text-xl font-bold text-white">
                {formatNumber(item.value)}
              </div>
              <div className="text-[11px] text-zinc-400">{item.label}</div>
            </motion.div>
          );
        })}
      </div>

      {/* Developer Archetype Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.32, type: "spring", stiffness: 160, damping: 18 }}
        className="mt-5 rounded-2xl border border-zinc-700/70 bg-zinc-950/90 p-5 shadow-2xl backdrop-blur-xl"
        style={{
          boxShadow: `0 0 40px -12px ${archetype.accentColor}40`,
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900"
          >
            <ArchetypeIcon id={archetype.id} color={archetype.accentColor} />
          </div>
          <span
            className="rounded-full px-3 py-1 font-mono text-[10px] font-bold tracking-wider uppercase"
            style={{
              backgroundColor: `${archetype.accentColor}20`,
              color: archetype.accentColor,
              border: `1px solid ${archetype.accentColor}40`,
            }}
          >
            {archetype.badgeLabel}
          </span>
        </div>

        <h3 className="mt-4 text-xl font-extrabold text-white sm:text-2xl">
          {archetype.title}
        </h3>
        <p
          className="mt-1 font-mono text-xs font-medium"
          style={{ color: archetype.accentColor }}
        >
          {archetype.tagline}
        </p>
        <p className="mt-3 text-xs leading-relaxed text-zinc-300 sm:text-sm">
          {archetype.description}
        </p>
      </motion.div>
    </div>
  );
}
