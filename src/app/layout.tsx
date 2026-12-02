import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { Geist, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://usegitwrap.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: "Gitwrap — Your Year in Code, Wrapped",
  description:
    "Generate an interactive, dev-native year-in-review for any public GitHub profile. No sign-in required.",
  openGraph: {
    title: "Gitwrap — Your Year in Code, Wrapped",
    description:
      "An animated, IDE-styled breakdown of your GitHub coding year with neofetch, git diff, and bento artifacts.",
    url: APP_URL,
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
      className={`${geistSans.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-[#09090B] text-zinc-50 font-sans selection:bg-emerald-500/30 selection:text-emerald-200">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
