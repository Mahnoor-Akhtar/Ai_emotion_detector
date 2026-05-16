import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

export const Route = createFileRoute("/compare")({
  head: () => ({ meta: [{ title: "EmoSense AI — Model Comparison" }] }),
  component: ComparePage,
});

const PANEL_BG = "#0d1520";
const BORDER = "#1e2d40";

/* ── colour palette matching screenshots ── */
const F1_COLORS   = ["#3b82f6", "#f97316", "#22c55e"]; // blue / orange / green
const PREC_COLORS = ["#22c55e", "#3b82f6", "#f97316"]; // green / blue / orange
const REC_COLORS  = ["#ef4444", "#a855f7", "#14b8a6"]; // red / purple / teal

function Panel({ title, subtitle, icon, children }: {
  title: string; subtitle?: string; icon?: string; children: React.ReactNode;
}) {
  return (
    <div style={{ background: PANEL_BG, border: `1px solid ${BORDER}`, borderRadius: 10, padding: 20 }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {icon && (
            <div style={{ width: 32, height: 32, borderRadius: 6, background: "#1e2d40", display: "grid", placeItems: "center", fontSize: 15 }}>
              {icon}
            </div>
          )}
          <div>
            <div style={{ fontWeight: 700, fontSize: 16, color: "#e2e8f0" }}>{title}</div>
            {subtitle && <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>{subtitle}</div>}
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}

function MetricTable({ data, modelKey, classes }: { data: any; modelKey: string; classes: string[] }) {
  const perClass = data?.[modelKey]?.per_class ?? {};
  return (
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
      <thead>
        <tr style={{ borderBottom: `1px solid ${BORDER}`, color: "#64748b" }}>
          {["Class","Precision","Recall","F1","Support"].map(h => (
            <th key={h} style={{ padding: "6px 8px", textAlign: "left", fontWeight: 600 }}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {classes.map(cls => {
          const row = perClass[cls] ?? {};
          return (
            <tr key={cls} style={{ borderBottom: `1px solid ${BORDER}22` }}>
              <td style={{ padding: "5px 8px", color: "#94a3b8", textTransform: "capitalize" }}>{cls}</td>
              <td style={{ padding: "5px 8px", color: "#e2e8f0" }}>{(row.precision ?? 0).toFixed(2)}</td>
              <td style={{ padding: "5px 8px", color: "#e2e8f0" }}>{(row.recall ?? 0).toFixed(2)}</td>
              <td style={{ padding: "5px 8px", color: "#e2e8f0" }}>{(row.f1 ?? 0).toFixed(2)}</td>
              <td style={{ padding: "5px 8px", color: "#e2e8f0" }}>{row.support ?? 0}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function ConfusionMatrix({ data, modelKey, classLabels }: { data: any; modelKey: string; classLabels: string[] }) {
  const cm: number[][] = data?.[modelKey]?.confusion_matrix ?? [];
  return (
    <div>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 9.5, tableLayout: "fixed" }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${BORDER}`, color: "#64748b" }}>
            <th style={{ padding: "3px 2px", textAlign: "left", fontWeight: 600, width: "16%" }}>T \ P</th>
            {classLabels.map(l => <th key={l} style={{ padding: "3px 2px", textAlign: "center", fontWeight: 600 }}>{l.slice(0,3)}</th>)}
          </tr>
        </thead>
        <tbody>
          {cm.map((row, i) => (
            <tr key={i} style={{ borderBottom: `1px solid ${BORDER}22` }}>
              <td style={{ padding: "3px 2px", color: "#94a3b8", fontWeight: 600 }}>{classLabels[i].slice(0,3)}</td>
              {row.map((val, j) => {
                const maxVal = Math.max(...cm[i]);
                const isMax = val === maxVal && val > 0;
                return (
                  <td key={j} style={{
                    padding: "3px 2px",
                    textAlign: "center",
                    color: isMax ? "#38bdf8" : "#e2e8f0",
                    fontWeight: isMax ? 700 : 400,
                  }}>{val}</td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DetailModal({ detail, data, classes, classLabels, onClose }: {
  detail: { kind: "summary" | "classes" | "matrix"; key: string; label: string };
  data: any; classes: string[]; classLabels: string[]; onClose: () => void;
}) {
  const { kind, key, label } = detail;
  const modelData = data?.[key] ?? {};
  const summaryRows = ["macro_avg", "weighted_avg"] as const;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 50, display: "grid", placeItems: "center", background: "rgba(0,0,0,0.7)" }}>
      <div style={{ width: "90%", maxWidth: 900, background: "#0d1520", border: `1px solid ${BORDER}`, borderRadius: 12, padding: 24, maxHeight: "90vh", overflow: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16, alignItems: "center" }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, color: "#e2e8f0" }}>{label} — {kind === "summary" ? "Summary" : kind === "classes" ? "Per-Class Report" : "Confusion Matrix"}</h3>
          <button onClick={onClose} style={{ color: "#64748b", fontSize: 13, cursor: "pointer", background: "none", border: "none" }}>Back</button>
        </div>

        {kind === "summary" && (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${BORDER}`, color: "#64748b" }}>
                {["Metric","Precision","Recall","F1"].map(h => <th key={h} style={{ padding: "8px 10px", textAlign: "left" }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {summaryRows.map(rk => {
                const row = modelData?.[rk] ?? {};
                return (
                  <tr key={rk} style={{ borderBottom: `1px solid ${BORDER}44` }}>
                    <td style={{ padding: "8px 10px", color: "#94a3b8", textTransform: "capitalize" }}>{rk.replace("_", " ")}</td>
                    <td style={{ padding: "8px 10px", color: "#e2e8f0" }}>{(row.precision ?? 0).toFixed(4)}</td>
                    <td style={{ padding: "8px 10px", color: "#e2e8f0" }}>{(row.recall ?? 0).toFixed(4)}</td>
                    <td style={{ padding: "8px 10px", color: "#e2e8f0" }}>{(row.f1 ?? 0).toFixed(4)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {kind === "classes" && (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${BORDER}`, color: "#64748b" }}>
                {["Class","Precision","Recall","F1","Support"].map(h => <th key={h} style={{ padding: "8px 10px", textAlign: "left" }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {classes.map(cls => {
                const row = modelData?.per_class?.[cls] ?? {};
                return (
                  <tr key={cls} style={{ borderBottom: `1px solid ${BORDER}44` }}>
                    <td style={{ padding: "8px 10px", color: "#94a3b8", textTransform: "capitalize" }}>{cls}</td>
                    <td style={{ padding: "8px 10px", color: "#e2e8f0" }}>{(row.precision ?? 0).toFixed(4)}</td>
                    <td style={{ padding: "8px 10px", color: "#e2e8f0" }}>{(row.recall ?? 0).toFixed(4)}</td>
                    <td style={{ padding: "8px 10px", color: "#e2e8f0" }}>{(row.f1 ?? 0).toFixed(4)}</td>
                    <td style={{ padding: "8px 10px", color: "#e2e8f0" }}>{row.support ?? 0}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {kind === "matrix" && (
          <div style={{ overflowX: "auto" }}>
            <table style={{ borderCollapse: "collapse", fontSize: 12 }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${BORDER}`, color: "#64748b" }}>
                  <th style={{ padding: "8px 10px", textAlign: "left" }}>Actual \ Pred</th>
                  {classLabels.map(l => <th key={l} style={{ padding: "8px 10px", textAlign: "left" }}>{l}</th>)}
                </tr>
              </thead>
              <tbody>
                {(modelData?.confusion_matrix ?? []).map((row: number[], i: number) => (
                  <tr key={i} style={{ borderBottom: `1px solid ${BORDER}44` }}>
                    <td style={{ padding: "8px 10px", color: "#94a3b8" }}>{classLabels[i]}</td>
                    {row.map((val, j) => (
                      <td key={j} style={{ padding: "8px 10px", color: "#e2e8f0" }}>{val}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function ComparePage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState<{ kind: "summary" | "classes" | "matrix"; key: string; label: string } | null>(null);

  useEffect(() => {
    let mounted = true;
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await axios.get('http://localhost:5000/api/models/metrics');
        if (!mounted) return;
        setData(res.data);
      } catch (e) {
        console.error('Failed to fetch metrics', e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    return () => { mounted = false; };
  }, []);

  const modelDefs = [
    { key: 'cnn', label: 'CNN' },
    { key: 'logistic', label: 'Logistic' },
    { key: 'logistic_balanced', label: 'Balanced Logistic' },
  ] as const;

  const availableModels = modelDefs.filter(({ key }) => data?.[key]);
  const classes = data
    ? Object.keys(data.cnn?.per_class ?? data.logistic?.per_class ?? data.logistic_balanced?.per_class ?? {})
    : [];
  const classLabels = classes.map(v => v.charAt(0).toUpperCase() + v.slice(1));

  const perClassData = classes.map((cls) => {
    const row: Record<string, any> = { name: cls };
    availableModels.forEach(({ key, label }) => {
      row[`${key}_f1`]        = data?.[key]?.per_class?.[cls]?.f1        ?? 0;
      row[`${key}_precision`] = data?.[key]?.per_class?.[cls]?.precision ?? 0;
      row[`${key}_recall`]    = data?.[key]?.per_class?.[cls]?.recall    ?? 0;
      row[`${key}_label`]     = label;
    });
    return row;
  });

  const overallData = availableModels.map(({ key, label }) => ({
    name: label,
    value: +((data?.[key]?.accuracy ?? 0) * 100).toFixed(2),
  }));

  const summaryRows = ["macro_avg", "weighted_avg"] as const;
  const axisStyle = { fill: "#64748b", fontSize: 11 };

  if (detail) {
    return (
      <DetailModal
        detail={detail}
        data={data}
        classes={classes}
        classLabels={classLabels}
        onClose={() => setDetail(null)}
      />
    );
  }

  return (
    <div style={{ height: "100vh", width: "100%", overflowY: "auto", overflowX: "hidden", boxSizing: "border-box", background: "#080f1a", color: "#e2e8f0", padding: "32px 40px", fontFamily: "'Inter', sans-serif" }}>
      <div style={{ maxWidth: 1280, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 700, color: "#f1f5f9" }}>Model Comparison Report</h1>
            <p style={{ fontSize: 11, color: "#38bdf8", marginTop: 4 }}>
              {data?.cached
                ? `Loaded from MongoDB cache · ${data.cached_at ?? ''}`
                : data ? 'Freshly computed and stored in MongoDB' : ''}
            </p>
          </div>
          <button
            onClick={() => window.close()}
            style={{ color: "#94a3b8", fontSize: 13, cursor: "pointer", background: "none", border: "none" }}
          >
            Close
          </button>
        </div>

        {loading && <div style={{ color: "#64748b", fontSize: 13 }}>Loading metrics…</div>}

        {!loading && data && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

            {/* ── Overall Accuracy Cards ── */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
              {availableModels.map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setDetail({ kind: "summary", key, label })}
                  style={{
                    background: PANEL_BG, border: `1px solid ${BORDER}`, borderRadius: 10,
                    padding: 20, textAlign: "left", cursor: "pointer", transition: "border-color .2s",
                  }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = "#334155")}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = BORDER)}
                >
                  <div style={{ fontSize: 10, letterSpacing: "0.2em", color: "#64748b", marginBottom: 8 }}>OVERALL ACCURACY</div>
                  <div style={{ fontSize: 36, fontWeight: 800, color: "#f1f5f9", lineHeight: 1 }}>
                    {((data?.[key]?.accuracy ?? 0) * 100).toFixed(2)}%
                  </div>
                  <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 8 }}>{label}</div>
                  <div style={{ fontSize: 9, letterSpacing: "0.18em", color: "#334155", marginTop: 10 }}>CLICK TO VIEW DETAILS</div>
                </button>
              ))}
            </div>

            {/* ── Summary Tables ── */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
              {availableModels.map(({ key, label }) => (
                <button
                  key={`${key}-sum`}
                  onClick={() => setDetail({ kind: "summary", key, label })}
                  style={{
                    background: PANEL_BG, border: `1px solid ${BORDER}`, borderRadius: 10,
                    padding: 20, textAlign: "left", cursor: "pointer",
                  }}
                >
                  <div style={{ fontSize: 10, letterSpacing: "0.2em", color: "#64748b", marginBottom: 12 }}>{label.toUpperCase()} SUMMARY</div>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
                    <thead>
                      <tr style={{ borderBottom: `1px solid ${BORDER}` }}>
                        {["Metric","Precision","Recall","F1"].map(h => (
                          <th key={h} style={{ padding: "4px 6px", textAlign: "left", color: "#64748b", fontWeight: 600 }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {summaryRows.map(rk => {
                        const row = data?.[key]?.[rk] ?? {};
                        return (
                          <tr key={rk} style={{ borderBottom: `1px solid ${BORDER}33` }}>
                            <td style={{ padding: "5px 6px", color: "#94a3b8", textTransform: "capitalize" }}>{rk.replace("_"," ")}</td>
                            <td style={{ padding: "5px 6px", color: "#e2e8f0", fontWeight: 600 }}>{(row.precision ?? 0).toFixed(2)}</td>
                            <td style={{ padding: "5px 6px", color: "#e2e8f0", fontWeight: 600 }}>{(row.recall ?? 0).toFixed(2)}</td>
                            <td style={{ padding: "5px 6px", color: "#e2e8f0", fontWeight: 600 }}>{(row.f1 ?? 0).toFixed(2)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </button>
              ))}
            </div>

            {/* ── F1 Score Comparison Chart ── */}
            <Panel title="F1 Score Comparison" subtitle="Higher values indicate better performance (range: 0 to 1)" icon="📊">
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 16, marginBottom: 8 }}>
                {availableModels.map(({ label }, i) => (
                  <div key={label} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#94a3b8" }}>
                    <div style={{ width: 12, height: 12, borderRadius: 2, background: F1_COLORS[i] }} />
                    {label} F1
                  </div>
                ))}
              </div>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={perClassData} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e2d40" vertical={false} />
                  <XAxis dataKey="name" tick={axisStyle} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 1]} tick={axisStyle} axisLine={false} tickLine={false} label={{ value: "F1 Score", angle: -90, position: "insideLeft", fill: "#64748b", fontSize: 10 }} />
                  <Tooltip contentStyle={{ background: "#0d1520", border: `1px solid ${BORDER}`, borderRadius: 6, fontSize: 11 }} />
                  {availableModels.map(({ key, label }, i) => (
                    <Bar key={`${key}-f1`} dataKey={`${key}_f1`} name={`${label} F1`} fill={F1_COLORS[i]} radius={[2,2,0,0]} maxBarSize={28} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </Panel>

            {/* ── Precision Comparison Chart ── */}
            <Panel title="Precision Comparison" subtitle="Higher values indicate better performance (range: 0 to 1)" icon="🎯">
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 16, marginBottom: 8 }}>
                {availableModels.map(({ label }, i) => (
                  <div key={label} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#94a3b8" }}>
                    <div style={{ width: 12, height: 12, borderRadius: 2, background: PREC_COLORS[i] }} />
                    {label} Precision
                  </div>
                ))}
              </div>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={perClassData} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e2d40" vertical={false} />
                  <XAxis dataKey="name" tick={axisStyle} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 1]} tick={axisStyle} axisLine={false} tickLine={false} label={{ value: "Precision", angle: -90, position: "insideLeft", fill: "#64748b", fontSize: 10 }} />
                  <Tooltip contentStyle={{ background: "#0d1520", border: `1px solid ${BORDER}`, borderRadius: 6, fontSize: 11 }} />
                  {availableModels.map(({ key, label }, i) => (
                    <Bar key={`${key}-prec`} dataKey={`${key}_precision`} name={`${label} Precision`} fill={PREC_COLORS[i]} radius={[2,2,0,0]} maxBarSize={28} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
              <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 8, fontSize: 11, color: "#475569" }}>
                <span>ℹ</span>
                <span>All scores are averaged across the test set. Best viewed in dark mode for optimal readability.</span>
              </div>
            </Panel>

            {/* ── Recall Comparison Chart ── */}
            <Panel title="Class-wise Recall Comparison" subtitle="Higher values indicate better performance (range: 0 to 1)" icon="📈">
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 16, marginBottom: 8 }}>
                {availableModels.map(({ label }, i) => (
                  <div key={label} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#94a3b8" }}>
                    <div style={{ width: 12, height: 12, borderRadius: 2, background: REC_COLORS[i] }} />
                    {label} Recall
                  </div>
                ))}
              </div>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={perClassData} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e2d40" vertical={false} />
                  <XAxis dataKey="name" tick={axisStyle} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 1]} tick={axisStyle} axisLine={false} tickLine={false} label={{ value: "Recall", angle: -90, position: "insideLeft", fill: "#64748b", fontSize: 10 }} />
                  <Tooltip contentStyle={{ background: "#0d1520", border: `1px solid ${BORDER}`, borderRadius: 6, fontSize: 11 }} />
                  {availableModels.map(({ key, label }, i) => (
                    <Bar key={`${key}-rec`} dataKey={`${key}_recall`} name={`${label} Recall`} fill={REC_COLORS[i]} radius={[2,2,0,0]} maxBarSize={28} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </Panel>

            {/* ── Per-class Report Tables ── */}
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#94a3b8", marginBottom: 12 }}>Per-class report</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
                {availableModels.map(({ key, label }, i) => {
                  const icons = ["📊","📊","📊"];
                  const colors = ["#ef4444","#3b82f6","#22c55e"];
                  return (
                    <div key={key} style={{ background: PANEL_BG, border: `1px solid ${BORDER}`, borderRadius: 10, padding: 16, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                        <div style={{ width: 26, height: 26, borderRadius: 5, background: colors[i] + "33", display: "grid", placeItems: "center", fontSize: 13 }}>📊</div>
                        <span style={{ fontWeight: 700, fontSize: 13, color: "#e2e8f0" }}>{label}</span>
                      </div>
                      <MetricTable data={data} modelKey={key} classes={classes} />
                      <button
                        onClick={() => setDetail({ kind: "classes", key, label })}
                        style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 6, fontSize: 10, color: "#475569", cursor: "pointer", background: "none", border: "none", padding: 0 }}
                      >
                        Click to open large table <span style={{ fontSize: 12 }}>↗</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ── Confusion Matrices ── */}
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#94a3b8", marginBottom: 12 }}>Confusion matrices</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
                {availableModels.map(({ key, label }, i) => {
                  const colors = ["#ef4444","#3b82f6","#22c55e"];
                  return (
                    <div key={`${key}-cm`} style={{ background: PANEL_BG, border: `1px solid ${BORDER}`, borderRadius: 10, padding: 16, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                        <div style={{ width: 26, height: 26, borderRadius: 5, background: colors[i] + "33", display: "grid", placeItems: "center", fontSize: 13 }}>📊</div>
                        <span style={{ fontWeight: 700, fontSize: 13, color: "#e2e8f0" }}>{label}</span>
                      </div>
                      <ConfusionMatrix data={data} modelKey={key} classLabels={classLabels} />
                      <button
                        onClick={() => setDetail({ kind: "matrix", key, label })}
                        style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 6, fontSize: 10, color: "#475569", cursor: "pointer", background: "none", border: "none", padding: 0 }}
                      >
                        Click to open large table <span style={{ fontSize: 12 }}>↗</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
