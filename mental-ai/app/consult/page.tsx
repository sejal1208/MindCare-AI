"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

const FIELDS = [
  {
    key: "Sleep_Hours",
    label: "Sleep Hours",
    icon: "😴",
    min: 0, max: 12, step: 0.5,
    unit: "hrs/night",
    desc: "Average hours of sleep per night",
    color: "#7c3aed",
  },
  {
    key: "Physical_Activity_Hours",
    label: "Physical Activity",
    icon: "🏃",
    min: 0, max: 10, step: 0.5,
    unit: "hrs/week",
    desc: "Exercise or physical activity per week",
    color: "#10b981",
  },
  {
    key: "Social_Support_Score",
    label: "Social Support",
    icon: "🤝",
    min: 0, max: 10, step: 1,
    unit: "/ 10",
    desc: "How supported do you feel by friends & family?",
    color: "#06b6d4",
  },
  {
    key: "Self_Esteem_Score",
    label: "Self-Esteem",
    icon: "💪",
    min: 0, max: 10, step: 1,
    unit: "/ 10",
    desc: "How confident do you feel about yourself?",
    color: "#f59e0b",
  },
  {
    key: "Life_Satisfaction_Score",
    label: "Life Satisfaction",
    icon: "🌟",
    min: 0, max: 10, step: 1,
    unit: "/ 10",
    desc: "How satisfied are you with your life overall?",
    color: "#8b5cf6",
  },
  {
    key: "Loneliness_Score",
    label: "Loneliness",
    icon: "🌧️",
    min: 0, max: 10, step: 1,
    unit: "/ 10",
    desc: "How lonely or isolated do you feel? (10 = very lonely)",
    color: "#ec4899",
  },
  {
    key: "Financial_Stress",
    label: "Financial Stress",
    icon: "💸",
    min: 0, max: 10, step: 1,
    unit: "/ 10",
    desc: "Stress level related to finances (10 = very stressed)",
    color: "#f97316",
  },
  {
    key: "Work_Stress",
    label: "Work Stress",
    icon: "💼",
    min: 0, max: 10, step: 1,
    unit: "/ 10",
    desc: "Stress level from work or studies (10 = very stressed)",
    color: "#ef4444",
  },
];

const TOGGLES = [
  { key: "Meditation", label: "Meditation", icon: "🧘", desc: "Do you meditate regularly?" },
  { key: "Therapy", label: "Therapy", icon: "💬", desc: "Are you currently seeing a therapist?" },
  { key: "Substance_Use", label: "Substance Use", icon: "🚭", desc: "Do you use alcohol/substances regularly?" },
];

const STEPS = ["Lifestyle", "Mental State", "Support & Habits", "Results"];

function getBadgeStyle(level: string) {
  if (level === "High") return { bg: "rgba(236,72,153,0.15)", color: "#f9a8d4", border: "rgba(236,72,153,0.35)", emoji: "🔴" };
  if (level === "Moderate") return { bg: "rgba(245,158,11,0.15)", color: "#fcd34d", border: "rgba(245,158,11,0.35)", emoji: "🟡" };
  return { bg: "rgba(16,185,129,0.15)", color: "#6ee7b7", border: "rgba(16,185,129,0.35)", emoji: "🟢" };
}

export default function ConsultPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({
    Sleep_Hours: 7,
    Physical_Activity_Hours: 3,
    Social_Support_Score: 6,
    Self_Esteem_Score: 6,
    Life_Satisfaction_Score: 6,
    Loneliness_Score: 4,
    Financial_Stress: 4,
    Work_Stress: 5,
    Meditation: 0,
    Therapy: 0,
    Substance_Use: 0,
  });
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [backendError, setBackendError] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
  }, []);

  const handleSlider = (key: string, val: number) => {
    setFormData(prev => ({ ...prev, [key]: val }));
  };

  const handleToggle = (key: string) => {
    setFormData(prev => ({ ...prev, [key]: (prev as any)[key] === 1 ? 0 : 1 }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setBackendError("");
    try {
      // Call Next.js API proxy (which forwards to FastAPI)
      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Backend returned ${res.status}`);
      }
      const data = await res.json();
      setResult(data);

      // Save to Supabase
      if (user) {
        const { error } = await supabase.from("assessments").insert([{
          user_id: user.id,
          anxiety: data.anxiety,
          depression: data.depression,
          stress: data.stress,
          overthinking: data.overthinking,
          sleep_hours: formData.Sleep_Hours,
          work_stress: formData.Work_Stress,
          financial_stress: formData.Financial_Stress,
          self_esteem: formData.Self_Esteem_Score,
          loneliness: formData.Loneliness_Score,
          date: new Date().toISOString(),
        }]);
        if (!error) setSaved(true);
        else console.error("Supabase insert error:", error);
      }

      setStep(3); // go to results
    } catch (e: any) {
      setBackendError(e.message || "Could not reach the prediction server. Make sure FastAPI is running on port 8000.");
    } finally {
      setLoading(false);
    }
  };

  const getActionPlan = () => {
    if (!result) return [];
    const steps: string[] = [];
    if (result.anxiety === "High") { steps.push("🌬️ Practice box breathing for 5 min every morning"); steps.push("☕ Reduce caffeine — switch to herbal tea after 2pm"); }
    if (result.depression === "High" || result.depression === "Moderate") { steps.push("☀️ Get sunlight exposure within 30 min of waking"); steps.push("🚶 A 15-min walk daily can reduce depressive symptoms by 26%"); }
    if (result.stress === "High") { steps.push("✅ Break your to-do list into micro-tasks (max 20 min each)"); steps.push("🛑 Take a full 10-min screen-free break every 90 min"); }
    if (result.overthinking === "High") { steps.push("📓 Journal your top 3 worries before bed — release the loop"); steps.push("⏱️ Set a 2-min timer: decide or defer, never ruminate"); }
    steps.push("😴 Maintain a consistent sleep & wake time, even on weekends");
    return steps;
  };

  const fieldGroups = [
    [FIELDS[0], FIELDS[1]], // sleep, activity
    [FIELDS[2], FIELDS[3], FIELDS[4], FIELDS[5]], // social, esteem, satisfaction, loneliness
    [FIELDS[6], FIELDS[7]], // financial, work stress + toggles
  ];

  // ── STEP CONTENT ──────────────────────────────────────────
  const renderStep = () => {
    if (step === 3 && result) return renderResults();

    const currentFields = fieldGroups[step] || [];
    return (
      <div style={{ animation: "fadeUp 0.4s ease" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
          {currentFields.map(f => (
            <div key={f.key} className="card" style={{ padding: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 24, marginBottom: 6 }}>{f.icon}</div>
                  <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 15, color: "var(--text)" }}>{f.label}</div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 3, lineHeight: 1.4 }}>{f.desc}</div>
                </div>
                <div style={{
                  background: `${f.color}22`,
                  border: `1px solid ${f.color}44`,
                  borderRadius: 10,
                  padding: "6px 12px",
                  fontFamily: "'Syne', sans-serif",
                  fontWeight: 800,
                  fontSize: 20,
                  color: f.color,
                  minWidth: 64,
                  textAlign: "center",
                }}>
                  {(formData as any)[f.key]}
                  <span style={{ fontSize: 11, fontWeight: 400, color: f.color, display: "block", opacity: 0.7 }}>{f.unit}</span>
                </div>
              </div>
              <input
                type="range"
                min={f.min} max={f.max} step={f.step}
                value={(formData as any)[f.key]}
                onChange={e => handleSlider(f.key, Number(e.target.value))}
                style={{
                  background: `linear-gradient(to right, ${f.color} 0%, ${f.color} ${((formData as any)[f.key] - f.min) / (f.max - f.min) * 100}%, var(--surface2) ${((formData as any)[f.key] - f.min) / (f.max - f.min) * 100}%, var(--surface2) 100%)`,
                }}
              />
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
                <span style={{ fontSize: 11, color: "var(--text-dim)" }}>{f.min}</span>
                <span style={{ fontSize: 11, color: "var(--text-dim)" }}>{f.max}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Toggles on step 2 */}
        {step === 2 && (
          <div style={{ marginTop: 16 }}>
            <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 13, fontWeight: 700, color: "var(--text-muted)", marginBottom: 12, letterSpacing: "0.05em", textTransform: "uppercase" }}>
              Habits & Behaviours
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
              {TOGGLES.map(t => {
                const on = (formData as any)[t.key] === 1;
                return (
                  <div key={t.key} className="card" style={{
                    padding: "18px 20px",
                    cursor: "pointer",
                    border: on ? "1px solid rgba(124,58,237,0.4)" : undefined,
                    background: on ? "rgba(124,58,237,0.08)" : undefined,
                    transition: "all 0.2s",
                  }} onClick={() => handleToggle(t.key)}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <div style={{ fontSize: 20, marginBottom: 4 }}>{t.icon}</div>
                        <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 14 }}>{t.label}</div>
                        <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>{t.desc}</div>
                      </div>
                      <div style={{
                        width: 44, height: 24, borderRadius: 12,
                        background: on ? "var(--grad-1)" : "var(--surface2)",
                        position: "relative",
                        transition: "background 0.2s",
                        flexShrink: 0,
                        marginLeft: 12,
                      }}>
                        <div style={{
                          position: "absolute",
                          width: 18, height: 18,
                          borderRadius: "50%",
                          background: "white",
                          top: 3,
                          left: on ? 23 : 3,
                          transition: "left 0.2s",
                          boxShadow: "0 1px 4px rgba(0,0,0,0.3)",
                        }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Error */}
        {backendError && (
          <div style={{
            marginTop: 16, padding: "14px 18px",
            background: "rgba(236,72,153,0.1)", border: "1px solid rgba(236,72,153,0.3)",
            borderRadius: 12, color: "var(--pink-light)", fontSize: 14,
          }}>
            ⚠️ {backendError}
          </div>
        )}
      </div>
    );
  };

  const renderResults = () => {
    const metrics = [
      { key: "anxiety", label: "Anxiety", icon: "🧠" },
      { key: "depression", label: "Depression", icon: "💭" },
      { key: "stress", label: "Stress", icon: "🔥" },
      { key: "overthinking", label: "Overthinking", icon: "🔁" },
    ];

    return (
      <div style={{ animation: "fadeUp 0.5s ease" }}>
        {saved && (
          <div style={{
            padding: "12px 18px", borderRadius: 12, marginBottom: 20,
            background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)",
            color: "var(--green-light)", fontSize: 14, display: "flex", alignItems: "center", gap: 8,
          }}>
            ✅ Results saved to your profile successfully!
          </div>
        )}

        {/* Score cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14, marginBottom: 24 }}>
          {metrics.map(m => {
            const bs = getBadgeStyle(result[m.key]);
            return (
              <div key={m.key} className="card" style={{ padding: "24px 20px", textAlign: "center", border: `1px solid ${bs.border}` }}>
                <div style={{ fontSize: 32, marginBottom: 10 }}>{m.icon}</div>
                <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 13, fontWeight: 700, color: "var(--text-muted)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  {m.label}
                </div>
                <div style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  background: bs.bg,
                  border: `1px solid ${bs.border}`,
                  borderRadius: 100,
                  padding: "6px 16px",
                  fontFamily: "'Syne', sans-serif",
                  fontWeight: 800,
                  fontSize: 15,
                  color: bs.color,
                }}>
                  {bs.emoji} {result[m.key]}
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="card" style={{ padding: 24, marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <div style={{ width: 4, height: 20, borderRadius: 2, background: "var(--grad-1)" }} />
            <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 17 }}>AI Analysis Summary</h3>
          </div>
          <p style={{ color: "var(--text-muted)", fontSize: 15, lineHeight: 1.7 }}>
            Based on your responses, you are experiencing <strong style={{ color: "var(--text)" }}>{result.anxiety}</strong> anxiety
            and <strong style={{ color: "var(--text)" }}>{result.depression}</strong> signs of depression.
            Your stress levels are <strong style={{ color: "var(--text)" }}>{result.stress}</strong>,
            and overthinking patterns are <strong style={{ color: "var(--text)" }}>{result.overthinking}</strong>.
          </p>
        </div>

        {/* Action plan */}
        <div className="card" style={{ padding: 24, background: "linear-gradient(135deg, rgba(124,58,237,0.08), rgba(6,182,212,0.05))" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <div style={{ width: 4, height: 20, borderRadius: 2, background: "var(--grad-2)" }} />
            <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 17 }}>🛠️ Your Personalised Action Plan</h3>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {getActionPlan().map((s, i) => (
              <div key={i} style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 12,
                padding: "12px 16px",
                background: "rgba(255,255,255,0.03)",
                borderRadius: 10,
                border: "1px solid var(--border2)",
                fontSize: 14,
                color: "var(--text-muted)",
                lineHeight: 1.5,
              }}>
                <span style={{
                  flexShrink: 0,
                  width: 22, height: 22,
                  borderRadius: "50%",
                  background: "var(--grad-1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 11,
                  fontWeight: 800,
                  color: "white",
                  fontFamily: "'Syne', sans-serif",
                  marginTop: 1,
                }}>{i + 1}</span>
                {s}
              </div>
            ))}
          </div>
          <div style={{ marginTop: 20, display: "flex", gap: 12 }}>
            <button className="btn-primary" onClick={() => router.push("/report")}>
              View Full Report →
            </button>
            <button className="btn-ghost" onClick={() => router.push("/dashboard")}>
              View Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "40px 24px 80px" }}>
      {/* Header */}
      <div style={{ marginBottom: 36 }}>
        <div className="section-label" style={{ marginBottom: 8 }}>Mental Health Assessment</div>
        <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: "clamp(28px, 4vw, 40px)", fontWeight: 800, letterSpacing: "-0.02em" }}>
          How are you <span className="grad-text">really</span> doing?
        </h1>
        <p style={{ color: "var(--text-muted)", marginTop: 8, fontSize: 15 }}>
          Answer honestly — this is for you. Takes about 3 minutes.
        </p>
      </div>

      {/* Progress bar */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          {STEPS.map((s, i) => (
            <div key={s} style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              gap: 6,
              cursor: i < step ? "pointer" : "default",
            }} onClick={() => i < step && setStep(i)}>
              <div style={{
                height: 4, borderRadius: 2,
                background: i <= step ? "var(--grad-1)" : "var(--surface2)",
                transition: "background 0.3s",
              }} />
              <div style={{
                fontSize: 12,
                fontFamily: "'Syne', sans-serif",
                fontWeight: i === step ? 700 : 500,
                color: i === step ? "var(--violet-light)" : i < step ? "var(--text-muted)" : "var(--text-dim)",
              }}>
                {s}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Step content */}
      {renderStep()}

      {/* Navigation */}
      {step < 3 && (
        <div style={{ marginTop: 28, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <button
            className="btn-ghost"
            onClick={() => setStep(s => Math.max(0, s - 1))}
            disabled={step === 0}
            style={{ opacity: step === 0 ? 0.3 : 1 }}
          >
            ← Back
          </button>

          {step < 2 ? (
            <button className="btn-primary" onClick={() => setStep(s => s + 1)}>
              Continue →
            </button>
          ) : (
            <button
              className="btn-primary"
              onClick={handleSubmit}
              disabled={loading}
              style={{ padding: "14px 32px", fontSize: 16, opacity: loading ? 0.7 : 1 }}
            >
              {loading ? "⏳ Analysing…" : "Get My Results →"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
