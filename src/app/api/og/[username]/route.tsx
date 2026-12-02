import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { getCachedGitWrap } from "@/lib/cache";
import { parseGitHubInput, YearSchema } from "@/lib/github";
import { formatNumber } from "@/lib/utils";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ username: string }> }
) {
  const { username: rawUsername } = await context.params;
  const username = parseGitHubInput(decodeURIComponent(rawUsername));
  const year = YearSchema.parse(
    request.nextUrl.searchParams.get("year") ?? "2026"
  );

  let wrapData = null;
  if (username) {
    try {
      wrapData = await getCachedGitWrap(username, year);
    } catch {
      wrapData = null;
    }
  }

  if (!wrapData) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "48px",
            backgroundColor: "#09090B",
            color: "#FAFAFA",
            fontFamily: "monospace",
            border: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <div style={{ display: "flex", fontSize: "24px", color: "#06B6D4" }}>
            ~/gitwrap/{username || "developer"}.{year}.ts
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div style={{ fontSize: "58px", fontWeight: 800, color: "#10B981" }}>
              Your Year in Code, Wrapped.
            </div>
            <div style={{ fontSize: "26px", color: "#64748B" }}>
              {`// No sign-in required · neofetch · git diff · bento`}
            </div>
          </div>
          <div style={{ display: "flex", fontSize: "20px", color: "#64748B" }}>
            NORMAL | main | {year} | utf-8
          </div>
        </div>
      ),
      { width: 1200, height: 630 }
    );
  }

  const topLangs = wrapData.languages.slice(0, 3);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#09090B",
          color: "#FAFAFA",
          fontFamily: "monospace",
          border: "1px solid rgba(255,255,255,0.12)",
        }}
      >
        {/* Top IDE Tab Bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "20px 40px",
            borderBottom: "1px solid rgba(255,255,255,0.1)",
            backgroundColor: "rgba(24,24,27,0.8)",
            fontSize: "22px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 32 32"
              width="28"
              height="28"
              fill="none"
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
            <span style={{ color: "#06B6D4" }}>
              ~/gitwrap/{wrapData.user.login}.{wrapData.year}.ts
            </span>
          </div>
          <span style={{ color: "#10B981" }}>
            +{wrapData.tier.percentileText}
          </span>
        </div>

        {/* Main Editor Body */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "28px",
            padding: "32px 40px",
          }}
        >
          {/* Profile Row */}
          <div style={{ display: "flex", alignItems: "center", gap: "22px" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={wrapData.user.avatarUrl}
              alt={wrapData.user.login}
              width={82}
              height={82}
              style={{
                borderRadius: "8px",
                border: "2px solid #10B981",
              }}
            />
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <span style={{ fontSize: "34px", fontWeight: 800 }}>
                {wrapData.user.name}
              </span>
              <span style={{ fontSize: "22px", color: "#06B6D4" }}>
                @{wrapData.user.login} · {wrapData.archetype.title}
              </span>
            </div>
          </div>

          {/* Syntax Metrics Grid */}
          <div style={{ display: "flex", gap: "20px" }}>
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                padding: "24px",
                borderRadius: "8px",
                backgroundColor: "rgba(24,24,27,0.65)",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              <span style={{ fontSize: "18px", color: "#64748B" }}>
                {`// total_contributions`}
              </span>
              <span
                style={{
                  fontSize: "58px",
                  fontWeight: 800,
                  color: "#F59E0B",
                  lineHeight: 1.1,
                }}
              >
                {formatNumber(wrapData.totalContributions)}
              </span>
              <span style={{ fontSize: "18px", color: "#10B981" }}>
                tier: {wrapData.tier.label}
              </span>
            </div>

            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                padding: "24px",
                borderRadius: "8px",
                backgroundColor: "rgba(24,24,27,0.65)",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              <span style={{ fontSize: "18px", color: "#64748B" }}>
                {`// longest_streak`}
              </span>
              <span
                style={{
                  fontSize: "58px",
                  fontWeight: 800,
                  color: "#10B981",
                  lineHeight: 1.1,
                }}
              >
                {wrapData.longestStreak.days}d
              </span>
              <span style={{ fontSize: "18px", color: "#E4E4E7" }}>
                +{wrapData.activeDays} active days ({wrapData.activeDaysPercentage}%)
              </span>
            </div>

            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                padding: "24px",
                borderRadius: "8px",
                backgroundColor: "rgba(24,24,27,0.65)",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              <span style={{ fontSize: "18px", color: "#64748B" }}>
                {`// language_dna.json`}
              </span>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {topLangs.map((lang) => (
                  <div
                    key={lang.name}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "20px",
                    }}
                  >
                    <span style={{ color: "#06B6D4" }}>{lang.name}</span>
                    <span style={{ color: "#F59E0B" }}>{lang.percentage}%</span>
                  </div>
                ))}
              </div>
              <span style={{ fontSize: "16px", color: "#64748B" }}>
                {wrapData.topRepos[0]
                  ? `repo: ${wrapData.topRepos[0].name}`
                  : "github.com"}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Vim Statusline */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "16px 40px",
            borderTop: "1px solid rgba(255,255,255,0.1)",
            backgroundColor: "rgba(24,24,27,0.8)",
            fontSize: "18px",
            color: "#64748B",
          }}
        >
          <span style={{ color: "#10B981" }}>NORMAL | main | gitwrap</span>
          <span>
            {wrapData.year} | utf-8
          </span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
