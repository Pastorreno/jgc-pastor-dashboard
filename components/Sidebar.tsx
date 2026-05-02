"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/",           icon: "⊞",  label: "Overview"   },
  { href: "/members",    icon: "👥",  label: "Members"    },
  { href: "/alerts",     icon: "🚨",  label: "Alerts"     },
  { href: "/passages",   icon: "✝️",  label: "Passages"   },
  { href: "/tables",     icon: "🤝",  label: "Tables"     },
  { href: "/mainstage",  icon: "🎹",  label: "Mainstage"  },
];

export default function Sidebar() {
  const path = usePathname();
  return (
    <div style={{ width: 220, background: "#0a0a0a", borderRight: "1px solid #1e1e1e", display: "flex", flexDirection: "column", flexShrink: 0, position: "sticky", top: 0, height: "100vh" }}>
      {/* Logo */}
      <div style={{ padding: "24px 20px 20px", borderBottom: "1px solid #1e1e1e" }}>
        <p style={{ color: "#fff", fontSize: 14, fontWeight: 800, margin: "0 0 2px", letterSpacing: 1 }}>JESUS GENERATION</p>
        <p style={{ color: "#cc0000", fontSize: 10, margin: 0, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.5 }}>242Go Pastor Dashboard</p>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "16px 12px" }}>
        {NAV.map(({ href, icon, label }) => {
          const active = path === href;
          return (
            <Link key={href} href={href} style={{ textDecoration: "none" }}>
              <div style={{
                display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",
                borderRadius: 10, marginBottom: 4,
                background: active ? "#1a0000" : "transparent",
                borderLeft: active ? "3px solid #cc0000" : "3px solid transparent",
                transition: "all 0.15s",
              }}>
                <span style={{ fontSize: 16 }}>{icon}</span>
                <span style={{ color: active ? "#fff" : "#666", fontSize: 13, fontWeight: active ? 700 : 400 }}>{label}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: "16px 20px", borderTop: "1px solid #1e1e1e" }}>
        <p style={{ color: "#333", fontSize: 10, margin: 0, textTransform: "uppercase", letterSpacing: 1 }}>Acts 2:42–47</p>
      </div>
    </div>
  );
}
