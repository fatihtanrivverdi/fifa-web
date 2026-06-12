import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "World Cup AI Predictor",
  description:
    "Fixtures, squads, player details and AI-driven match predictions for the World Cup.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <div className="inner">
            <Link href="/" className="logo">
              <span className="dot">⚽</span> World Cup <span className="dot">AI</span> Predictor
            </Link>
            <nav className="main-nav">
              <Link href="/">Matches</Link>
              <Link href="/stats">Statistics</Link>
            </nav>
            <span className="tag">2026 · powered by a Poisson model</span>
          </div>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
