"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

const LEVEL_MAP: Record<string, number> = { Low: 1, Moderate: 2, High: 3 };

function ScoreRing({ value, max = 3, color, size = 72 }: { value: number; max?: number; color: string; size?: number }) {
  const pct = value / max;
  const r = (size / 2) - 6;
  const circ = 2 * Math.PI * r;
  const dash = circ * pct;

  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={5} />
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none"
        stroke={color}
        strokeWidth={5}
        strokeLinecap="round"
        strokeDasharray={`${dash} ${circ}`}
        style={{ filter: `drop-shadow(0 0 6px ${color}88)`, transition: "stroke-dasharray 1s ease" }}
      />
    </svg>
  );
}

const METRIC_META = [
  { key: "anxiety", label: "Anxiety", icon: "🧠", color: "#ec4899" },
  { key: "depression", label: "Depression", icon: "💭", color: "#8b5cf6" },
  { key: "stress", label: "Stress", icon: "🔥", color: "#f59e0b" },
  { key: "overthinking", label: "Overthinking", icon: "🔁", color: "#06b6d4" },
];

const WEEK_PLAN: Record<string, { week1: string[]; week2: string[] }> = {
  High_anxiety: {
    week1: ["Box breathing: 4s inhale, hold 4, exhale 4, hold 4 — repeat 6x daily", "Cut caffeine after 12pm", "Track your anxiety triggers in a notes app"],
    week2: ["Progressive muscle relaxation before sleep", "Introduce 10 min of cold-water face wash in mornings", "Social activity once — coffee, a walk, anything"],
  },
  High_depression: {
    week1: ["Wake at consistent time every day — sunlight within 30 min", "One micro-task per day: something small you can complete", "Text one friend or family member daily"],
    week2: ["Increase physical movement — even just a 15-min walk counts", "Watch or read something that made you laugh before", "Make your bed — small wins build momentum"],
  },
  High_stress: {
    week1: ["List top 3 stressors & write one action you can take for each", "Strict work-off time: set a phone alarm, stop at that time", "Sleep 7-9 hrs — non-negotiable for stress regulation"],
    week2: ["Learn to say no to one commitment this week", "Batch check emails/messages — not continuously", "Reward yourself at end of week with something you enjoy"],
  },
};

const DEFAULT_PLAN = {
  week1: ["Daily 10-min mindfulness or meditation session", "Maintain a consistent sleep schedule", "Hydrate properly — 8 glasses per day minimum"],
  week2: ["Add 20 min of gentle exercise daily", "Limit social media to 30 min/day", "Connect with a friend or loved one in person"],
};

export default function ReportPage() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    const load = async () => {
      const { data: ud } = await supabase.auth.getUser();
      if (!ud.user) { router.push("/login"); return; }
      setUser(ud.user);

      const { data: rows } = await supabase
        .from("assessments")
        .select("*")
        .eq("user_id", ud.user.id)
        .order("date", { ascending: false })
        .limit(1);

      if (rows && rows.length > 0) setResult(rows[0]);
      setLoading(false);
    };
    load();
  }, []);

  const getWeekPlan = () => {
    if (!result) return DEFAULT_PLAN;
    if (result.anxiety === "High") return WEEK_PLAN.High_anxiety;
    if (result.depression === "High") return WEEK_PLAN.High_depression;
    if (result.stress === "High") return WEEK_PLAN.High_stress;
    return DEFAULT_PLAN;
  };

  const getRootCauses = () => {
    if (!result) return [];
    const causes = [];
    if (result.stress === "High") causes.push({ icon: "💼", text: "Elevated work or financial stress is likely a primary driver" });
    if (result.overthinking === "High") causes.push({ icon: "🔄", text: "Cyclical thought patterns and difficulty disengaging from worry" });
    if (LEVEL_MAP[result.anxiety] >= 2) causes.push({ icon: "⚡", text: "Heightened nervous system activation suggesting chronic stress exposure" });
    if (LEVEL_MAP[result.depression] >= 2) causes.push({ icon: "🌑", text: "Reduced motivation and mood regulation, possibly linked to low self-esteem or social isolation" });
    if (causes.length === 0) causes.push({ icon: "✅", text: "No significant stress triggers detected at this time — keep maintaining your habits!" });
    return causes;
  };

  const weekPlan = getWeekPlan();
  const overallScore = result
    ? Math.round(100 - ((LEVEL_MAP[result.anxiety] + LEVEL_MAP[result.depression] + LEVEL_MAP[result.stress] + LEVEL_MAP[result.overthinking]) / 12) * 100)
    : null;

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh", color: "var(--text-muted)" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>📄</div>
        <div>Generating your report…</div>
      </div>
    </div>
  );

  if (!result) return (
    <div style={{ maxWidth: 700, margin: "80px auto", padding: "0 24px", textAlign: "center" }}>
      <div style={{ fontSize: 64, marginBottom: 20 }}>📭</div>
      <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 26, fontWeight: 800, marginBottom: 12 }}>No report yet</h2>
      <p style={{ color: "var(--text-muted)", marginBottom: 28 }}>Complete your first assessment to generate a personalised report.</p>
      <button className="btn-primary" onClick={() => router.push("/consult")}>Start Assessment →</button>
    </div>
  );

  return (
    <div style={{ maxWidth: 860, margin: "0 auto", padding: "40px 24px 100px" }}>
      {/* Header */}
      <div style={{ marginBottom: 36 }}>
        <div className="section-label" style={{ marginBottom: 8 }}>Mental Health Report</div>
        <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 800, letterSpacing: "-0.02em" }}>
          Your <span className="grad-text">Detailed Report</span>
        </h1>
        <p style={{ color: "var(--text-muted)", marginTop: 8, fontSize: 14 }}>
          Based on assessment from {new Date(result.date).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </p>
      </div>

      {/* Score ring row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14, marginBottom: 24 }}>
        {METRIC_META.map(m => {
          const level = result[m.key];
          const num = LEVEL_MAP[level] || 0;
          return (
            <div key={m.key} className="card" style={{ padding: "24px 16px", textAlign: "center" }}>
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 10, position: "relative" }}>
                <ScoreRing value={num} color={m.color} />
                <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", fontSize: 18 }}>
                  {m.icon}
                </div>
              </div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 12, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>
                {m.label}
              </div>
              <div style={{
                display: "inline-block",
                padding: "4px 14px",
                borderRadius: 100,
                fontFamily: "'Syne', sans-serif",
                fontWeight: 800,
                fontSize: 13,
                background: `${m.color}20`,
                color: m.color,
                border: `1px solid ${m.color}44`,
              }}>
                {level}
              </div>
            </div>
          );
        })}
      </div>

      {/* Overall wellness */}
      {overallScore !== null && (
        <div className="card" style={{
          padding: "24px 28px",
          marginBottom: 20,
          background: "linear-gradient(135deg, rgba(124,58,237,0.12), rgba(6,182,212,0.07))",
          display: "flex",
          alignItems: "center",
          gap: 20,
        }}>
          <div style={{
            fontFamily: "'Syne', sans-serif",
            fontSize: 52,
            fontWeight: 800,
            background: overallScore >= 60 ? "var(--grad-3)" : overallScore >= 40 ? "var(--grad-2)" : "var(--grad-1)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            lineHeight: 1,
          }}>
            {overallScore}
          </div>
          <div>
            <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 18, marginBottom: 4 }}>Overall Wellness Score</div>
            <div style={{ color: "var(--text-muted)", fontSize: 14 }}>
              {overallScore >= 70 ? "You're doing well! Small improvements will take you further." :
               overallScore >= 45 ? "Moderate areas of concern. Consistent habits will make a big difference." :
               "Significant stress detected. Please consider speaking to a mental health professional."}
            </div>
          </div>
        </div>
      )}

      {/* Summary */}
      <div className="card" style={{ padding: 28, marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <div style={{ width: 4, height: 20, borderRadius: 2, background: "var(--grad-1)" }} />
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 18 }}>🧠 Summary</h2>
        </div>
        <p style={{ color: "var(--text-muted)", fontSize: 15, lineHeight: 1.75 }}>
          You are currently experiencing <strong style={{ color: "var(--text)" }}>{result.anxiety}</strong> anxiety,{" "}
          <strong style={{ color: "var(--text)" }}>{result.depression}</strong> depression indicators,{" "}
          <strong style={{ color: "var(--text)" }}>{result.stress}</strong> stress, and{" "}
          <strong style={{ color: "var(--text)" }}>{result.overthinking}</strong> overthinking patterns.{" "}
          {result.anxiety === "High" || result.stress === "High"
            ? "Your nervous system appears to be under considerable strain. The most important first step is reducing the activation load — through rest, breathing, and disconnecting from stressors."
            : "You are in a manageable zone. Building consistent daily habits now will prevent escalation and strengthen your long-term resilience."}
        </p>
      </div>

      {/* Root causes */}
      <div className="card" style={{ padding: 28, marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <div style={{ width: 4, height: 20, borderRadius: 2, background: "var(--grad-2)" }} />
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 18 }}>🔍 Root Causes</h2>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {getRootCauses().map((c, i) => (
            <div key={i} style={{
              display: "flex",
              gap: 14,
              padding: "14px 16px",
              background: "rgba(255,255,255,0.02)",
              border: "1px solid var(--border2)",
              borderRadius: 12,
            }}>
              <span style={{ fontSize: 20 }}>{c.icon}</span>
              <p style={{ color: "var(--text-muted)", fontSize: 14, lineHeight: 1.6 }}>{c.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 14-day plan */}
      <div className="card" style={{ padding: 28, background: "linear-gradient(135deg, rgba(124,58,237,0.07), rgba(16,185,129,0.04))" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
          <div style={{ width: 4, height: 20, borderRadius: 2, background: "var(--grad-3)" }} />
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 18 }}>🗓️ Your 14-Day Recovery Plan</h2>
        </div>

        {[
          { label: "Week 1 — Stabilise", color: "#7c3aed", items: weekPlan.week1 },
          { label: "Week 2 — Build Momentum", color: "#10b981", items: weekPlan.week2 },
        ].map(week => (
          <div key={week.label} style={{ marginBottom: 24 }}>
            <div style={{
              fontFamily: "'Syne', sans-serif",
              fontWeight: 700,
              fontSize: 14,
              color: week.color,
              marginBottom: 12,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}>
              {week.label}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {week.items.map((item, i) => (
                <div key={i} style={{
                  display: "flex",
                  gap: 12,
                  padding: "12px 16px",
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid var(--border2)",
                  borderRadius: 10,
                }}>
                  <div style={{
                    flexShrink: 0,
                    width: 24, height: 24,
                    borderRadius: "50%",
                    background: `${week.color}22`,
                    border: `1px solid ${week.color}44`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontFamily: "'Syne', sans-serif",
                    fontWeight: 800,
                    fontSize: 12,
                    color: week.color,
                    marginTop: 1,
                  }}>{i + 1}</div>
                  <p style={{ color: "var(--text-muted)", fontSize: 14, lineHeight: 1.6 }}>{item}</p>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Disclaimer */}
        <div style={{
          padding: "14px 18px",
          background: "rgba(245,158,11,0.08)",
          border: "1px solid rgba(245,158,11,0.2)",
          borderRadius: 10,
          fontSize: 13,
          color: "#fcd34d",
          lineHeight: 1.6,
        }}>
          ⚠️ <strong>Disclaimer:</strong> This report is for informational purposes only and does not constitute medical advice.
          If you are experiencing severe distress, please consult a qualified mental health professional.
        </div>

        <div style={{ marginTop: 20, display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button className="btn-primary" onClick={() => router.push("/dashboard")}>View Dashboard →</button>
          <button className="btn-ghost" onClick={() => router.push("/consult")}>Retake Assessment</button>
        </div>
      </div>
    </div>
  );
}
