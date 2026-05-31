"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Flame, Mail, Lock, User } from "lucide-react";
import { useAuthStore } from "@/store/useAuthStore";

type Tab = "login" | "register";

export default function LoginPage() {
  const router = useRouter();
  const { login, register } = useAuthStore();

  const [tab, setTab] = useState<Tab>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (tab === "login") {
        const ok = await login(email, password);
        if (!ok) {
          setError("Invalid email or password.");
        } else {
          router.push("/");
        }
      } else {
        if (name.trim().length < 2) { setError("Name must be at least 2 characters."); return; }
        if (password.length < 6) { setError("Password must be at least 6 characters."); return; }
        const ok = await register(name, email, password);
        if (!ok) {
          setError("An account with this email already exists.");
        } else {
          router.push("/");
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    background: "rgba(255,255,255,0.04)",
    border: "1.5px solid rgba(255,215,0,0.15)",
    borderRadius: "0.875rem",
    padding: "0.75rem 1rem 0.75rem 2.75rem",
    color: "#fff",
    fontSize: "0.9rem",
    outline: "none",
    fontFamily: "Poppins, sans-serif",
    transition: "border-color 0.2s",
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden"
      style={{ background: "#0D0000" }}
    >
      {/* Decorative blobs */}
      <div
        className="absolute pointer-events-none"
        style={{
          top: "-10rem",
          left: "50%",
          transform: "translateX(-50%)",
          width: "40rem",
          height: "40rem",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(204,0,0,0.12) 0%, transparent 70%)",
        }}
      />
      <div
        className="absolute pointer-events-none"
        style={{
          bottom: "-8rem",
          right: "-8rem",
          width: "30rem",
          height: "30rem",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,215,0,0.06) 0%, transparent 70%)",
        }}
      />

      <div style={{ width: "100%", maxWidth: 440, position: "relative" }}>
        {/* Logo */}
        <Link href="/" className="flex items-center justify-center gap-2 mb-8">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center animate-pulse-glow"
            style={{ background: "#FFD700" }}
          >
            <Flame size={22} color="#CC0000" strokeWidth={2.5} />
          </div>
          <span className="text-3xl font-black tracking-tight gradient-text">MenuVerse</span>
        </Link>

        {/* Card */}
        <div
          className="rounded-3xl p-8"
          style={{
            background: "rgba(26,10,10,0.9)",
            border: "1px solid rgba(255,215,0,0.1)",
            backdropFilter: "blur(20px)",
          }}
        >
          <h1 className="text-2xl font-black text-white mb-1">
            {tab === "login" ? "Welcome back 👋" : "Create account 🍽️"}
          </h1>
          <p style={{ color: "#7A5555", fontSize: "0.85rem", marginBottom: "1.75rem" }}>
            {tab === "login"
              ? "Sign in to your MenuVerse account"
              : "Join thousands of food lovers"}
          </p>

          {/* Tabs */}
          <div
            className="flex rounded-xl p-1 mb-6"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}
          >
            {(["login", "register"] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => { setTab(t); setError(""); }}
                className="flex-1 py-2 rounded-lg text-sm font-bold transition-all duration-200"
                style={{
                  background: tab === t ? "#FFD700" : "transparent",
                  color: tab === t ? "#1A0000" : "#7A5555",
                }}
              >
                {t === "login" ? "Sign In" : "Register"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Name (register only) */}
            {tab === "register" && (
              <div style={{ position: "relative" }}>
                <User size={16} style={{ position: "absolute", left: "0.875rem", top: "50%", transform: "translateY(-50%)", color: "#7A5555" }} />
                <input
                  id="register-name"
                  type="text"
                  placeholder="Full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  style={inputStyle}
                />
              </div>
            )}

            {/* Email */}
            <div style={{ position: "relative" }}>
              <Mail size={16} style={{ position: "absolute", left: "0.875rem", top: "50%", transform: "translateY(-50%)", color: "#7A5555" }} />
              <input
                id="auth-email"
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={inputStyle}
              />
            </div>

            {/* Password */}
            <div style={{ position: "relative" }}>
              <Lock size={16} style={{ position: "absolute", left: "0.875rem", top: "50%", transform: "translateY(-50%)", color: "#7A5555" }} />
              <input
                id="auth-password"
                type={showPwd ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ ...inputStyle, paddingRight: "3rem" }}
              />
              <button
                type="button"
                onClick={() => setShowPwd(!showPwd)}
                style={{ position: "absolute", right: "0.875rem", top: "50%", transform: "translateY(-50%)", color: "#7A5555", background: "none", border: "none", cursor: "pointer" }}
              >
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {/* Error */}
            {error && (
              <div
                className="rounded-xl p-3 text-sm font-semibold animate-slide-up"
                style={{ background: "rgba(204,0,0,0.15)", border: "1px solid rgba(204,0,0,0.3)", color: "#FF8080" }}
              >
                ⚠️ {error}
              </div>
            )}

            {/* Submit */}
            <button
              id="auth-submit"
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-2xl font-black text-base transition-all duration-200 hover:scale-[1.02] active:scale-[0.97] disabled:opacity-60"
              style={{
                background: "linear-gradient(135deg, #FFD700, #FF8C00)",
                color: "#1A0000",
                boxShadow: "0 0 30px rgba(255,215,0,0.3)",
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 rounded-full border-2 border-t-transparent border-current animate-spin inline-block" />
                  {tab === "login" ? "Signing in…" : "Creating account…"}
                </span>
              ) : tab === "login" ? "Sign In →" : "Create Account →"}
            </button>
          </form>

          {/* Demo hint */}
          <div
            className="mt-5 rounded-xl p-3 text-center"
            style={{ background: "rgba(255,215,0,0.05)", border: "1px solid rgba(255,215,0,0.1)" }}
          >
            <p style={{ color: "#7A5555", fontSize: "0.75rem" }}>
              💡 Register with any email and password to create a local account
            </p>
          </div>
        </div>

        {/* Back link */}
        <div className="text-center mt-6">
          <Link href="/" style={{ color: "#7A5555", fontSize: "0.8rem" }}>
            ← Back to menu
          </Link>
        </div>
      </div>
    </div>
  );
}
