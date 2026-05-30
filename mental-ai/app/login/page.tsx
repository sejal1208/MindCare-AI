"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const router = useRouter();

  const handleAuth = async () => {
    setError(""); setSuccess("");
    setLoading(true);
    if (mode === "login") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message);
      else router.push("/consult");
    } else {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) setError(error.message);
      else { setSuccess("Account created! Please check your email to confirm, then log in."); setMode("login"); }
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight: "calc(100vh - 64px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "40px 24px",
      position: "relative",
    }}>
      {/* Decorative rings */}
      <div style={{
        position: "absolute",
        width: 500, height: 500,
        borderRadius: "50%",
        border: "1px solid rgba(124,58,237,0.1)",
        top: "50%", left: "50%",
        transform: "translate(-50%, -50%)",
        pointerEvents: "none",
      }} />
      <div style={{
        position: "absolute",
        width: 700, height: 700,
        borderRadius: "50%",
        border: "1px solid rgba(6,182,212,0.07)",
        top: "50%", left: "50%",
        transform: "translate(-50%, -50%)",
        pointerEvents: "none",
      }} />

      <div style={{
        width: "100%",
        maxWidth: 420,
        animation: "fadeUp 0.6s ease forwards",
      }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 18,
            background: "var(--grad-1)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 26, margin: "0 auto 18px",
            boxShadow: "0 8px 30px rgba(124,58,237,0.45)",
            animation: "float 4s ease-in-out infinite",
          }}>🧠</div>
          <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: 30, fontWeight: 800, letterSpacing: "-0.02em", marginBottom: 8 }}>
            {mode === "login" ? "Welcome back" : "Create account"}
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: 15 }}>
            {mode === "login" ? "Sign in to your MindCare AI account" : "Start your mental wellness journey"}
          </p>
        </div>

        {/* Toggle */}
        <div style={{
          display: "flex",
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: 12,
          padding: 4,
          marginBottom: 28,
        }}>
          {(["login", "signup"] as const).map(m => (
            <button key={m} onClick={() => { setMode(m); setError(""); setSuccess(""); }} style={{
              flex: 1,
              padding: "10px",
              borderRadius: 9,
              border: "none",
              background: mode === m ? "var(--grad-1)" : "transparent",
              color: mode === m ? "white" : "var(--text-muted)",
              fontFamily: "'Syne', sans-serif",
              fontWeight: 700,
              fontSize: 14,
              cursor: "pointer",
              transition: "all 0.2s",
              boxShadow: mode === m ? "0 4px 16px rgba(124,58,237,0.35)" : "none",
            }}>
              {m === "login" ? "Sign In" : "Sign Up"}
            </button>
          ))}
        </div>

        {/* Form card */}
        <div className="card" style={{ padding: 32 }}>
          {/* Error / success */}
          {error && (
            <div style={{
              background: "rgba(236,72,153,0.1)",
              border: "1px solid rgba(236,72,153,0.3)",
              borderRadius: 10,
              padding: "12px 16px",
              marginBottom: 20,
              color: "var(--pink-light)",
              fontSize: 14,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}>
              ⚠️ {error}
            </div>
          )}
          {success && (
            <div style={{
              background: "rgba(16,185,129,0.1)",
              border: "1px solid rgba(16,185,129,0.3)",
              borderRadius: 10,
              padding: "12px 16px",
              marginBottom: 20,
              color: "var(--green-light)",
              fontSize: 14,
            }}>
              ✅ {success}
            </div>
          )}

          {/* Email */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontFamily: "'Syne', sans-serif", fontSize: 13, fontWeight: 600, color: "var(--text-muted)", marginBottom: 8, letterSpacing: "0.03em" }}>
              EMAIL ADDRESS
            </label>
            <input
              className="input"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleAuth()}
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: 28 }}>
            <label style={{ display: "block", fontFamily: "'Syne', sans-serif", fontSize: 13, fontWeight: 600, color: "var(--text-muted)", marginBottom: 8, letterSpacing: "0.03em" }}>
              PASSWORD
            </label>
            <input
              className="input"
              type="password"
              placeholder="••••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleAuth()}
            />
          </div>

          {/* CTA */}
          <button
            className="btn-primary"
            onClick={handleAuth}
            disabled={loading || !email || !password}
            style={{ width: "100%", fontSize: 16, padding: "14px", opacity: (loading || !email || !password) ? 0.6 : 1 }}
          >
            {loading ? "⏳ Please wait…" : mode === "login" ? "Sign In →" : "Create Account →"}
          </button>
        </div>

        {/* Footer note */}
        <p style={{ textAlign: "center", marginTop: 20, fontSize: 13, color: "var(--text-dim)" }}>
          By continuing, you agree to our{" "}
          <span style={{ color: "var(--violet-light)", cursor: "pointer" }}>Terms of Service</span>
          {" "}and{" "}
          <span style={{ color: "var(--violet-light)", cursor: "pointer" }}>Privacy Policy</span>.
        </p>
      </div>
    </div>
  );
}
