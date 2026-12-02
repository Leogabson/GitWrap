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
  const year = YearSchema.parse(request.nextUrl.searchParams.get("year") ?? "2026");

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
            padding: "60px",
            backgroundColor: "#09090B",
            color: "#FAFAFA",
            fontFamily: "sans-serif",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                width: "16px",
                height: "16px",
                borderRadius: "999px",
                backgroundColor: "#10B981",
              }}
            />
            <span style={{ fontSize: "28px", fontWeight: 700, letterSpacing: "-0.02em" }}>
              gitwrap
            </span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div style={{ fontSize: "64px", fontWeight: 800, lineHeight: 1.05 }}>
              Your Year in Code, Wrapped.
            </div>
            <div style={{ fontSize: "28px", color: "#A1A1AA" }}>
              {username ? `@${username} · ${year}` : `GitHub Year in Review · ${year}`}
            </div>
          </div>
          <div style={{ fontSize: "22px", color: "#10B981" }}>
            No sign-in required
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
          padding: "56px",
          backgroundColor: "#09090B",
          backgroundImage:
            "radial-gradient(circle at 85% 15%, rgba(16, 185, 129, 0.22), transparent 45%), radial-gradient(circle at 15% 85%, rgba(139, 92, 246, 0.2), transparent 45%)",
          color: "#FAFAFA",
          fontFamily: "sans-serif",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={wrapData.user.avatarUrl}
              alt={wrapData.user.login}
              width={84}
              height={84}
              style={{
                borderRadius: "999px",
                border: "3px solid #10B981",
              }}
            />
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "34px", fontWeight: 800 }}>
                {wrapData.user.name}
              </span>
              <span style={{ fontSize: "22px", color: "#A1A1AA" }}>
                @{wrapData.user.login}
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "10px 22px",
              borderRadius: "999px",
              border: "1px solid rgba(255,255,255,0.14)",
              backgroundColor: "rgba(255,255,255,0.05)",
              fontSize: "24px",
              fontWeight: 700,
              color: "#10B981",
            }}
          >
            {wrapData.year} WRAPPED
          </div>
        </div>

        {/* Center Metrics */}
        <div style={{ display: "flex", gap: "24px" }}>
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "28px",
              borderRadius: "24px",
              backgroundColor: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <span style={{ fontSize: "20px", color: "#A1A1AA" }}>
              TOTAL CONTRIBUTIONS
            </span>
            <span
              style={{
                fontSize: "64px",
                fontWeight: 800,
                color: "#10B981",
                lineHeight: 1.1,
              }}
            >
              {formatNumber(wrapData.totalContributions)}
            </span>
            <span style={{ fontSize: "20px", color: "#D4D4D8" }}>
              {wrapData.tier.label} · {wrapData.tier.percentileText}
            </span>
          </div>

          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "28px",
              borderRadius: "24px",
              backgroundColor: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <span style={{ fontSize: "20px", color: "#A1A1AA" }}>
              LONGEST STREAK
            </span>
            <span
              style={{
                fontSize: "64px",
                fontWeight: 800,
                color: "#06B6D4",
                lineHeight: 1.1,
              }}
            >
              {wrapData.longestStreak.days}d
            </span>
            <span style={{ fontSize: "20px", color: "#D4D4D8" }}>
              {wrapData.activeDays} active days ({wrapData.activeDaysPercentage}%)
            </span>
          </div>

          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "28px",
              borderRadius: "24px",
              backgroundColor: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <span style={{ fontSize: "20px", color: "#A1A1AA" }}>
              DEVELOPER PERSONA
            </span>
            <span
              style={{
                fontSize: "32px",
                fontWeight: 800,
                color: "#8B5CF6",
                lineHeight: 1.2,
              }}
            >
              {wrapData.archetype.title}
            </span>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              {topLangs.map((lang) => (
                <div
                  key={lang.name}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: "18px",
                    color: "#E4E4E7",
                    backgroundColor: "rgba(255,255,255,0.06)",
                    padding: "4px 12px",
                    borderRadius: "999px",
                  }}
                >
                  <div
                    style={{
                      width: "10px",
                      height: "10px",
                      borderRadius: "999px",
                      backgroundColor: lang.color,
                    }}
                  />
                  <span>{lang.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "22px",
            color: "#71717A",
          }}
        >
          <span>gitwrap · Year in Code</span>
          <span>
            {wrapData.topRepos[0]
              ? `Top Repo: ${wrapData.topRepos[0].fullName}`
              : "github.com"}
          </span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
