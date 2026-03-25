import { MOCK_PROFILES } from "@/lib/mock";
import { LEVEL_META } from "@/lib/supabase";

export default function MembersPage() {
  const profiles = [...MOCK_PROFILES].sort((a, b) => b.total_score - a.total_score);

  return (
    <div>
      <div style={{ marginBottom: 28, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <h1 style={{ color: "#fff", fontSize: 24, fontWeight: 800, margin: "0 0 4px" }}>Members</h1>
          <p style={{ color: "#444", fontSize: 14, margin: 0 }}>{profiles.length} people in the 242Go pipeline</p>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {profiles.map(p => {
          const meta = LEVEL_META[p.level];
          const passages = [
            { label: "Welcome",        date: p.passage_welcome },
            { label: "Commitment",     date: p.passage_commitment },
            { label: "Deployment",     date: p.passage_deployment },
            { label: "Commission",     date: p.passage_commission },
            { label: "Multiplication", date: p.passage_multiplication },
            { label: "Sending",        date: p.passage_sending },
          ];
          const completedPassages = passages.filter(p => p.date).length;

          return (
            <div key={p.id} style={{ background: "#111", border: "1px solid #1e1e1e", borderRadius: 14, padding: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                    <h2 style={{ color: "#fff", fontSize: 16, fontWeight: 800, margin: 0 }}>{p.first_name} {p.last_name}</h2>
                    <span style={{ background: meta.bg, color: meta.color, fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 6 }}>{meta.label}</span>
                    {!p.fat_passed && <span style={{ background: "#1a1200", color: "#ffaa00", fontSize: 10, fontWeight: 700, padding: "2px 6px", borderRadius: 5 }}>F.A.T. Pending</span>}
                  </div>
                  <p style={{ color: "#555", fontSize: 12, margin: 0 }}>@{p.username} · {p.animal_personality} · Bot: {p.bot_mode}</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p style={{ color: "#cc0000", fontSize: 24, fontWeight: 800, margin: "0 0 2px" }}>{p.total_score}</p>
                  <p style={{ color: "#444", fontSize: 11, margin: 0 }}>Pipeline Score</p>
                </div>
              </div>

              {/* C/C/C bars */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 16 }}>
                {[
                  { label: "Character",    score: p.character_score,    max: 40 },
                  { label: "Competency",   score: p.competency_score,   max: 28 },
                  { label: "Consistency",  score: p.consistency_score,  max: 40 },
                ].map(({ label, score, max }) => {
                  const pct = Math.round((score / max) * 100);
                  return (
                    <div key={label}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                        <span style={{ color: "#555", fontSize: 11 }}>{label}</span>
                        <span style={{ color: "#888", fontSize: 11, fontWeight: 600 }}>{score}/{max}</span>
                      </div>
                      <div style={{ background: "#1e1e1e", borderRadius: 99, height: 4 }}>
                        <div style={{ background: pct >= 70 ? "#cc0000" : pct >= 50 ? "#ff6600" : "#444", borderRadius: 99, height: 4, width: pct + "%" }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Passages */}
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
                {passages.map(({ label, date }) => (
                  <span key={label} style={{ background: date ? "#1a0000" : "#0d0d0d", color: date ? "#cc0000" : "#333", fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 20, border: "1px solid " + (date ? "#3a0000" : "#1a1a1a") }}>
                    {date ? "✓" : "○"} {label}
                  </span>
                ))}
              </div>
              <p style={{ color: "#444", fontSize: 12, margin: 0 }}>{completedPassages}/6 passages · {p.calling_direction}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
