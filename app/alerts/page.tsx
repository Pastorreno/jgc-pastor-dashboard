import { getAlerts, ALERT_META, LEVEL_META } from "@/lib/supabase";

export default async function AlertsPage() {
  const allAlerts = await getAlerts();
  const alerts = allAlerts.filter(a => !a.resolved);
  const resolved = allAlerts.filter(a => a.resolved);

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ color: "#fff", fontSize: 24, fontWeight: 800, margin: "0 0 4px" }}>Regression Alerts</h1>
        <p style={{ color: "#444", fontSize: 14, margin: 0 }}>People who need your attention — no one gets left behind</p>
      </div>

      {alerts.length === 0 && (
        <div style={{ background: "#111", border: "1px solid #1e1e1e", borderRadius: 16, padding: 48, textAlign: "center" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
          <h3 style={{ color: "#fff", fontSize: 18, fontWeight: 700, margin: "0 0 8px" }}>No active alerts</h3>
          <p style={{ color: "#444", fontSize: 14, margin: 0 }}>The church is healthy — keep watching</p>
        </div>
      )}

      {alerts.map(alert => {
        const meta = ALERT_META[alert.severity];
        const p = alert.profiles_242go;
        const levelMeta = p ? LEVEL_META[p.level] : null;
        const actionMap = {
          red: "Personal visit required — not a message, a person.",
          orange: "Pastor notification sent. Assign or re-engage a mentor within 48 hours.",
          yellow: "Table lead notified. Bot increasing check-in warmth.",
        };

        return (
          <div key={alert.id} style={{ background: "#111", border: "1px solid " + meta.color + "55", borderRadius: 16, padding: 24, marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                  <h2 style={{ color: "#fff", fontSize: 18, fontWeight: 800, margin: 0 }}>{p?.first_name} {p?.last_name}</h2>
                  {levelMeta && (
                    <span style={{ background: levelMeta.bg, color: levelMeta.color, fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 6 }}>{levelMeta.label}</span>
                  )}
                </div>
                <p style={{ color: "#555", fontSize: 12, margin: 0 }}>@{p?.username} · Flagged {new Date(alert.created_at).toLocaleDateString()}</p>
              </div>
              <div style={{ background: meta.bg, border: "1px solid " + meta.color, borderRadius: 10, padding: "8px 16px", textAlign: "center" }}>
                <p style={{ color: meta.color, fontSize: 13, fontWeight: 800, margin: 0, textTransform: "uppercase", letterSpacing: 1.5 }}>{alert.severity} alert</p>
                <p style={{ color: "#555", fontSize: 11, margin: "3px 0 0" }}>{meta.description}</p>
              </div>
            </div>

            <div style={{ background: "#0a0a0a", borderRadius: 10, padding: 14, marginBottom: 14 }}>
              <p style={{ color: "#555", fontSize: 10, margin: "0 0 8px", textTransform: "uppercase", letterSpacing: 1.5 }}>Indicators</p>
              {alert.indicators.split(". ").filter(Boolean).map((line, i) => (
                <div key={i} style={{ display: "flex", gap: 10, marginBottom: 6 }}>
                  <span style={{ color: meta.color, fontSize: 12, flexShrink: 0, marginTop: 1 }}>→</span>
                  <p style={{ color: "#888", fontSize: 13, margin: 0, lineHeight: 1.5 }}>{line}</p>
                </div>
              ))}
            </div>

            <div style={{ background: meta.bg, border: "1px solid " + meta.color + "44", borderRadius: 10, padding: 14, marginBottom: 16 }}>
              <p style={{ color: "#555", fontSize: 10, margin: "0 0 6px", textTransform: "uppercase", letterSpacing: 1.5 }}>Recommended Action</p>
              <p style={{ color: meta.color, fontSize: 13, fontWeight: 600, margin: 0 }}>{actionMap[alert.severity]}</p>
            </div>

            <div style={{ display: "flex", gap: 10 }}>
              <button style={{ background: "#1e1e1e", color: "#555", border: "1px solid #2a2a2a", borderRadius: 10, padding: "10px 20px", fontSize: 13, cursor: "not-allowed" }} disabled>
                Mark Addressed — coming soon
              </button>
              <button style={{ background: "#1e1e1e", color: "#555", border: "1px solid #2a2a2a", borderRadius: 10, padding: "10px 20px", fontSize: 13, cursor: "not-allowed" }} disabled>
                Assign Mentor — coming soon
              </button>
            </div>
          </div>
        );
      })}

      {resolved.length > 0 && (
        <div style={{ marginTop: 32 }}>
          <p style={{ color: "#333", fontSize: 12, margin: "0 0 12px", textTransform: "uppercase", letterSpacing: 1.5 }}>Resolved ({resolved.length})</p>
          {resolved.map(alert => (
            <div key={alert.id} style={{ background: "#0d0d0d", border: "1px solid #1e1e1e", borderRadius: 10, padding: 14, marginBottom: 8, opacity: 0.6, display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "#666", fontSize: 13 }}>{alert.profiles_242go?.first_name} {alert.profiles_242go?.last_name}</span>
              <span style={{ color: "#333", fontSize: 12 }}>Resolved {alert.resolved_at ? new Date(alert.resolved_at).toLocaleDateString() : "—"}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
