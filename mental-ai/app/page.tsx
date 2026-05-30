"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const FEATURES = [
  { icon: "🧬", title: "AI-Powered Analysis", desc: "Real-time mental health assessment using advanced behavioral models trained on clinical data." },
  { icon: "📊", title: "Progress Tracking", desc: "Visualise your mental wellness journey over time with beautiful, detailed charts." },
  { icon: "🛡️", title: "Private & Secure", desc: "Your data is encrypted end-to-end. We never share your information with third parties." },
  { icon: "💡", title: "Personalised Plans", desc: "Get a 14-day actionable recovery plan tailored precisely to your unique profile." },
  { icon: "⚡", title: "Instant Results", desc: "Submit your assessment and receive a comprehensive report in seconds." },
  { icon: "🌿", title: "Holistic Approach", desc: "We consider sleep, stress, activity, social support, and more for a complete picture." },
];

const STATS = [
  { value: "94%", label: "Assessment accuracy" },
  { value: "12k+", label: "Users helped" },
  { value: "4.9★", label: "Average rating" },
  { value: "< 3min", label: "To complete" },
];

export default function Home() {
  const fullText = "Mental wellness,\nreimagined.";
  const [text, setText] = useState("");
  const [phase, setPhase] = useState(0); // 0=typing, 1=done
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let i = 0;
    const t = setInterval(() => {
      setText(fullText.slice(0, i + 1));
      i++;
      if (i >= fullText.length) {
        clearInterval(t);
        setPhase(1);
        setTimeout(() => setVisible(true), 300);
      }
    }, 55);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{ minHeight: "100vh", overflowX: "hidden" }}>

      {/* ── HERO ─────────────────────────────────────────── */}
      <section style={{
        padding: "80px 24px 100px",
        maxWidth: 1100,
        margin: "0 auto",
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: 60,
        alignItems: "center",
      }}>
        {/* Left copy */}
        <div>
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            background: "rgba(124,58,237,0.1)",
            border: "1px solid rgba(124,58,237,0.3)",
            borderRadius: 100,
            padding: "6px 16px",
            marginBottom: 28,
          }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--green)", display: "inline-block", boxShadow: "0 0 8px var(--green)" }} />
            <span style={{ fontFamily: "'Syne', sans-serif", fontSize: 12, fontWeight: 700, color: "var(--violet-light)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
              AI-Powered Mental Health
            </span>
          </div>

          <h1 style={{
            fontFamily: "'Syne', sans-serif",
            fontSize: "clamp(40px, 5vw, 68px)",
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: "-0.03em",
            marginBottom: 24,
            whiteSpace: "pre-line",
            background: "var(--grad-hero)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            minHeight: "2.3em",
          }}>
            {text}
            {phase === 0 && <span style={{ opacity: 1, animation: "none", color: "var(--violet-light)" }}>|</span>}
          </h1>

          <p style={{
            color: "var(--text-muted)",
            fontSize: 17,
            lineHeight: 1.7,
            marginBottom: 36,
            maxWidth: 460,
            fontWeight: 300,
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(16px)",
            transition: "all 0.6s ease",
          }}>
            MindCare AI helps you understand your mental health with clinical-grade assessments, beautiful progress tracking, and personalised action plans — all in minutes.
          </p>

          <div style={{
            display: "flex",
            gap: 14,
            flexWrap: "wrap",
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(16px)",
            transition: "all 0.7s ease",
          }}>
            <Link href="/consult">
              <button className="btn-primary" style={{ fontSize: 16, padding: "14px 32px" }}>
                Start Free Assessment →
              </button>
            </Link>
            <Link href="/dashboard">
              <button className="btn-ghost" style={{ fontSize: 16, padding: "14px 32px" }}>
                View Dashboard
              </button>
            </Link>
          </div>

          {/* Social proof */}
          <div style={{
            marginTop: 40,
            display: "flex",
            gap: 32,
            opacity: visible ? 1 : 0,
            transition: "opacity 0.8s ease 0.2s",
          }}>
            {STATS.map(s => (
              <div key={s.label}>
                <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 800, color: "var(--violet-light)" }}>{s.value}</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: floating visual card */}
        <div style={{
          display: "flex",
          justifyContent: "center",
          opacity: visible ? 1 : 0,
          transform: visible ? "translateY(0)" : "translateY(30px)",
          transition: "all 0.9s ease 0.3s",
        }}>
          <div className="animate-float" style={{ position: "relative", width: 340 }}>
            {/* Main card */}
            <div className="card" style={{ padding: 28, position: "relative" }}>
              {/* Top accent */}
              <div style={{ height: 3, borderRadius: 2, background: "var(--grad-hero)", marginBottom: 20 }} />

              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 13, fontWeight: 700, color: "var(--text-muted)", marginBottom: 16, letterSpacing: "0.05em", textTransform: "uppercase" }}>
                Latest Assessment
              </div>

              {[
                { label: "Anxiety", val: 72, color: "var(--pink)" },
                { label: "Stress", val: 58, color: "var(--amber)" },
                { label: "Depression", val: 34, color: "var(--violet)" },
                { label: "Overthinking", val: 81, color: "var(--cyan)" },
              ].map(item => (
                <div key={item.label} style={{ marginBottom: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{item.label}</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: item.color }}>{item.val}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${item.val}%`, background: item.color }} />
                  </div>
                </div>
              ))}

              <div style={{ marginTop: 20, padding: "12px 16px", borderRadius: 10, background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.2)" }}>
                <div style={{ fontSize: 12, color: "var(--violet-light)", fontWeight: 600, marginBottom: 4, fontFamily: "'Syne', sans-serif" }}>💡 AI Insight</div>
                <div style={{ fontSize: 12, color: "var(--text-muted)", lineHeight: 1.5 }}>High overthinking detected. Consider journaling 10 min before bed.</div>
              </div>
            </div>

            {/* Floating badge */}
            <div style={{
              position: "absolute",
              top: -18,
              right: -18,
              background: "var(--grad-2)",
              borderRadius: 12,
              padding: "10px 16px",
              boxShadow: "0 8px 24px rgba(236,72,153,0.4)",
              fontFamily: "'Syne', sans-serif",
              fontSize: 12,
              fontWeight: 700,
              color: "white",
              whiteSpace: "nowrap",
            }}>
              ✓ Analysis Complete
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ─────────────────────────────────────── */}
      <section style={{
        padding: "80px 24px",
        maxWidth: 1100,
        margin: "0 auto",
      }}>
        <div style={{ textAlign: "center", marginBottom: 56 }}>
          <div className="section-label" style={{ marginBottom: 12 }}>Why MindCare AI</div>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: "clamp(28px, 4vw, 44px)", fontWeight: 800, letterSpacing: "-0.02em", color: "var(--text)" }}>
            Everything you need to{" "}
            <span className="grad-text">heal and grow</span>
          </h2>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: 20,
        }}>
          {FEATURES.map((f, i) => (
            <div key={f.title} className="card" style={{
              padding: 28,
              animationDelay: `${i * 0.1}s`,
              transition: "transform 0.2s, box-shadow 0.2s",
              cursor: "default",
            }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = "translateY(-4px)"; (e.currentTarget as HTMLElement).style.boxShadow = "0 20px 50px rgba(0,0,0,0.4), 0 0 30px rgba(124,58,237,0.12)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = ""; (e.currentTarget as HTMLElement).style.boxShadow = ""; }}
            >
              <div style={{ fontSize: 32, marginBottom: 14 }}>{f.icon}</div>
              <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 17, fontWeight: 700, marginBottom: 8, color: "var(--text)" }}>{f.title}</h3>
              <p style={{ fontSize: 14, color: "var(--text-muted)", lineHeight: 1.65 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────── */}
      <section style={{ padding: "80px 24px 120px", textAlign: "center" }}>
        <div style={{
          maxWidth: 600,
          margin: "0 auto",
          background: "linear-gradient(135deg, rgba(124,58,237,0.15), rgba(6,182,212,0.1))",
          border: "1px solid rgba(124,58,237,0.25)",
          borderRadius: 28,
          padding: "56px 40px",
          boxShadow: "0 20px 60px rgba(124,58,237,0.15)",
        }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>🧠</div>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 32, fontWeight: 800, letterSpacing: "-0.02em", marginBottom: 14 }}>
            Ready to understand yourself better?
          </h2>
          <p style={{ color: "var(--text-muted)", marginBottom: 30, fontSize: 16, lineHeight: 1.6 }}>
            Takes 3 minutes. No credit card. No judgment.
          </p>
          <Link href="/consult">
            <button className="btn-primary" style={{ fontSize: 17, padding: "15px 40px" }}>
              Start Your Assessment →
            </button>
          </Link>
        </div>
      </section>
    </div>
  );
}
