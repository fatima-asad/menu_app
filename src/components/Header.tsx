"use client";

import Link from "next/link";
import { ShoppingCart, Flame, User, LogIn } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useAuthStore } from "@/store/useAuthStore";
import { usePathname } from "next/navigation";

export default function Header() {
  const count = useCartStore((s) => s.count());
  const { user, isAuthenticated, logout } = useAuthStore();
  const pathname = usePathname();

  return (
    <header
      className="glass sticky top-0 z-50 w-full"
      style={{ borderBottom: "1px solid rgba(255,215,0,0.12)" }}
    >
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center animate-pulse-glow"
            style={{ background: "#FFD700" }}
          >
            <Flame size={20} color="#CC0000" strokeWidth={2.5} />
          </div>
          <span
            className="text-2xl font-black tracking-tight gradient-text"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            MenuVerse
          </span>
        </Link>

        {/* Nav links (desktop) */}
        <nav className="hidden md:flex items-center gap-1">
          {[
            { href: "/", label: "Home" },
            { href: "/suggestions", label: "✨ AI Picks" },
            { href: "/track", label: "📊 Track" },
            { href: "/ai-studio", label: "🤖 AI Studio" },
          ].map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="text-xs font-semibold px-3 py-2 rounded-xl transition-all duration-200"
              style={{
                color: pathname === href ? "#FFD700" : "#7A5555",
                background: pathname === href ? "rgba(255,215,0,0.08)" : "transparent",
              }}
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          {/* Cart */}
          <Link
            href="/cart"
            className="relative w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95"
            style={{
              background: "rgba(255,215,0,0.12)",
              border: "1px solid rgba(255,215,0,0.2)",
            }}
            aria-label="Cart"
          >
            <ShoppingCart size={20} color="#FFD700" />
            {count > 0 && (
              <span
                className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center animate-bounce"
                style={{ background: "#CC0000", color: "white" }}
              >
                {count > 9 ? "9+" : count}
              </span>
            )}
          </Link>

          {/* Auth */}
          {isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/profile"
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 hover:scale-105"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  color: "#ccc",
                }}
              >
                <span className="text-lg">{user.avatar}</span>
                <span className="hidden sm:inline">{user.name.split(" ")[0]}</span>
              </Link>
            </div>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all duration-200 hover:scale-105 active:scale-95"
              style={{
                background: "linear-gradient(135deg, #FFD700, #FF8C00)",
                color: "#1A0000",
              }}
            >
              <LogIn size={14} />
              <span>Sign In</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
