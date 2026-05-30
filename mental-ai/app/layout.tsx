"use client";

import "./globals.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

function NavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const active = pathname === href;
  return (
    <Link
      href={href}
      style={{
        fontFamily: "'Syne', sans-serif",
        fontWeight: 600,
        fontSize: 14,
        color: active ? "var(--violet-light)" : "var(--text-muted)",
        textDecoration: "none",
        padding: "6px 14px",
        borderRadius: 8,
        background: active ? "rgba(124,58,237,0.12)" : "transparent",
        border: active ? "1px solid rgba(124,58,237,0.25)" : "1px solid transparent",
        transition: "all 0.2s",
        letterSpacing: "0.01em",
      }}
    >
      {label}
    </Link>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: listener } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    window.location.href = "/login";
  };

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&display=swap" rel="stylesheet" />
      </head>
      <body style={{ background: "var(--bg)", color: "var(--text)" }}>
        {/* Background orbs */}
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />

        {/* Navbar */}
        <nav className="navbar" style={{ position: "sticky", zIndex: 100 }}>
          {/* Logo */}
          <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 10,
              background: "var(--grad-1)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 16, boxShadow: "0 4px 12px rgba(124,58,237,0.5)"
            }}>🧠</div>
            <span style={{
              fontFamily: "'Syne', sans-serif",
              fontWeight: 800,
              fontSize: 18,
              background: "var(--grad-1)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}>MindCare AI</span>
          </Link>

          {/* Nav links */}
          <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
            <NavLink href="/consult" label="Assessment" />
            <NavLink href="/dashboard" label="Dashboard" />
            <NavLink href="/report" label="Report" />
          </div>

          {/* Auth */}
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            {user ? (
              <>
                <span style={{ fontSize: 13, color: "var(--text-muted)", fontFamily: "'DM Sans', sans-serif" }}>
                  {user.email?.split("@")[0]}
                </span>
                <button
                  onClick={handleLogout}
                  style={{
                    background: "rgba(236,72,153,0.1)",
                    border: "1px solid rgba(236,72,153,0.25)",
                    color: "var(--pink-light)",
                    borderRadius: 8,
                    padding: "6px 14px",
                    fontFamily: "'Syne', sans-serif",
                    fontWeight: 600,
                    fontSize: 13,
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                >
                  Logout
                </button>
              </>
            ) : (
              <Link href="/login">
                <button className="btn-primary" style={{ padding: "8px 20px", fontSize: 13 }}>
                  Sign In
                </button>
              </Link>
            )}
          </div>
        </nav>

        {/* Page content */}
        <main style={{ position: "relative", zIndex: 1 }}>
          {children}
        </main>
      </body>
    </html>
  );
}
