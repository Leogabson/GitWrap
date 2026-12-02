import { AlertTriangle, ArrowLeft, Clock, UserX } from "lucide-react";
import Link from "next/link";

interface WrapErrorStateProps {
  title: string;
  message: string;
  code?: string;
  resetAt?: string;
}

export function WrapErrorState({
  title,
  message,
  code,
  resetAt,
}: WrapErrorStateProps) {
  const isNotFound = code === "NOT_FOUND";
  const isRateLimit = code === "RATE_LIMIT";

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center bg-[#09090B] px-6 text-center">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-500/10 blur-[120px]" />

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950/90 p-8 shadow-2xl">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900">
          {isNotFound ? (
            <UserX className="h-7 w-7 text-rose-400" />
          ) : isRateLimit ? (
            <Clock className="h-7 w-7 text-amber-400" />
          ) : (
            <AlertTriangle className="h-7 w-7 text-amber-400" />
          )}
        </div>

        <h1 className="text-xl font-bold text-white sm:text-2xl">{title}</h1>
        <p className="mt-2 text-sm text-zinc-400">{message}</p>

        {resetAt && (
          <p className="mt-3 font-mono text-xs text-amber-400">
            Rate limit resets at: {new Date(resetAt).toLocaleTimeString()}
          </p>
        )}

        <Link
          href="/"
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-100 px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Try Another Username</span>
        </Link>
      </div>
    </main>
  );
}
