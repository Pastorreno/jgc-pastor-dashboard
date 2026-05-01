import { getProfiles, getAlerts, LEVEL_META, ALERT_META } from "@/lib/supabase";
import type { Level } from "@/lib/supabase";

function StatCard({ label, value, sub, color }: { label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <div style={{ background: "#111", border: "1px solid #1e1e1e", borderRadius: 14, padding: "20px 22px" }}>
      <p style={{ color: "#555", fontSize: 11, margin: "0 0 8px", textTransform: "uppercase", letterSpacing: 1.5 }}>{label}</p>
      <p style={{ color: color || "#fff", fontSize: 32, fontWeight: 800, margin: "0 0 4px" }}>{value}</p>
      {sub && <p style={{ color: "#444", fontSize: 12, margin: 0 }}>{sub}</p>}
    </div>
  );
}

export default async function OverviewPage() {
  const profiles = await getProfiles();
  const allAlerts = await getAlerts();
  const alerts = allAlerts.filter(a => !a.resolved);
  
  const total = profiles.length || 1; // Avoid division by zero
  const byLevel = profiles.reduce((acc, p) => { acc[p.level] = (acc[p.level] || 0) + 1; return acc; }, {} as Record<Level, number>);
  const avgScore = total > 0 ? Math.round(profiles.reduce((a, p) => a + p.total_score, 0) / total) : 0;
  const redAlerts = alerts.filter(a => a.severity === "red").length;
  const pendingPassages = profiles.filter(p => !p.passage_commission && p.level_number >= 3).length;
  const levelOrder: Level[] = ["multiplier", "leader", "servant", "disciple", "seeker"];

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ color: "#fff", fontSize: 24, fontWeight: 800, margin: "0 0 4px" }}>Church Overview</h1>
        <p style={{ color: "#444", fontSize: 14, margin: 0 }}>Jesus Generation · 242Go Pipeline · {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
        <StatCard label="Total Members" value={profiles.length} sub="In the 242Go pipeline" />
        <StatCard label="Avg Pipeline Score" value={avgScore + "%"} sub="Across all C/C/C areas" color="#cc0000" />
        <StatCard label="Active Alerts" value={alerts.length} sub={redAlerts + " require urgent action"} color={redAlerts > 0 ? "#cc0000" : "#888"} />
        <StatCard label="Pending Passages" value={pendingPassages} sub="Awaiting your approval" color="#ff6600" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
        <div style={{ background: "#111", border: "1px solid #1e1e1e", borderRadius: 14, padding: 20 }}>
          <p style={{ color: "#555", fontSize: 11, margin: "0 0 16px", textTransform: "uppercase", letterSpacing: 1.5 }}>Pipeline Distribution</p>
          {levelOrder.map(level => {
            const count = byLevel[level] || 0;
            const pct = Math.round((count / total) * 100);
            const meta = LEVEL_META[level];
            return (
              <div key={level} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                  <span style={{ color: "#ccc", fontSize: 13 }}>{meta.label}</span>
                  <span style={{ color: meta.color, fontSize: 13, fontWeight: 700 }}>{count} ({pct}%)</span>
                </div>
                <div style={{ background: "#1e1e1e", borderRadius: 99, height: 5 }}>
                  <div style={{ background: meta.color, borderRadius: 99, height: 5, width: pct + "%" }} />
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ background: "#111", border: "1px solid #1e1e1e", borderRadius: 14, padding: 20 }}>
          <p style={{ color: "#555", fontSize: 11, margin: "0 0 16px", textTransform: "uppercase", letterSpacing: 1.5 }}>Active Alerts</p>
          {alerts.length === 0 && <p style={{ color: "#444", fontSize: 13, textAlign: "center", padding: "20px 0" }}>No active alerts</p>}
          {alerts.map(alert => {
            const meta = ALERT_META[alert.severity];
            const p = alert.profiles_242go;
            return (
              <div key={alert.id} style={{ background: meta.bg, border: "1px solid " + meta.color + "44", borderRadius: 10, padding: "12px 14px", marginBottom: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ color: "#fff", fontSize: 13, fontWeight: 700 }}>{p?.first_name} {p?.last_name}</span>
                  <span style={{ color: meta.color, fontSize: 11, fontWeight: 700, textTransform: "uppercase" }}>{alert.severity}</span>
                </div>
                <p style={{ color: "#777", fontSize: 12, margin: 0, lineHeight: 1.4 }}>{alert.indicators.slice(0, 85)}...</p>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ background: "#111", border: "1px solid #1e1e1e", borderRadius: 14, padding: 20 }}>
        <p style={{ color: "#555", fontSize: 11, margin: "0 0 16px", textTransform: "uppercase", letterSpacing: 1.5 }}>Top Pipeline Members</p>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>{["Name", "Level", "Score", "Character · Competency · Consistency", "Personality", "F.A.T."].map(h => (
              <th key={h} style={{ color: "#444", fontSize: 11, fontWeight: 600, textAlign: "left", padding: "6px 12px", textTransform: "uppercase", letterSpacing: 0.8 }}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {[...profiles].sort((a, b) => b.total_score - a.total_score).slice(0, 7).map(p => {
              const meta = LEVEL_META[p.level];
              return (
                <tr key={p.id} style={{ borderTop: "1px solid #1a1a1a" }}>
                  <td style={{ padding: "11px 12px", color: "#fff", fontSize: 13, fontWeight: 600 }}>{p.first_name} {p.last_name}</td>
                  <td style={{ padding: "11px 12px" }}><span style={{ background: meta.bg, color: meta.color, fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 6 }}>{meta.label}</span></td>
                  <td style={{ padding: "11px 12px", color: "#cc0000", fontSize: 15, fontWeight: 800 }}>{p.total_score}</td>
                  <td style={{ padding: "11px 12px", color: "#666", fontSize: 12 }}>{p.character_score} · {p.competency_score} · {p.consistency_score}</td>
                  <td style={{ padding: "11px 12px", color: "#555", fontSize: 12, textTransform: "capitalize" }}>{p.animal_personality}</td>
                  <td style={{ padding: "11px 12px", color: p.fat_passed ? "#cc0000" : "#333", fontSize: 12, fontWeight: p.fat_passed ? 700 : 400 }}>{p.fat_passed ? "✓ Passed" : "Pending"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
