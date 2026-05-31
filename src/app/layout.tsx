import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import Script from "next/script";

export const metadata: Metadata = {
  title: "MenuVerse – 3D Food Ordering with AI",
  description:
    "Experience food in stunning 3D and AR. Order dishes, track nutrition, get AI-powered suggestions, and generate 3D models with MenuVerse.",
  keywords: [
    "food app", "3D food", "AR menu", "food delivery", "MenuVerse",
    "AI food", "nutrition tracker", "food ordering",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className="min-h-screen antialiased"
        style={{ background: "#0D0000", fontFamily: "'Poppins', sans-serif" }}
      >
        <Header />
        <main className="pb-nav">{children}</main>
        <BottomNav />
        <Script type="module" src="https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js" />
      </body>
    </html>
  );
}
