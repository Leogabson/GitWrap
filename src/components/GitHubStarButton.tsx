"use client";

import { Star, X } from "lucide-react";
import { useEffect, useState } from "react";
import { cn, formatNumber } from "@/lib/utils";

const REPO_URL = "https://github.com/Leogabson/GitWrap";
const DISMISS_KEY = "gitwrap-star-dismissed";

interface GitHubStarButtonProps {
  variant?: "navbar" | "banner";
  initialStars?: number | null;
  className?: string;
}

function NavbarPill({
  stars,
  className,
}: {
  stars: number | null;
  className?: string;
}) {
  return (
    <a
      href={REPO_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Star Leogabson/GitWrap on GitHub"
      className={cn(
        "group inline-flex items-center overflow-hidden rounded-md border border-[#27272A] bg-[#121215] font-mono text-xs transition-colors hover:border-amber-500/40",
        className
      )}
    >
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-zinc-200 transition-colors group-hover:text-white">
        <Star className="h-3.5 w-3.5 text-[#F59E0B] transition-all group-hover:fill-[#F59E0B] group-hover:drop-shadow-[0_0_6px_rgba(245,158,11,0.6)]" />
        <span className="hidden min-[360px]:inline font-medium">Star</span>
      </span>

      {stars !== null && (
        <span className="border-l border-[#27272A] bg-zinc-950/60 px-2.5 py-1.5 font-semibold tabular-nums text-[#FAFAFA]">
          {formatNumber(stars)}
        </span>
      )}
    </a>
  );
}

export function GitHubStarButton({
  variant = "navbar",
  initialStars,
  className,
}: GitHubStarButtonProps) {
  const [stars, setStars] = useState<number | null>(
    initialStars !== undefined ? initialStars : null
  );
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (variant === "banner") {
      try {
        if (window.localStorage.getItem(DISMISS_KEY) === "1") {
          setDismissed(true);
        }
      } catch {
        // localStorage unavailable
      }
    }
  }, [variant]);

  useEffect(() => {
    if (initialStars !== undefined) return;
    let active = true;
    fetch("/api/stars")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { stars?: number | null } | null) => {
        if (active && json && typeof json.stars === "number") {
          setStars(json.stars);
        }
      })
      .catch(() => {
        // Gracefully hide numeric count
      });
    return () => {
      active = false;
    };
  }, [initialStars]);

  if (variant === "navbar") {
    return <NavbarPill stars={stars} className={className} />;
  }

  if (dismissed) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // localStorage unavailable
    }
  };

  return (
    <div
      className={cn(
        "relative flex w-full items-center justify-between gap-2.5 rounded-md border border-[#27272A] bg-[#121215] px-3 py-2 font-mono text-[11px]",
        className
      )}
    >
      <p className="min-w-0 flex-1 leading-snug text-[#64748B]">
        <span className="text-emerald-400">{`// open_source:`}</span>{" "}
        enjoyed your wrap? drop a <span className="text-[#F59E0B]">★</span> on
        the repo
      </p>

      <div className="flex shrink-0 items-center gap-1.5">
        <NavbarPill stars={stars} />
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss GitHub star banner"
          className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-500 transition-colors hover:bg-zinc-800 hover:text-zinc-200"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
