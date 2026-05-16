import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import axios from "axios";

export const Route = createFileRoute("/report")({
  head: () => ({ meta: [{ title: "EmoSense AI — Predictions Report" }] }),
  component: ReportPage,
});

const EMOTION_META: Record<string, { color: string; emoji: string }> = {
  Happy: { color: "#38bdf8", emoji: "😄" },
  Sad: { color: "#60a5fa", emoji: "😢" },
  Angry: { color: "#fb7185", emoji: "😠" },
  Surprise: { color: "#f59e0b", emoji: "😮" },
  Neutral: { color: "#94a3b8", emoji: "😐" },
  Fear: { color: "#a78bfa", emoji: "😨" },
  Disgust: { color: "#34d399", emoji: "🤢" },
};

function ReportPage() {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<any>(null);
  const [query, setQuery] = useState("");
  const [emotionFilter, setEmotionFilter] = useState("All");

  useEffect(() => {
    let mounted = true;
    const fetchReport = async () => {
      try {
        setLoading(true);
        const res = await axios.get("http://localhost:5000/api/reports/generate");
        if (!mounted) return;
        setReport(res.data);
      } catch (e) {
        console.error("Failed to fetch report", e);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
    return () => {
      mounted = false;
    };
  }, []);

  const downloadCSV = () => {
    if (!report || !Array.isArray(report.predictions)) return;
    const rows = report.predictions.map((r: any) => ({
      timestamp: r.timestamp ?? "",
      predicted_emotion: r.predicted_emotion ?? "",
      probabilities: Array.isArray(r.probabilities) ? r.probabilities.map((p: number) => p.toFixed(6)).join('|') : "",
      image_hash: r.image_hash ?? "",
      _id: r._id ?? "",
    }));
    const header = Object.keys(rows[0] ?? {}).join(',');
    const csv = [header, ...rows.map((row: Record<string, string>) => Object.values(row).map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `predictions_report_${new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const stats = useMemo(() => {
    const preds = report?.predictions ?? [];
    const count = preds.length;
    const totals: Record<string, number> = {};
    let sumTop = 0;
    let highCount = 0;
    preds.forEach((r: any) => {
      const label = r.predicted_emotion ?? 'Unknown';
      totals[label] = (totals[label] || 0) + 1;
      const probs = Array.isArray(r.probabilities) ? r.probabilities : [];
      const top = probs.length ? Math.max(...probs) : 0;
      sumTop += top;
      if (top >= 0.7) highCount += 1;
    });
    const mostEntry = Object.entries(totals).sort((a,b)=>b[1]-a[1])[0];
    const most = mostEntry?.[0] ?? '—';
    const mostPct = mostEntry && report?.predictions?.length ? Math.round((mostEntry[1] / report.predictions.length) * 10000) / 100 : 0;
    const avg = count ? (sumTop / count) * 100 : 0;
    return { count, most, avg: avg.toFixed(2), highCount, mostPct };
  }, [report]);

  const filtered = useMemo(() => {
    const preds = report?.predictions ?? [];
    return preds.filter((r: any) => {
      if (emotionFilter !== 'All' && r.predicted_emotion !== emotionFilter) return false;
      if (query && !String(r.timestamp).includes(query)) return false;
      return true;
    });
  }, [report, emotionFilter, query]);

  return (
    <div className="h-screen w-full overflow-x-hidden box-border bg-gradient-to-b from-[#071024] to-[#0b1220] p-4 md:p-8 text-white overflow-y-auto">
      <div className="max-w-7xl mx-auto">
        <header className="mb-6">
          <div className="flex items-start justify-between gap-6 mb-6">
            <div>
              <h1 className="text-2xl font-display font-bold">Predictions Report</h1>
              <p className="text-sm text-white/60 mt-1">Detailed emotion analysis for captured frames.</p>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={downloadCSV} className="px-4 py-2 bg-sky-600 rounded-md text-sm font-semibold">Export CSV</button>
              <button onClick={() => window.print()} className="px-4 py-2 bg-white/5 rounded-md text-sm">Print</button>
              <button onClick={() => window.open('/compare', '_blank')} className="px-4 py-2 bg-purple-600 rounded-md text-sm font-semibold">Compare Models</button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-gradient-to-br from-blue-500/20 to-blue-500/10 rounded-lg p-4 border border-blue-500/30 flex items-start gap-4">
              <div className="bg-blue-500/30 rounded-lg p-3 flex items-center justify-center">
                <div className="text-2xl">📊</div>
              </div>
              <div className="flex-1">
                <div className="text-xs text-white/60">Total Predictions</div>
                <div className="text-3xl font-bold mt-1">{stats.count}</div>
                <div className="text-xs text-white/50 mt-1">Total captured frames</div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-green-500/20 to-green-500/10 rounded-lg p-4 border border-green-500/30 flex items-start gap-4">
              <div className="bg-green-500/30 rounded-lg p-3 flex items-center justify-center">
                <div className="text-2xl">✓</div>
              </div>
              <div className="flex-1">
                <div className="text-xs text-white/60">Most Detected Emotion</div>
                <div className="text-3xl font-bold mt-1">{stats.most}</div>
                <div className="text-xs text-white/50 mt-1">{stats.mostPct ? stats.mostPct + '% of total' : ''}</div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-purple-500/20 to-purple-500/10 rounded-lg p-4 border border-purple-500/30 flex items-start gap-4">
              <div className="bg-purple-500/30 rounded-lg p-3 flex items-center justify-center">
                <div className="text-2xl">📈</div>
              </div>
              <div className="flex-1">
                <div className="text-xs text-white/60">Average Confidence</div>
                <div className="text-3xl font-bold mt-1">{stats.avg}%</div>
                <div className="text-xs text-white/50 mt-1">Across all predictions</div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-orange-500/20 to-orange-500/10 rounded-lg p-4 border border-orange-500/30 flex items-start gap-4">
              <div className="bg-orange-500/30 rounded-lg p-3 flex items-center justify-center">
                <div className="text-2xl">⭐</div>
              </div>
              <div className="flex-1">
                <div className="text-xs text-white/60">High Confidence</div>
                <div className="text-3xl font-bold mt-1">{stats.highCount}</div>
                <div className="text-xs text-white/50 mt-1">Above 80% confidence</div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 mb-8 bg-white/3 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <span className="text-white/60">📅</span>
              <select className="bg-white/10 text-white font-medium px-3 py-1 rounded border border-white/20 focus:outline-none cursor-pointer hover:bg-white/20">
                <option className="bg-[#0b1220] text-white">All Time</option>
                <option className="bg-[#0b1220] text-white">Last 24 Hours</option>
                <option className="bg-[#0b1220] text-white">Last 7 Days</option>
                <option className="bg-[#0b1220] text-white">Last 30 Days</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-white/60">🎭</span>
              <select value={emotionFilter} onChange={(e)=>setEmotionFilter(e.target.value)} className="bg-white/10 text-white font-medium px-3 py-1 rounded border border-white/20 focus:outline-none cursor-pointer hover:bg-white/20">
                <option className="bg-[#0b1220] text-white">All Emotions</option>
                {Object.keys(EMOTION_META).map(k=> <option key={k} value={k} className="bg-[#0b1220] text-white">{k}</option>)}
              </select>
            </div>
            <div className="flex-1 flex items-center gap-2 bg-white/5 rounded-lg px-4 py-2 border border-white/20">
              <span className="text-white/60">🔍</span>
              <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search by timestamp..." className="flex-1 bg-transparent text-white focus:outline-none placeholder-white/40" />
            </div>
          </div>
        </header>

        <main className="pb-12">
          <div>
            {loading && <div className="font-mono">Loading…</div>}
            {!loading && (!report || !report.predictions || report.predictions.length===0) && (
              <div className="p-6 text-white/60">No predictions available.</div>
            )}

            {!loading && report && Array.isArray(filtered) && (
              <div className="space-y-4">
                {filtered.map((r: any, idx: number) => {
                  const probs: number[] = Array.isArray(r.probabilities) ? r.probabilities : [];
                  const classes = ["Angry","Disgust","Fear","Happy","Neutral","Sad","Surprise"];
                  const pairs = classes.map((c, i) => ({ cls: c, prob: probs[i] ?? 0, meta: EMOTION_META[c] }));
                  const maxProb = Math.max(...pairs.map(p=>p.prob));
                  const top = pairs.find(p=>p.prob===maxProb) ?? pairs[0];
                  const isHighConfidence = maxProb >= 0.8;

                  return (
                    <div key={r._id ?? idx} className="bg-gradient-to-r from-[#0b1b2b] to-[#0d1f2d] rounded-lg p-5 flex gap-6 items-start">
                      {/* Left: Large Emoji */}
                      <div className="flex flex-col items-center gap-2">
                        <div style={{ width: 80, height: 80, borderRadius: 16, background: EMOTION_META[r.predicted_emotion]?.color ?? '#334155', display: 'grid', placeItems: 'center', fontSize: 40 }}>
                          {EMOTION_META[r.predicted_emotion]?.emoji ?? '🎯'}
                        </div>
                      </div>

                      {/* Center-Left: Emotion Info */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="text-lg font-bold">{r.predicted_emotion}</div>
                          {isHighConfidence && <span className="text-xs bg-green-500/30 text-green-300 px-2 py-1 rounded border border-green-500/50">High Confidence</span>}
                        </div>
                        <div className="text-xs text-white/60 mb-3">Predicted Emotion</div>
                        
                        {/* Timestamp */}
                        <div className="flex items-center gap-2 text-xs text-white/70">
                          <span>🕐</span>
                          <span>{r.timestamp ?? '-'}</span>
                        </div>
                      </div>

                      {/* Center-Right: Emotion Probabilities (Single Column) */}
                      <div className="flex-1">
                        <div className="text-xs text-white/60 mb-2 font-semibold">Emotion Probabilities</div>
                        <div className="space-y-2">
                          {pairs.sort((a, b) => b.prob - a.prob).slice(0, 7).map(p=> (
                            <div key={p.cls} className="flex items-center gap-2">
                              <div className="w-12 text-xs font-mono text-white/70">{p.cls}</div>
                              <div className="flex-1 h-2 rounded-full bg-white/5 overflow-hidden">
                                <div style={{ width: `${Math.round((p.prob??0)*100)}%`, height: '100%', background: p.meta?.color }} />
                              </div>
                              <div className="w-10 text-right text-xs text-white/60 font-mono">{(p.prob*100).toFixed(1)}%</div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Right: Hash */}
                      <div className="flex flex-col items-end gap-2">
                        <div className="text-xs text-white/60">Hash</div>
                        <div className="text-xs text-white/50 font-mono max-w-xs break-all">{(r.image_hash ?? '-').substring(0, 16)}...</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
