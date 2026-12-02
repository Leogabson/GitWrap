import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Gitwrap — Your Year in Code, Wrapped",
  description:
    "Generate an interactive, Spotify Wrapped-style year-in-review for any public GitHub profile. No sign-in required.",
  openGraph: {
    title: "Gitwrap — Your Year in Code, Wrapped",
    description:
      "An animated, story-driven breakdown of your GitHub coding year with a shareable Bento summary card.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Gitwrap — Your Year in Code, Wrapped",
    description:
      "Generate an interactive year-in-review for any public GitHub profile. No sign-in required.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-[#09090B] text-zinc-50 font-sans selection:bg-emerald-500/30 selection:text-emerald-200">
        {children}
      </body>
    </html>
  );
}
