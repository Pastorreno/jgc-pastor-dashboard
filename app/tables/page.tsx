import { MOCK_PROFILES } from "@/lib/mock";
import { LEVEL_META } from "@/lib/supabase";

export default function TablesPage() {
  const profiles = MOCK_PROFILES;

  // Auto-group: leaders anchor tables, disciples/seekers fill seats
  const leaders = profiles.filter(p => p.level_number >= 4);
  const others = profiles.filter(p => p.level_number < 4);

  const tables = leaders.map((leader, i) => {
    const members = others.slice(i * 3, i * 3 + 3);
    return { id: i + 1, anchor: leader, members };
  });

  const unassigned = others.slice(leaders.length * 3);

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ color: "#fff", fontSize: 24, fontWeight: 800, margin: "0 0 4px" }}>Tables of 4</h1>
        <p style={{ color: "#444", fontSize: 14, margin: 0 }}>Jesus walking with his local church — intentional groups of 4, anchored by a Leader or Multiplier</p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {tables.map(table => {
          const anchor = table.anchor;
          const anchorMeta = LEVEL_META[anchor.level];
          const health = table.members.length === 3 ? "Full" : table.members.length >= 2 ? "Healthy" : "Needs Members";
          const healthColor = health === "Full" ? "#cc0000" : health === "Healthy" ? "#ff6600" : "#555";

          return (
            <div key={table.id} style={{ background: "#111", border: "1px solid #1e1e1e", borderRadius: 16, overflow: "hidden" }}>
              {/* Table header */}
              <div style={{ background: "#1a0000", borderBottom: "1px solid #2a0000", padding: "14px 20px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <p style={{ color: "#cc0000", fontSize: 10, margin: "0 0 2px", fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5 }}>Table {table.id}</p>
                  <h3 style={{ color: "#fff", fontSize: 15, fontWeight: 700, margin: 0 }}>Anchored by {anchor.first_name} {anchor.last_name}</h3>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={{ background: anchorMeta.bg, color: anchorMeta.color, fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 6 }}>{anchorMeta.label}</span>
                  <span style={{ color: healthColor, fontSize: 12, fontWeight: 700 }}>{health} · {table.members.length + 1}/4</span>
                </div>
              </div>

              {/* Members */}
              <div style={{ padding: 16 }}>
                {/* Anchor */}
                <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid #1a1a1a" }}>
                  <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#1a0000", border: "2px solid #cc0000", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: "#cc0000", fontWeight: 800, flexShrink: 0 }}>
                    {anchor.first_name[0]}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ color: "#fff", fontSize: 13, fontWeight: 700, margin: "0 0 2px" }}>{anchor.first_name} {anchor.last_name} <span style={{ color: "#cc0000", fontSize: 10, fontWeight: 600 }}>ANCHOR</span></p>
                    <p style={{ color: "#555", fontSize: 11, margin: 0, textTransform: "capitalize" }}>{anchor.animal_personality} · Score: {anchor.total_score}</p>
                  </div>
                </div>

                {/* Table members */}
                {table.members.map(member => {
                  const meta = LEVEL_META[member.level];
                  return (
                    <div key={member.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid #141414" }}>
                      <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#111", border: "1px solid #2a2a2a", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: "#666", flexShrink: 0 }}>
                        {member.first_name[0]}
                      </div>
                      <div style={{ flex: 1 }}>
                        <p style={{ color: "#ccc", fontSize: 13, fontWeight: 600, margin: "0 0 2px" }}>{member.first_name} {member.last_name}</p>
                        <p style={{ color: "#444", fontSize: 11, margin: 0, textTransform: "capitalize" }}>{member.animal_personality} · {meta.label} · {member.total_score} pts</p>
                      </div>
                      <span style={{ color: meta.color, fontSize: 11, fontWeight: 700 }}>{meta.label}</span>
                    </div>
                  );
                })}

                {/* Empty seats */}
                {Array.from({ length: Math.max(0, 3 - table.members.length) }).map((_, i) => (
                  <div key={"empty" + i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid #111" }}>
                    <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#0d0d0d", border: "1px dashed #222", flexShrink: 0 }} />
                    <p style={{ color: "#2a2a2a", fontSize: 13, margin: 0, fontStyle: "italic" }}>Open seat</p>
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {unassigned.length > 0 && (
          <div style={{ background: "#111", border: "1px solid #1e1e1e", borderRadius: 14, padding: 20 }}>
            <p style={{ color: "#555", fontSize: 11, margin: "0 0 14px", textTransform: "uppercase", letterSpacing: 1.5 }}>Unassigned ({unassigned.length})</p>
            {unassigned.map(p => {
              const meta = LEVEL_META[p.level];
              return (
                <div key={p.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #141414" }}>
                  <span style={{ color: "#ccc", fontSize: 13 }}>{p.first_name} {p.last_name}</span>
                  <span style={{ background: meta.bg, color: meta.color, fontSize: 11, padding: "2px 7px", borderRadius: 5 }}>{meta.label}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
