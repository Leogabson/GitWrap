import { cn } from "@/lib/utils";

interface GitwrapLogoProps {
  size?: number;
  showText?: boolean;
  className?: string;
  textClassName?: string;
}

export function GitwrapIcon({
  size = 20,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      fill="none"
      width={size}
      height={size}
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="7" fill="#09090B" />
      <rect x="0.5" y="0.5" width="31" height="31" rx="6.5" stroke="#27272A" />
      <rect x="6" y="6" width="4" height="4" rx="1" fill="#064E3B" />
      <rect x="11" y="6" width="4" height="4" rx="1" fill="#065F46" />
      <rect x="16" y="6" width="4" height="4" rx="1" fill="#047857" />
      <rect x="21" y="6" width="4" height="4" rx="1" fill="#059669" />
      <rect x="6" y="11" width="4" height="4" rx="1" fill="#065F46" />
      <rect x="6" y="16" width="4" height="4" rx="1" fill="#047857" />
      <rect x="16" y="16" width="4" height="4" rx="1" fill="#10B981" />
      <rect x="21" y="16" width="4" height="4" rx="1" fill="#34D399" />
      <rect x="6" y="21" width="4" height="4" rx="1" fill="#059669" />
      <rect x="11" y="21" width="4" height="4" rx="1" fill="#10B981" />
      <rect x="16" y="21" width="4" height="4" rx="1" fill="#10B981" />
      <rect x="21" y="21" width="4" height="4" rx="1" fill="#06B6D4" />
    </svg>
  );
}

export function GitwrapLogo({
  size = 20,
  showText = true,
  className,
  textClassName,
}: GitwrapLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-mono", className)}>
      <GitwrapIcon size={size} />
      {showText && (
        <span
          className={cn(
            "font-bold tracking-tight text-zinc-100",
            textClassName
          )}
        >
          gitwrap
        </span>
      )}
    </span>
  );
}
