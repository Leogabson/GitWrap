"use client";

import { Check, Copy, Download, Loader2 } from "lucide-react";
import { useCallback, useState } from "react";
import {
  copyPngBlobToClipboard,
  exportCardToPngBlob,
  triggerBlobDownload,
} from "@/lib/export-card";
import type { GitWrapData, ToneMode } from "@/lib/types";
import { cn, formatNumber } from "@/lib/utils";

type ShareTarget =
  | {
      kind: "single";
      data: GitWrapData;
      mode: ToneMode;
    }
  | {
      kind: "diff";
      userA: GitWrapData;
      userB: GitWrapData;
      mode: ToneMode;
      winnerLogin: string;
      deltaContribs: number;
    };

interface ShareBarProps {
  cardRef: React.RefObject<HTMLElement | null>;
  target: ShareTarget;
  onToast?: (msg: string) => void;
  className?: string;
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-.984-.328-1.688-.641-2.969-1.281-4.906-4.266-5.047-4.469-.141-.203-1.203-1.609-1.203-3.063 0-1.453.766-2.172 1.031-2.469.266-.297.578-.375.766-.375.188 0 .391 0 .563.016.188.016.438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.141.328-.297.5-.156.172-.313.391-.453.516-.156.156-.313.328-.141.641.172.313.781 1.297 1.672 2.094 1.156 1.031 2.125 1.344 2.438 1.5.313.156.484.125.672-.078.188-.203.766-.891.969-1.203.203-.313.406-.25.688-.156.281.094 1.781.844 2.078 1s.5.219.578.344c.078.125.078.719-.172 1.422z" />
    </svg>
  );
}

export function ShareBar({
  cardRef,
  target,
  onToast,
  className,
}: ShareBarProps) {
  const [busyAction, setBusyAction] = useState<
    "copy-img" | "download" | "x" | "wa" | null
  >(null);
  const [imageCopied, setImageCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL || "https://usegitwrap.vercel.app";

  const shareUrl =
    target.kind === "single"
      ? `${origin}/wrap/${target.data.user.login}?year=${target.data.year}`
      : `${origin}/diff/${target.userA.user.login}/${target.userB.user.login}?year=${target.userA.year}`;

  const filename =
    target.kind === "single"
      ? `gitwrap-${target.data.user.login}-${target.data.year}.png`
      : `gitwrap-diff-${target.userA.user.login}-${target.userB.user.login}-${target.userA.year}.png`;

  const renderBlob = useCallback(async () => {
    if (!cardRef.current) throw new Error("Card ref not ready.");
    return exportCardToPngBlob(cardRef.current);
  }, [cardRef]);

  const handleCopyImage = useCallback(async () => {
    if (busyAction) return;
    setBusyAction("copy-img");
    try {
      const blob = await renderBlob();
      const ok = await copyPngBlobToClipboard(blob);
      if (ok) {
        setImageCopied(true);
        setTimeout(() => setImageCopied(false), 2400);
        onToast?.("3x PNG copied — paste anywhere with Ctrl+V");
      } else {
        triggerBlobDownload(blob, filename);
        onToast?.("Downloaded PNG (clipboard image unsupported in this browser)");
      }
    } catch {
      onToast?.("Could not render PNG image.");
    } finally {
      setBusyAction(null);
    }
  }, [busyAction, filename, onToast, renderBlob]);

  const handleDownload = useCallback(async () => {
    if (busyAction) return;
    setBusyAction("download");
    try {
      const blob = await renderBlob();
      triggerBlobDownload(blob, filename);
    } catch {
      onToast?.("Could not download PNG.");
    } finally {
      setBusyAction(null);
    }
  }, [busyAction, filename, onToast, renderBlob]);

  const handleCopyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2200);
      onToast?.("Copied share URL to clipboard");
    } catch {
      // Clipboard unavailable
    }
  }, [onToast, shareUrl]);

  const buildXText = (): string => {
    if (target.kind === "diff") {
      const { userA, userB, winnerLogin, deltaContribs, mode } = target;
      return mode === "roast"
        ? `Ran \`git diff @${userA.user.login}..@${userB.user.login}\` for ${userA.year} on Gitwrap and @${winnerLogin} ratioed the diff by ${formatNumber(deltaContribs)} contributions.\n\nBattle yours → ${shareUrl}`
        : `Ran \`git diff @${userA.user.login}..@${userB.user.login}\` for ${userA.year} on Gitwrap: @${winnerLogin} took the lead with ${formatNumber(deltaContribs)} contributions.\n\nCompare yours → ${shareUrl}`;
    }

    const { data, mode } = target;
    const topLang = data.languages[0]?.name ?? "Code";
    const topLangPct = data.languages[0]?.percentage ?? 100;

    if (mode === "roast") {
      return `My ${data.year} Gitwrap (--roast): ${formatNumber(data.totalContributions)} contributions, ${data.longestStreak.days}d streak, ${topLangPct}% ${topLang} ("${data.archetype.title}").\n\nGet roasted (no sign-in) → ${shareUrl}`;
    }
    return `My ${data.year} Gitwrap: ${formatNumber(data.totalContributions)} contributions, ${data.longestStreak.days}d longest streak, top stack ${topLang} (${topLangPct}%).\n\nGet yours (no sign-in) → ${shareUrl}`;
  };

  const buildWhatsAppText = (): string => {
    if (target.kind === "diff") {
      const { userA, userB, winnerLogin, deltaContribs } = target;
      return `*git diff // ${userA.year}* — @${userA.user.login} vs @${userB.user.login}\n• Leader: *@${winnerLogin}*\n• Contribs Delta: *${formatNumber(deltaContribs)}*\n• @${userA.user.login}: *${formatNumber(userA.totalContributions)}* (${userA.longestStreak.days}d streak)\n• @${userB.user.login}: *${formatNumber(userB.totalContributions)}* (${userB.longestStreak.days}d streak)\n\nCompare yours: ${shareUrl}`;
    }

    const { data } = target;
    const topLang = data.languages[0]?.name ?? "Code";
    const topLangPct = data.languages[0]?.percentage ?? 100;
    return `*gitwrap // ${data.year}* — @${data.user.login}\n• Contributions: *${formatNumber(data.totalContributions)}*\n• Longest Streak: *${data.longestStreak.days} days*\n• Top Stack: *${topLang}* (${topLangPct}%)\n• Archetype: _${data.archetype.title}_\n\nGenerate yours: ${shareUrl}`;
  };

  const handleShareX = useCallback(async () => {
    if (busyAction) return;
    setBusyAction("x");
    try {
      const blob = await renderBlob();
      const copied = await copyPngBlobToClipboard(blob);
      if (copied) {
        onToast?.("Card PNG copied to clipboard — press Ctrl+V in X to attach!");
      }
    } catch {
      // Proceed to open X intent even if clipboard copy fails
    } finally {
      setBusyAction(null);
      const url = `https://x.com/intent/post?text=${encodeURIComponent(buildXText())}`;
      window.open(url, "_blank", "noopener,noreferrer");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busyAction, onToast, renderBlob, target, shareUrl]);

  const handleShareWhatsApp = useCallback(async () => {
    if (busyAction) return;
    setBusyAction("wa");
    const whatsappText = buildWhatsAppText();

    try {
      const blob = await renderBlob();
      const pngFile = new File([blob], filename, { type: "image/png" });

      if (
        typeof navigator !== "undefined" &&
        typeof navigator.canShare === "function" &&
        navigator.canShare({ files: [pngFile] })
      ) {
        await navigator.share({
          files: [pngFile],
          text: whatsappText,
          title: "My Gitwrap",
        });
        setBusyAction(null);
        return;
      }

      const copied = await copyPngBlobToClipboard(blob);
      if (copied) {
        onToast?.("Card PNG copied — press Ctrl+V in WhatsApp!");
      }
    } catch {
      // User cancelled native share or clipboard unavailable; fall back to wa.me
    }

    setBusyAction(null);
    const waUrl = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busyAction, filename, onToast, renderBlob, target, shareUrl]);

  return (
    <div className={cn("flex w-full flex-col gap-1.5 font-mono", className)}>
      {/* Primary Row: Copy Image + Download PNG */}
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={handleCopyImage}
          disabled={busyAction !== null}
          className="inline-flex items-center justify-center gap-1.5 rounded-md bg-emerald-500 px-3 py-2 text-xs font-bold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-60"
        >
          {busyAction === "copy-img" ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : imageCopied ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
          <span>{imageCopied ? "✓ Image Copied" : "Copy Image"}</span>
        </button>

        <button
          type="button"
          onClick={handleDownload}
          disabled={busyAction !== null}
          className="inline-flex items-center justify-center gap-1.5 rounded-md border border-white/15 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-100 transition hover:border-emerald-400/50 hover:text-emerald-300 disabled:opacity-60"
        >
          {busyAction === "download" ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Download className="h-3.5 w-3.5" />
          )}
          <span>Download PNG</span>
        </button>
      </div>

      {/* Social & Link Row: Copy Link + Share to X + Share to WhatsApp */}
      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center justify-center gap-1 rounded-md border border-white/10 bg-zinc-900 px-2 py-1.5 text-[11px] text-zinc-200 transition hover:border-cyan-400/40 hover:text-cyan-300"
        >
          {linkCopied ? (
            <>
              <Check className="h-3 w-3 text-emerald-400" />
              <span className="text-emerald-400">✓ Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy Link</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleShareX}
          disabled={busyAction !== null}
          className="inline-flex items-center justify-center gap-1.5 rounded-md border border-white/10 bg-zinc-900 px-2 py-1.5 text-[11px] text-zinc-200 transition hover:border-white/30 hover:text-white disabled:opacity-60"
        >
          {busyAction === "x" ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <XIcon className="h-3 w-3" />
          )}
          <span>Share to X</span>
        </button>

        <button
          type="button"
          onClick={handleShareWhatsApp}
          disabled={busyAction !== null}
          className="inline-flex items-center justify-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-1.5 text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-500/20 disabled:opacity-60"
        >
          {busyAction === "wa" ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <WhatsAppIcon className="h-3 w-3" />
          )}
          <span>WhatsApp</span>
        </button>
      </div>
    </div>
  );
}
