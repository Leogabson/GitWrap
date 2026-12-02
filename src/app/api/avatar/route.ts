import { NextRequest, NextResponse } from "next/server";

const ALLOWED_HOST = "avatars.githubusercontent.com";

export async function GET(request: NextRequest) {
  const rawUrl = request.nextUrl.searchParams.get("url");
  if (!rawUrl) {
    return NextResponse.json({ error: "Missing url parameter." }, { status: 400 });
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return NextResponse.json({ error: "Invalid URL." }, { status: 400 });
  }

  if (parsed.protocol !== "https:" || parsed.hostname !== ALLOWED_HOST) {
    return NextResponse.json(
      { error: "Only avatars.githubusercontent.com URLs are allowed." },
      { status: 403 }
    );
  }

  try {
    const upstream = await fetch(parsed.toString(), {
      headers: { "User-Agent": "Gitwrap-Avatar-Proxy/1.0" },
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: "Failed to fetch avatar." },
        { status: upstream.status }
      );
    }

    const contentType = upstream.headers.get("content-type") || "image/png";
    const buffer = await upstream.arrayBuffer();

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400, s-maxage=86400",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Avatar proxy error." },
      { status: 502 }
    );
  }
}
