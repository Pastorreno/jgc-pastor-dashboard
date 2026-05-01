import { getProfiles, LEVEL_META } from "@/lib/supabase";

const PASSAGE_INFO = [
  { key: "commission",     label: "The Commission",    number: 4, from: "Servant → Leader",      description: "C/C/C proven. Character, Competency, and Consistency demonstrated — not just claimed. Requires formal commissioning." },
  { key: "multiplication", label: "The Multiplication", number: 5, from: "Leader → Multiplier",   description: "Has developed at least one person to Servant level. The Great Commission is active in them." },
  { key: "sending",        label: "The Sending",        number: 6, from: "Multiplier → Overseer", description: "Ready to carry the system itself. Can deploy 242Go to a new church context." },
];

export default async function PassagesPage() {
  const profiles = await getProfiles();

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ color: "#fff", fontSize: 24, fontWeight: 800, margin: "0 0 4px" }}>Passage Approvals</h1>
        <p style={{ color: "#444", fontSize: 14, margin: 0 }}>Kingdom rites of transition — every passage is earned, recognized publicly, and recorded permanently</p>
      </div>

      {PASSAGE_INFO.map(passage => {
        const pending = profiles.filter(p => {
          if (passage.key === "commission")     return !p.passage_commission && p.fat_passed && p.level_number >= 3;
          if (passage.key === "multiplication") return !p.passage_multiplication && p.passage_commission;
          if (passage.key === "sending")        return !p.passage_sending && p.passage_multiplication;
          return false;
        });

        return (
          <div key={passage.key} style={{ marginBottom: 28 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#1a0000", border: "1px solid #cc0000", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: "#cc0000", fontWeight: 800, flexShrink: 0 }}>
                {passage.number}
              </div>
              <div>
                <h2 style={{ color: "#fff", fontSize: 16, fontWeight: 700, margin: 0 }}>{passage.label}</h2>
                <p style={{ color: "#555", fontSize: 12, margin: 0 }}>{passage.from} · {pending.length} pending</p>
              </div>
            </div>

            {pending.length === 0 && (
              <div style={{ background: "#0d0d0d", border: "1px solid #1a1a1a", borderRadius: 12, padding: 16, marginBottom: 8 }}>
                <p style={{ color: "#333", fontSize: 13, margin: 0 }}>No one pending for this passage right now</p>
              </div>
            )}

            {pending.map(p => {
              const meta = LEVEL_META[p.level];
              return (
                <div key={p.id} style={{ background: "#111", border: "1px solid #2a0000", borderRadius: 14, padding: 20, marginBottom: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                    <div>
                      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4 }}>
                        <h3 style={{ color: "#fff", fontSize: 15, fontWeight: 700, margin: 0 }}>{p.first_name} {p.last_name}</h3>
                        <span style={{ background: meta.bg, color: meta.color, fontSize: 11, fontWeight: 700, padding: "2px 7px", borderRadius: 5 }}>{meta.label}</span>
                      </div>
                      <p style={{ color: "#555", fontSize: 12, margin: 0 }}>Score: {p.total_score} · C/C/C: {p.character_score}/{p.competency_score}/{p.consistency_score}</p>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button style={{ background: "#1e1e1e", color: "#555", border: "1px solid #2a2a2a", borderRadius: 8, padding: "8px 16px", fontSize: 12, cursor: "not-allowed" }} disabled>
                        ✓ Approve — coming soon
                      </button>
                      <button style={{ background: "#1e1e1e", color: "#555", border: "1px solid #2a2a2a", borderRadius: 8, padding: "8px 14px", fontSize: 12, cursor: "not-allowed" }} disabled>
                        Hold — coming soon
                      </button>
                    </div>
                  </div>
                  <div style={{ background: "#0a0a0a", borderRadius: 8, padding: 12 }}>
                    <p style={{ color: "#555", fontSize: 11, margin: "0 0 6px", textTransform: "uppercase", letterSpacing: 1 }}>Calling Direction</p>
                    <p style={{ color: "#888", fontSize: 13, margin: 0 }}>{p.calling_direction}</p>
                  </div>
                  <div style={{ marginTop: 10 }}>
                    <p style={{ color: "#333", fontSize: 11, margin: 0, fontStyle: "italic" }}>{passage.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
