"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import {
  LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Legend, Area, AreaChart,
} from "recharts";

const LEVEL_MAP: Record<string, number> = { Low: 1, Moderate: 2, High: 3 };
const LEVEL_LABEL = ["", "Low", "Moderate", "High"];
const LEVEL_COLORS: Record<string, string> = {
  Low: "#10b981",
  Moderate: "#f59e0b",
  High: "#ec4899",
};

function MetricCard({ label, icon, value, trend }: { label: string; icon: string; value: string; trend?: "up" | "down" | "same" }) {
  const bs = {
    High: { bg: "rgba(236,72,153,0.1)", color: "#f9a8d4", border: "rgba(236,72,153,0.3)" },
    Moderate: { bg: "rgba(245,158,11,0.1)", color: "#fcd34d", border: "rgba(245,158,11,0.3)" },
    Low: { bg: "rgba(16,185,129,0.1)", color: "#6ee7b7", border: "rgba(16,185,129,0.3)" },
  }[value] || { bg: "rgba(139,92,246,0.1)", color: "#a78bfa", border: "rgba(139,92,246,0.3)" };

  return (
    <div className="stat-card" style={{ background: bs.bg, border: `1px solid ${bs.border}` }}>
      <div style={{ fontSize: 28, marginBottom: 10 }}>{icon}</div>
      <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 12, fontWeight: 700, color: "rgba(255,255,255,0.5)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 6 }}>
        {label}
      </div>
      <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 24, fontWeight: 800, color: bs.color }}>
        {value}
      </div>
      {trend && (
        <div style={{ marginTop: 6, fontSize: 12, color: trend === "down" ? "#6ee7b7" : trend === "up" ? "#f9a8d4" : "rgba(255,255,255,0.4)" }}>
          {trend === "down" ? "↓ Improving" : trend === "up" ? "↑ Worsening" : "→ Stable"}
        </div>
      )}
    </div>
  );
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "var(--surface2)",
      border: "1px solid var(--border)",
      borderRadius: 12,
      padding: "12px 16px",
      fontSize: 13,
      fontFamily: "'DM Sans', sans-serif",
    }}>
      <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, marginBottom: 8, color: "var(--text-muted)" }}>{label}</div>
      {payload.map((p: any) => (
        <div key={p.dataKey} style={{ color: p.color, marginBottom: 3 }}>
          {p.dataKey.charAt(0).toUpperCase() + p.dataKey.slice(1)}: <strong>{LEVEL_LABEL[p.value] || p.value}</strong>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    const load = async () => {
      const { data: ud } = await supabase.auth.getUser();
      if (!ud.user) { router.push("/login"); return; }
      setUser(ud.user);

      const { data: rows, error } = await supabase
        .from("assessments")
        .select("*")
        .eq("user_id", ud.user.id)
        .order("date", { ascending: true });

      if (!error && rows) setData(rows);
      setLoading(false);
    };
    load();

    // Real-time updates
    const channel = supabase
      .channel("assessments-changes")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "assessments" }, (payload) => {
        setData(prev => [...prev, payload.new]);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const chartData = data.map(item => ({
    date: new Date(item.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
    anxiety: LEVEL_MAP[item.anxiety] || 0,
    depression: LEVEL_MAP[item.depression] || 0,
    stress: LEVEL_MAP[item.stress] || 0,
    overthinking: LEVEL_MAP[item.overthinking] || 0,
  }));

  const latest = data[data.length - 1];
  const prev = data[data.length - 2];

  const getTrend = (metric: string): "up" | "down" | "same" => {
    if (!latest || !prev) return "same";
    const l = LEVEL_MAP[latest[metric]] || 0;
    const p = LEVEL_MAP[prev[metric]] || 0;
    if (l > p) return "up";
    if (l < p) return "down";
    return "same";
  };

  const overallWellness = latest
    ? Math.round(100 - ((LEVEL_MAP[latest.anxiety] + LEVEL_MAP[latest.depression] + LEVEL_MAP[latest.stress] + LEVEL_MAP[latest.overthinking]) / 12) * 100)
    : null;

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh", color: "var(--text-muted)", fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 40, marginBottom: 12, animation: "spin-slow 2s linear infinite", display: "inline-block" }}>🧠</div>
        <div>Loading your data…</div>
      </div>
    </div>
  );

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: "40px 24px 80px" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 36, flexWrap: "wrap", gap: 16 }}>
        <div>
          <div className="section-label" style={{ marginBottom: 8 }}>Your Dashboard</div>
          <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: "clamp(26px, 4vw, 38px)", fontWeight: 800, letterSpacing: "-0.02em" }}>
            Mental Wellness <span className="grad-text">Overview</span>
          </h1>
          {user && <p style={{ color: "var(--text-muted)", marginTop: 6, fontSize: 14 }}>Welcome back, {user.email?.split("@")[0]} 👋</p>}
        </div>
        <button className="btn-primary" onClick={() => router.push("/consult")}>
          + New Assessment
        </button>
      </div>

      {data.length === 0 ? (
        // Empty state
        <div style={{
          textAlign: "center",
          padding: "80px 40px",
          border: "1px dashed var(--border)",
          borderRadius: 20,
          color: "var(--text-muted)",
        }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>📊</div>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 700, marginBottom: 10, color: "var(--text)" }}>No data yet</h2>
          <p style={{ marginBottom: 24, fontSize: 15 }}>Take your first assessment to start tracking your mental wellness journey.</p>
          <button className="btn-primary" onClick={() => router.push("/consult")}>Take Assessment →</button>
        </div>
      ) : (
        <>
          {/* Wellness score */}
          {overallWellness !== null && (
            <div className="card" style={{
              padding: "28px 32px",
              marginBottom: 20,
              background: "linear-gradient(135deg, rgba(124,58,237,0.12), rgba(6,182,212,0.08))",
              display: "flex",
              alignItems: "center",
              gap: 28,
              flexWrap: "wrap",
            }}>
              <div style={{
                width: 80, height: 80,
                borderRadius: "50%",
                background: `conic-gradient(var(--grad-1), transparent ${overallWellness}%)`,
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
                position: "relative",
              }}>
                <div style={{
                  position: "absolute",
                  width: 60, height: 60,
                  borderRadius: "50%",
                  background: "var(--surface)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontFamily: "'Syne', sans-serif",
                  fontWeight: 800,
                  fontSize: 20,
                  color: "var(--violet-light)",
                }}>
                  {overallWellness}
                </div>
              </div>
              <div>
                <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 800, marginBottom: 4 }}>
                  Overall Wellness Score: <span className="grad-text">{overallWellness}/100</span>
                </div>
                <div style={{ color: "var(--text-muted)", fontSize: 14 }}>
                  Based on your latest assessment — {data.length} total {data.length === 1 ? "session" : "sessions"} tracked
                </div>
              </div>
            </div>
          )}

          {/* Metric cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14, marginBottom: 24 }}>
            <MetricCard label="Anxiety" icon="🧠" value={latest?.anxiety} trend={getTrend("anxiety")} />
            <MetricCard label="Depression" icon="💭" value={latest?.depression} trend={getTrend("depression")} />
            <MetricCard label="Stress" icon="🔥" value={latest?.stress} trend={getTrend("stress")} />
            <MetricCard label="Overthinking" icon="🔁" value={latest?.overthinking} trend={getTrend("overthinking")} />
          </div>

          {/* Chart */}
          {chartData.length > 1 && (
            <div className="card" style={{ padding: 28, marginBottom: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                <div style={{ width: 4, height: 20, borderRadius: 2, background: "var(--grad-1)" }} />
                <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16 }}>Progress Trend</h3>
                <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--text-muted)", background: "var(--surface2)", padding: "4px 10px", borderRadius: 100 }}>
                  Last {chartData.length} sessions
                </span>
              </div>

              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                  <defs>
                    {[
                      { key: "anxiety", color: "#ec4899" },
                      { key: "depression", color: "#8b5cf6" },
                      { key: "stress", color: "#f59e0b" },
                      { key: "overthinking", color: "#06b6d4" },
                    ].map(({ key, color }) => (
                      <linearGradient key={key} id={`grad-${key}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={color} stopOpacity={0.2} />
                        <stop offset="95%" stopColor={color} stopOpacity={0} />
                      </linearGradient>
                    ))}
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="date" tick={{ fill: "var(--text-muted)", fontSize: 11, fontFamily: "'DM Sans', sans-serif" }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 3]} ticks={[1, 2, 3]} tickFormatter={v => LEVEL_LABEL[v] || ""} tick={{ fill: "var(--text-muted)", fontSize: 11, fontFamily: "'DM Sans', sans-serif" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    wrapperStyle={{ fontFamily: "'Syne', sans-serif", fontSize: 12, paddingTop: 16 }}
                    formatter={v => v.charAt(0).toUpperCase() + v.slice(1)}
                  />
                  <Area type="monotone" dataKey="anxiety" stroke="#ec4899" strokeWidth={2.5} fill="url(#grad-anxiety)" dot={{ fill: "#ec4899", strokeWidth: 0, r: 4 }} />
                  <Area type="monotone" dataKey="depression" stroke="#8b5cf6" strokeWidth={2.5} fill="url(#grad-depression)" dot={{ fill: "#8b5cf6", strokeWidth: 0, r: 4 }} />
                  <Area type="monotone" dataKey="stress" stroke="#f59e0b" strokeWidth={2.5} fill="url(#grad-stress)" dot={{ fill: "#f59e0b", strokeWidth: 0, r: 4 }} />
                  <Area type="monotone" dataKey="overthinking" stroke="#06b6d4" strokeWidth={2.5} fill="url(#grad-overthinking)" dot={{ fill: "#06b6d4", strokeWidth: 0, r: 4 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* History table */}
          <div className="card" style={{ padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
              <div style={{ width: 4, height: 20, borderRadius: 2, background: "var(--grad-2)" }} />
              <h3 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16 }}>Assessment History</h3>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "'DM Sans', sans-serif", fontSize: 14 }}>
                <thead>
                  <tr>
                    {["Date", "Anxiety", "Depression", "Stress", "Overthinking"].map(h => (
                      <th key={h} style={{ textAlign: "left", padding: "8px 12px", color: "var(--text-muted)", fontFamily: "'Syne', sans-serif", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", borderBottom: "1px solid var(--border2)" }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...data].reverse().map((row, i) => (
                    <tr key={row.id || i} style={{ borderBottom: "1px solid var(--border2)", transition: "background 0.15s" }}
                      onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.02)")}
                      onMouseLeave={e => (e.currentTarget.style.background = "")}>
                      <td style={{ padding: "12px 12px", color: "var(--text-muted)" }}>
                        {new Date(row.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </td>
                      {["anxiety", "depression", "stress", "overthinking"].map(m => (
                        <td key={m} style={{ padding: "12px 12px" }}>
                          <span style={{
                            display: "inline-block",
                            padding: "3px 10px",
                            borderRadius: 100,
                            fontSize: 12,
                            fontWeight: 700,
                            fontFamily: "'Syne', sans-serif",
                            background: `${LEVEL_COLORS[row[m]]}20`,
                            color: LEVEL_COLORS[row[m]],
                            border: `1px solid ${LEVEL_COLORS[row[m]]}44`,
                          }}>
                            {row[m]}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
