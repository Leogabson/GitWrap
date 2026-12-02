"use client";

import { motion } from "framer-motion";
import { FolderGit2, GitCommit, Star } from "lucide-react";
import type { GitWrapData, ToneMode } from "@/lib/types";
import { formatShortNumber, getSlideComment } from "@/lib/utils";

interface SlideProps {
  data: GitWrapData;
  mode: ToneMode;
}

export function TopReposSlide({ data, mode }: SlideProps) {
  const hasRepos = data.topRepos.length > 0;
  const comment = getSlideComment(data, mode, "repos");

  return (
    <div className="relative flex h-full w-full flex-col justify-center px-5 py-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-4"
      >
        <span className="font-mono text-[11px] text-[#64748B]">
          {`// top_repositories.log`}
        </span>
        <h2 className="mt-1 font-mono text-xl font-bold text-white sm:text-2xl">
          High-Impact Repos
        </h2>
        <div className="mt-2 flex flex-wrap gap-2 font-mono text-[11px]">
          <span className="inline-flex items-center gap-1.5 rounded border border-white/10 bg-zinc-900/60 px-2.5 py-1 text-amber-400">
            <Star className="h-3 w-3" />
            {formatShortNumber(data.totalStarsAcrossTopRepos)} stars
          </span>
          <span className="inline-flex items-center gap-1.5 rounded border border-white/10 bg-zinc-900/60 px-2.5 py-1 text-cyan-400">
            <FolderGit2 className="h-3 w-3" />
            {data.totalPublicReposTouched} public repos
          </span>
        </div>
      </motion.div>

      {!hasRepos ? (
        <div className="rounded-lg border border-white/10 bg-zinc-900/50 p-6 text-center font-mono text-xs text-slate-400">
          {`// 0 public repo commit contributions recorded in ${data.year}`}
        </div>
      ) : (
        <div className="space-y-2.5">
          {data.topRepos.map((repo, idx) => (
            <motion.a
              key={repo.fullName}
              href={repo.url}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.08 + idx * 0.07 }}
              className="group block rounded-md border border-white/10 bg-zinc-900/50 p-3 transition-colors hover:border-emerald-500/40 hover:bg-zinc-900"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 font-mono">
                    <span className="text-[11px] text-slate-500">
                      0{idx + 1}
                    </span>
                    <h3 className="truncate text-xs font-bold text-cyan-300 group-hover:text-emerald-300 sm:text-sm">
                      {repo.fullName}
                    </h3>
                  </div>

                  <div className="mt-1.5 flex items-center gap-3 font-mono text-[11px] text-slate-400">
                    {repo.primaryLanguage && (
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-sm"
                          style={{
                            backgroundColor: repo.primaryLanguage.color,
                          }}
                        />
                        {repo.primaryLanguage.name}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-amber-400">
                      <Star className="h-3 w-3" />
                      {formatShortNumber(repo.stars)}
                    </span>
                  </div>
                </div>

                <span className="inline-flex shrink-0 items-center gap-1 rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-xs font-semibold text-emerald-400">
                  <GitCommit className="h-3 w-3" />+{repo.commits}
                </span>
              </div>
            </motion.a>
          ))}
        </div>
      )}

      <motion.p
        key={`${mode}-repos`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mt-3.5 font-mono text-xs leading-relaxed text-[#64748B]"
      >
        {comment}
      </motion.p>
    </div>
  );
}
