"use client";

import { motion } from "framer-motion";
import { FolderGit2, GitCommit, Star } from "lucide-react";
import type { GitWrapData } from "@/lib/types";
import { formatShortNumber } from "@/lib/utils";

interface SlideProps {
  data: GitWrapData;
}

export function TopReposSlide({ data }: SlideProps) {
  const hasRepos = data.topRepos.length > 0;

  return (
    <div className="relative flex h-full w-full flex-col justify-center px-6 py-8">
      <div className="pointer-events-none absolute right-0 bottom-1/4 h-56 w-56 rounded-full bg-emerald-500/15 blur-[95px]" />

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-5"
      >
        <span className="font-mono text-xs tracking-widest text-emerald-400 uppercase">
          Top Repositories & Impact
        </span>
        <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
          Where You Made Waves
        </h2>
        <div className="mt-2 flex flex-wrap gap-3 font-mono text-xs text-zinc-400">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/70 px-3 py-1">
            <Star className="h-3.5 w-3.5 text-amber-400" />
            {formatShortNumber(data.totalStarsAcrossTopRepos)} stars on top repos
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/70 px-3 py-1">
            <FolderGit2 className="h-3.5 w-3.5 text-cyan-400" />
            {data.totalPublicReposTouched} public repos touched
          </span>
        </div>
      </motion.div>

      {!hasRepos ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 text-center text-sm text-zinc-400">
          No public repository commit contributions recorded for {data.year}.
        </div>
      ) : (
        <div className="space-y-3">
          {data.topRepos.map((repo, idx) => (
            <motion.a
              key={repo.fullName}
              href={repo.url}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.12 + idx * 0.08 }}
              className="group block rounded-2xl border border-zinc-800/90 bg-zinc-900/65 p-4 backdrop-blur-md transition-colors hover:border-emerald-500/40 hover:bg-zinc-900"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-zinc-500">
                      0{idx + 1}
                    </span>
                    <h3 className="truncate font-mono text-sm font-bold text-zinc-100 group-hover:text-emerald-300 sm:text-base">
                      {repo.fullName}
                    </h3>
                  </div>

                  <div className="mt-2 flex items-center gap-4 text-xs text-zinc-400">
                    {repo.primaryLanguage && (
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{
                            backgroundColor: repo.primaryLanguage.color,
                          }}
                        />
                        {repo.primaryLanguage.name}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 font-mono">
                      <Star className="h-3.5 w-3.5 text-amber-400" />
                      {formatShortNumber(repo.stars)}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-end">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-300">
                    <GitCommit className="h-3.5 w-3.5" />
                    {repo.commits}
                  </span>
                  <span className="mt-1 text-[10px] text-zinc-500">
                    commits
                  </span>
                </div>
              </div>
            </motion.a>
          ))}
        </div>
      )}
    </div>
  );
}
