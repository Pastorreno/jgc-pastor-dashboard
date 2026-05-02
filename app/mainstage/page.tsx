"use client";
import { useState, useEffect } from "react";

type InstrumentType = "Keys" | "Organ" | "Synth" | "Bass" | "Guitar" | "Drums" | "Strings" | "Brass" | "Vocals" | "Other";

interface Patch {
  id: string;
  name: string;
  instrument: InstrumentType;
  notes: string;
}

interface SoundPackage {
  id: string;
  name: string;
  description: string;
  patches: Patch[];
  createdAt: string;
}

const INSTRUMENTS: InstrumentType[] = ["Keys", "Organ", "Synth", "Bass", "Guitar", "Drums", "Strings", "Brass", "Vocals", "Other"];

const INSTRUMENT_COLOR: Record<InstrumentType, string> = {
  Keys:    "#cc0000",
  Organ:   "#ff6600",
  Synth:   "#ff33cc",
  Bass:    "#00aaff",
  Guitar:  "#00cc66",
  Drums:   "#ffaa00",
  Strings: "#aa66ff",
  Brass:   "#ffcc00",
  Vocals:  "#ff6688",
  Other:   "#555",
};

const STORAGE_KEY = "mainstage_packages";

function newId() {
  return Math.random().toString(36).slice(2, 10);
}

function loadPackages(): SoundPackage[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function savePackages(pkgs: SoundPackage[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(pkgs));
}

export default function MainstagePage() {
  const [packages, setPackages] = useState<SoundPackage[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // New package form
  const [showPkgForm, setShowPkgForm] = useState(false);
  const [pkgName, setPkgName] = useState("");
  const [pkgDesc, setPkgDesc] = useState("");

  // New patch form
  const [patchFormFor, setPatchFormFor] = useState<string | null>(null);
  const [patchName, setPatchName] = useState("");
  const [patchInstrument, setPatchInstrument] = useState<InstrumentType>("Keys");
  const [patchNotes, setPatchNotes] = useState("");

  useEffect(() => {
    setPackages(loadPackages());
  }, []);

  function addPackage() {
    if (!pkgName.trim()) return;
    const updated = [...packages, {
      id: newId(),
      name: pkgName.trim(),
      description: pkgDesc.trim(),
      patches: [],
      createdAt: new Date().toISOString(),
    }];
    setPackages(updated);
    savePackages(updated);
    setPkgName("");
    setPkgDesc("");
    setShowPkgForm(false);
  }

  function deletePackage(id: string) {
    const updated = packages.filter(p => p.id !== id);
    setPackages(updated);
    savePackages(updated);
    if (expandedId === id) setExpandedId(null);
  }

  function addPatch(pkgId: string) {
    if (!patchName.trim()) return;
    const updated = packages.map(p =>
      p.id !== pkgId ? p : {
        ...p,
        patches: [...p.patches, {
          id: newId(),
          name: patchName.trim(),
          instrument: patchInstrument,
          notes: patchNotes.trim(),
        }],
      }
    );
    setPackages(updated);
    savePackages(updated);
    setPatchName("");
    setPatchInstrument("Keys");
    setPatchNotes("");
    setPatchFormFor(null);
  }

  function deletePatch(pkgId: string, patchId: string) {
    const updated = packages.map(p =>
      p.id !== pkgId ? p : { ...p, patches: p.patches.filter(pt => pt.id !== patchId) }
    );
    setPackages(updated);
    savePackages(updated);
  }

  const inputStyle = {
    background: "#0d0d0d", border: "1px solid #2a2a2a", borderRadius: 8,
    color: "#fff", fontSize: 13, padding: "9px 12px", width: "100%", outline: "none",
  };

  const btnPrimary = {
    background: "#cc0000", color: "#fff", border: "none", borderRadius: 8,
    padding: "9px 18px", fontSize: 13, fontWeight: 700, cursor: "pointer",
  };

  const btnGhost = {
    background: "transparent", color: "#555", border: "1px solid #222", borderRadius: 8,
    padding: "9px 14px", fontSize: 13, cursor: "pointer",
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <h1 style={{ color: "#fff", fontSize: 24, fontWeight: 800, margin: "0 0 4px" }}>Mainstage</h1>
          <p style={{ color: "#444", fontSize: 14, margin: 0 }}>
            {packages.length} concert package{packages.length !== 1 ? "s" : ""} · {packages.reduce((a, p) => a + p.patches.length, 0)} total patches
          </p>
        </div>
        <button style={btnPrimary} onClick={() => setShowPkgForm(v => !v)}>
          + New Package
        </button>
      </div>

      {/* New Package Form */}
      {showPkgForm && (
        <div style={{ background: "#111", border: "1px solid #2a2a2a", borderRadius: 14, padding: 20, marginBottom: 20 }}>
          <p style={{ color: "#888", fontSize: 11, textTransform: "uppercase", letterSpacing: 1.5, margin: "0 0 14px" }}>New Concert Package</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <input
              style={inputStyle}
              placeholder="Package name (e.g. Sunday Morning Vol. 3)"
              value={pkgName}
              onChange={e => setPkgName(e.target.value)}
              onKeyDown={e => e.key === "Enter" && addPackage()}
            />
            <input
              style={inputStyle}
              placeholder="Description (optional)"
              value={pkgDesc}
              onChange={e => setPkgDesc(e.target.value)}
            />
            <div style={{ display: "flex", gap: 8 }}>
              <button style={btnPrimary} onClick={addPackage}>Create Package</button>
              <button style={btnGhost} onClick={() => { setShowPkgForm(false); setPkgName(""); setPkgDesc(""); }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Package List */}
      {packages.length === 0 && !showPkgForm && (
        <div style={{ background: "#111", border: "1px solid #1e1e1e", borderRadius: 14, padding: "48px 20px", textAlign: "center" }}>
          <p style={{ color: "#333", fontSize: 32, margin: "0 0 12px" }}>🎹</p>
          <p style={{ color: "#444", fontSize: 14, margin: "0 0 4px" }}>No concert packages yet</p>
          <p style={{ color: "#333", fontSize: 12, margin: 0 }}>Click "New Package" to add your first MainStage concert</p>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {packages.map(pkg => {
          const isOpen = expandedId === pkg.id;
          return (
            <div key={pkg.id} style={{ background: "#111", border: "1px solid #1e1e1e", borderRadius: 14, overflow: "hidden" }}>
              {/* Package Header */}
              <div
                style={{ padding: "18px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer" }}
                onClick={() => setExpandedId(isOpen ? null : pkg.id)}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <span style={{ fontSize: 22 }}>🎼</span>
                  <div>
                    <p style={{ color: "#fff", fontSize: 15, fontWeight: 700, margin: "0 0 2px" }}>{pkg.name}</p>
                    <p style={{ color: "#444", fontSize: 12, margin: 0 }}>
                      {pkg.patches.length} patch{pkg.patches.length !== 1 ? "es" : ""}
                      {pkg.description ? ` · ${pkg.description}` : ""}
                      {" · "}
                      {new Date(pkg.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </p>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ color: "#333", fontSize: 12 }}>{isOpen ? "▲" : "▼"}</span>
                  <button
                    style={{ ...btnGhost, padding: "6px 10px", color: "#cc0000", borderColor: "#2a0000" }}
                    onClick={e => { e.stopPropagation(); deletePackage(pkg.id); }}
                  >
                    Delete
                  </button>
                </div>
              </div>

              {/* Expanded Patches */}
              {isOpen && (
                <div style={{ borderTop: "1px solid #1a1a1a", padding: "16px 20px" }}>
                  {/* Patch grid */}
                  {pkg.patches.length > 0 && (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 10, marginBottom: 16 }}>
                      {pkg.patches.map(patch => {
                        const color = INSTRUMENT_COLOR[patch.instrument];
                        return (
                          <div key={patch.id} style={{ background: "#0d0d0d", border: `1px solid ${color}22`, borderRadius: 10, padding: "12px 14px", position: "relative" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                              <span style={{ background: color + "22", color, fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 20, textTransform: "uppercase", letterSpacing: 0.8 }}>
                                {patch.instrument}
                              </span>
                              <button
                                style={{ background: "none", border: "none", color: "#333", cursor: "pointer", fontSize: 14, padding: 0, lineHeight: 1 }}
                                onClick={() => deletePatch(pkg.id, patch.id)}
                                title="Remove patch"
                              >
                                ×
                              </button>
                            </div>
                            <p style={{ color: "#fff", fontSize: 13, fontWeight: 600, margin: "0 0 4px" }}>{patch.name}</p>
                            {patch.notes && <p style={{ color: "#444", fontSize: 11, margin: 0, lineHeight: 1.4 }}>{patch.notes}</p>}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {pkg.patches.length === 0 && patchFormFor !== pkg.id && (
                    <p style={{ color: "#333", fontSize: 13, margin: "0 0 14px" }}>No patches yet — add one below.</p>
                  )}

                  {/* Add Patch Form */}
                  {patchFormFor === pkg.id ? (
                    <div style={{ background: "#0d0d0d", border: "1px solid #2a2a2a", borderRadius: 10, padding: 14 }}>
                      <p style={{ color: "#555", fontSize: 10, textTransform: "uppercase", letterSpacing: 1.5, margin: "0 0 12px" }}>New Patch</p>
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        <input
                          style={inputStyle}
                          placeholder="Patch name (e.g. Grand Piano Bright)"
                          value={patchName}
                          onChange={e => setPatchName(e.target.value)}
                        />
                        <select
                          style={{ ...inputStyle, appearance: "none" as const }}
                          value={patchInstrument}
                          onChange={e => setPatchInstrument(e.target.value as InstrumentType)}
                        >
                          {INSTRUMENTS.map(i => <option key={i} value={i}>{i}</option>)}
                        </select>
                        <input
                          style={inputStyle}
                          placeholder="Notes (optional — e.g. use for verse, transpose -2)"
                          value={patchNotes}
                          onChange={e => setPatchNotes(e.target.value)}
                        />
                        <div style={{ display: "flex", gap: 8 }}>
                          <button style={btnPrimary} onClick={() => addPatch(pkg.id)}>Add Patch</button>
                          <button style={btnGhost} onClick={() => { setPatchFormFor(null); setPatchName(""); setPatchNotes(""); }}>Cancel</button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button
                      style={{ ...btnGhost, fontSize: 12, padding: "7px 14px" }}
                      onClick={() => { setPatchFormFor(pkg.id); setPatchName(""); setPatchNotes(""); }}
                    >
                      + Add Patch
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
