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
import type { ArchetypeId, GitWrapData, ToneMode } from "@/lib/types";
import { formatNumber, getSlideComment } from "@/lib/utils";

interface SlideProps {
  data: GitWrapData;
  mode: ToneMode;
}

function ArchetypeIcon({ id, color }: { id: ArchetypeId; color: string }) {
  const props = { className: "h-6 w-6", style: { color } };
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

export function PersonaSlide({ data, mode }: SlideProps) {
  const { archetype } = data;
  const comment = getSlideComment(data, mode, "persona");

  const stats = [
    { label: "commits", value: data.commits, icon: GitCommit, color: "text-emerald-400" },
    { label: "prs", value: data.pullRequests, icon: GitPullRequest, color: "text-cyan-400" },
    { label: "reviews", value: data.reviews, icon: Eye, color: "text-violet-400" },
    { label: "issues", value: data.issues, icon: MessageSquare, color: "text-amber-400" },
  ];

  return (
    <div className="relative flex h-full w-full flex-col justify-center px-5 py-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-4"
      >
        <span className="font-mono text-[11px] text-[#64748B]">
          {`// developer_archetype`}
        </span>
        <h2 className="mt-1 font-mono text-xl font-bold text-white sm:text-2xl">
          Collaboration &amp; Class
        </h2>
      </motion.div>

      {/* 4-way Collaboration Split */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stats.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 + idx * 0.05 }}
              className="rounded-md border border-white/10 bg-zinc-900/50 p-2.5 font-mono"
            >
              <div className="flex items-center justify-between">
                <Icon className={`h-3.5 w-3.5 ${item.color}`} />
                <span className="text-[10px] text-slate-500">{item.label}</span>
              </div>
              <div className="mt-1.5 text-lg font-bold text-amber-400">
                {formatNumber(item.value)}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Developer Archetype Block */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.25, duration: 0.35 }}
        className="mt-3.5 rounded-lg border border-white/10 bg-zinc-900/60 p-4"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md border border-white/10 bg-zinc-950">
            <ArchetypeIcon id={archetype.id} color={archetype.accentColor} />
          </div>
          <span
            className="rounded border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase"
            style={{
              backgroundColor: `${archetype.accentColor}15`,
              color: archetype.accentColor,
              borderColor: `${archetype.accentColor}40`,
            }}
          >
            {archetype.badgeLabel}
          </span>
        </div>

        <h3 className="mt-3 font-mono text-lg font-extrabold text-white sm:text-xl">
          {archetype.title}
        </h3>
        <p
          className="mt-0.5 font-mono text-xs"
          style={{ color: archetype.accentColor }}
        >
          {archetype.tagline}
        </p>
        <p className="mt-2.5 text-xs leading-relaxed text-zinc-300">
          {archetype.description}
        </p>
      </motion.div>

      <motion.p
        key={`${mode}-persona`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mt-3.5 font-mono text-xs leading-relaxed text-[#64748B]"
      >
        {comment}
      </motion.p>
    </div>
  );
}
