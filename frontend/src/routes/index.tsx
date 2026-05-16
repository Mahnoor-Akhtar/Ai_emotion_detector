import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "EmoSense AI — Real-time Neural Emotion Recognition" },
      {
        name: "description",
        content:
          "EmoSense AI uses a CNN to detect human emotions from your webcam feed in real time.",
      },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&family=JetBrains+Mono:wght@400;500&display=swap",
      },
    ],
  }),
  component: EmoSense,
});

type EmotionKey =
  | "Happy"
  | "Sad"
  | "Angry"
  | "Surprise"
  | "Neutral"
  | "Fear"
  | "Disgust"
  | "No Face Detected"
  | "Backend Offline"
  | "Scanning...";

const EMOTION_META: Record<
  string,
  { color: string; emoji: string; gradient: string }
> = {
  Happy: { color: "oklch(0.85 0.20 145)", emoji: "😄", gradient: "linear-gradient(135deg, oklch(0.85 0.20 145), oklch(0.80 0.18 180))" },
  Sad: { color: "oklch(0.75 0.18 240)", emoji: "😢", gradient: "linear-gradient(135deg, oklch(0.75 0.18 240), oklch(0.65 0.20 270))" },
  Angry: { color: "oklch(0.70 0.24 25)", emoji: "😠", gradient: "linear-gradient(135deg, oklch(0.70 0.24 25), oklch(0.65 0.22 350))" },
  Surprise: { color: "oklch(0.88 0.18 90)", emoji: "😮", gradient: "linear-gradient(135deg, oklch(0.88 0.18 90), oklch(0.82 0.20 60))" },
  Neutral: { color: "oklch(0.80 0.10 280)", emoji: "😐", gradient: "linear-gradient(135deg, oklch(0.80 0.10 280), oklch(0.70 0.12 240))" },
  Fear: { color: "oklch(0.75 0.20 50)", emoji: "😨", gradient: "linear-gradient(135deg, oklch(0.75 0.20 50), oklch(0.65 0.20 30))" },
  Disgust: { color: "oklch(0.80 0.20 130)", emoji: "🤢", gradient: "linear-gradient(135deg, oklch(0.80 0.20 130), oklch(0.70 0.18 160))" },
  "No Face Detected": { color: "oklch(0.55 0.02 260)", emoji: "🔍", gradient: "linear-gradient(135deg, oklch(0.45 0.02 260), oklch(0.35 0.02 260))" },
  "Backend Offline": { color: "oklch(0.65 0.22 25)", emoji: "⚠️", gradient: "linear-gradient(135deg, oklch(0.65 0.22 25), oklch(0.55 0.20 15))" },
  "Scanning...": { color: "oklch(0.85 0.15 210)", emoji: "⚡", gradient: "linear-gradient(135deg, oklch(0.85 0.15 210), oklch(0.70 0.22 300))" },
};

const EMOTION_LIST = ["Happy", "Sad", "Angry", "Surprise", "Neutral", "Fear", "Disgust"] as const;

function EmoSense() {
  const [selectedModel, setSelectedModel] = useState<'cnn' | 'logistic' | 'logistic_balanced'>(() => {
    try {
      const v = localStorage.getItem('emosense_selectedModel');
      return (v as any) || 'cnn';
    } catch {
      return 'cnn';
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem('emosense_selectedModel', selectedModel);
    } catch { }
  }, [selectedModel]);
  const [emotion, setEmotion] = useState<EmotionKey>("Scanning...");
  const [history, setHistory] = useState<EmotionKey[]>([]);
  const [fps, setFps] = useState(0);
  const [latency, setLatency] = useState(0);
  const [cameraReady, setCameraReady] = useState(false);
  const [confidence, setConfidence] = useState<Record<string, number>>({});
  const [activeModel, setActiveModel] = useState<string>("cnn"); // confirmed by backend
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameCountRef = useRef(0);
  const lastFpsTimeRef = useRef(Date.now());

  useEffect(() => {
    let stream: MediaStream | null = null;
    let interval: ReturnType<typeof setInterval> | null = null;
    let mounted = true;

    const start = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 } });
        if (videoRef.current && mounted) {
          videoRef.current.srcObject = stream;
          setCameraReady(true);
        }
      } catch (e) {
        console.error("Camera Error:", e);
      }
    };

    const tick = async () => {
      if (!videoRef.current || !canvasRef.current) return;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      if (!ctx || !videoRef.current.videoWidth) return;
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const imageData = canvas.toDataURL("image/jpeg", 0.7);

      const t0 = performance.now();
      try {
        const res = await axios.post("http://localhost:5000/predict", { image: imageData, model: selectedModel });
        const t1 = performance.now();
        if (!mounted) return;
        setLatency(Math.round(t1 - t0));
        const rawEmotion = res.data?.emotion ?? "Neutral";
        // Treat any server-side error string as Backend Offline
        const detected: EmotionKey =
          rawEmotion === "Server Error" ? "Backend Offline" : (rawEmotion as EmotionKey);
        setEmotion(detected);
        setHistory((h) => [detected, ...h].slice(0, 12));
        // Track which model the backend actually used
        if (res.data?.model_used) setActiveModel(res.data.model_used);
        // Use real probabilities if backend returned them, otherwise simulate
        const apiProbs: Record<string, number> | undefined = res.data?.probabilities;
        const conf: Record<string, number> = {};
        if (apiProbs && Object.keys(apiProbs).length > 0) {
          EMOTION_LIST.forEach((e) => { conf[e] = apiProbs[e] ?? 0; });
        } else {
          EMOTION_LIST.forEach((e) => {
            conf[e] = e === detected ? 70 + Math.random() * 25 : Math.random() * 25;
          });
        }
        setConfidence(conf);
      } catch {
        if (!mounted) return;
        setEmotion("Backend Offline");
      }

      frameCountRef.current++;
      const now = Date.now();
      if (now - lastFpsTimeRef.current >= 1000) {
        setFps(frameCountRef.current);
        frameCountRef.current = 0;
        lastFpsTimeRef.current = now;
      }
    };

    start();
    interval = setInterval(tick, 800);

    return () => {
      mounted = false;
      if (interval) clearInterval(interval);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [selectedModel]);

  const meta = EMOTION_META[emotion] ?? EMOTION_META["Scanning..."];

  return (
    <div className="emo-shell relative h-screen w-screen overflow-hidden text-foreground">
      {/* ambient orbs */}
      <div className="float-orb" style={{ width: 500, height: 500, background: "oklch(0.55 0.25 300)", top: "-10%", left: "-5%" }} />
      <div className="float-orb" style={{ width: 480, height: 480, background: "oklch(0.55 0.25 210)", bottom: "-15%", right: "-5%", animationDelay: "3s" }} />
      <div className="emo-grid absolute inset-0 pointer-events-none" />

      <div className="relative z-10 h-full flex flex-col px-8 py-6">
        {/* HEADER */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="absolute inset-0 rounded-xl bg-linear-to-br from-[oklch(0.70_0.22_300)] to-[oklch(0.85_0.15_210)] blur-md opacity-70" />
              <div className="relative w-11 h-11 rounded-xl bg-linear-to-br from-[oklch(0.70_0.22_300)] to-[oklch(0.85_0.15_210)] grid place-items-center font-display font-bold text-lg">
                E
              </div>
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold tracking-[0.2em] leading-none">
                EMOSENSE <span className="text-aurora">AI</span>
              </h1>
              <p className="text-xs text-muted-foreground tracking-wider mt-1 font-mono">
                NEURAL EMOTION RECOGNITION · v2.0
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <StatPill label="FPS" value={fps.toString()} />
            <StatPill label="LATENCY" value={`${latency}ms`} />
            <StatPill
              label="STATUS"
              value={emotion === "Backend Offline" ? "OFFLINE" : "LIVE"}
              accent={emotion === "Backend Offline" ? "danger" : "ok"}
            />
            <ModelSelector value={selectedModel} onChange={setSelectedModel} />
            <CompareButton />
            <ReportButton />
            <DatabaseButton />
            <DocumentationButton />
          </div>
        </header>

        {/* MAIN GRID */}
        <main className="flex-1 grid grid-cols-12 gap-6 mt-6 min-h-0">
          {/* CAMERA */}
          <section className="col-span-12 lg:col-span-8 glass-panel p-4 relative overflow-hidden flex flex-col">
            <div className="flex items-center justify-between px-2 pb-3">
              <div className="flex items-center gap-2 font-mono text-xs tracking-wider text-muted-foreground">
                <span className="live-dot" />
                LIVE FEED · CAM_01
              </div>
              <div className="font-mono text-xs text-muted-foreground">
                {new Date().toISOString().slice(11, 19)} UTC
              </div>
            </div>

            <div className="relative flex-1 rounded-2xl overflow-hidden bg-black/50 border border-(--emo-border)">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
                style={{ transform: "scaleX(-1)" }}
              />
              <canvas ref={canvasRef} style={{ display: "none" }} />

              {!cameraReady && (
                <div className="absolute inset-0 grid place-items-center bg-black/60 backdrop-blur-sm">
                  <div className="text-center">
                    <div className="w-12 h-12 mx-auto rounded-full border-2 border-t-transparent animate-spin"
                      style={{ borderColor: "oklch(0.85 0.15 210)", borderTopColor: "transparent" }} />
                    <p className="mt-4 font-mono text-sm text-muted-foreground tracking-wider">
                      INITIALIZING CAMERA...
                    </p>
                  </div>
                </div>
              )}

              {/* targeting reticle */}
              <div
                className="absolute pointer-events-none transition-all duration-500"
                style={{
                  top: "12%", left: "22%", right: "22%", bottom: "12%",
                  borderColor: meta.color,
                }}
              >
                <Corner pos="tl" color={meta.color} />
                <Corner pos="tr" color={meta.color} />
                <Corner pos="bl" color={meta.color} />
                <Corner pos="br" color={meta.color} />
                <div
                  className="absolute -top-7 left-0 font-mono text-[10px] tracking-widest"
                  style={{ color: meta.color }}
                >
                  TARGET LOCKED · {emotion.toUpperCase()}
                </div>
                <div className="absolute inset-0 overflow-hidden">
                  <div className="scan-line" />
                </div>
              </div>

              {/* corner HUD */}
              <div className="absolute bottom-3 left-3 font-mono text-[10px] text-white/60 tracking-wider">
                REC ● {fps} FPS
              </div>
              <div className="absolute bottom-3 right-3 font-mono text-[10px] tracking-wider"
                style={{ color: activeModel === 'cnn' ? 'oklch(0.85 0.15 210)' : activeModel === 'logistic' ? 'oklch(0.88 0.18 90)' : 'oklch(0.85 0.20 145)' }}
              >
                ✓ {activeModel === 'cnn' ? 'CNN ACTIVE' : activeModel === 'logistic' ? 'LOGISTIC ACTIVE' : 'BALANCED LOGISTIC ACTIVE'}
              </div>
            </div>
          </section>

          {/* RIGHT COLUMN */}
          <aside className="col-span-12 lg:col-span-4 flex flex-col gap-6 min-h-0">
            {/* Current emotion */}
            <div className="glass-panel p-6 relative overflow-hidden">
              <div
                className="absolute -top-20 -right-20 w-56 h-56 rounded-full opacity-30 blur-3xl transition-all duration-700"
                style={{ background: meta.color }}
              />
              <div className="relative">
                <div className="font-mono text-[10px] tracking-[0.3em] text-muted-foreground mb-3">
                  CURRENT EXPRESSION
                </div>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={emotion}
                    initial={{ y: 12, opacity: 0, scale: 0.9 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    exit={{ y: -12, opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                    className="flex items-center gap-4"
                  >
                    <div className="relative">
                      <div className="absolute inset-0 rounded-2xl pulse-ring" style={{ background: meta.color, opacity: 0.4 }} />
                      <div
                        className="relative w-16 h-16 rounded-2xl grid place-items-center text-3xl"
                        style={{ background: meta.gradient, boxShadow: `0 8px 30px -8px ${meta.color}` }}
                      >
                        {meta.emoji}
                      </div>
                    </div>
                    <div>
                      <div
                        className="font-display text-3xl font-bold leading-none tracking-tight"
                        style={{ color: meta.color }}
                      >
                        {emotion.toUpperCase()}
                      </div>
                      <div className="text-xs text-muted-foreground mt-2 font-mono">
                        Confidence {(confidence[emotion] ?? 0).toFixed(1)}%
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Confidence bars */}
            <div className="glass-panel p-6 flex-1 min-h-0 overflow-auto">
              <div className="font-mono text-[10px] tracking-[0.3em] text-muted-foreground mb-4">
                EMOTION DISTRIBUTION
              </div>
              <div className="space-y-3">
                {EMOTION_LIST.map((e) => {
                  const v = confidence[e] ?? 0;
                  const m = EMOTION_META[e];
                  return (
                    <div key={e}>
                      <div className="flex justify-between text-xs mb-1.5 font-mono">
                        <span className="flex items-center gap-2">
                          <span>{m.emoji}</span>
                          <span className="text-foreground/80">{e}</span>
                        </span>
                        <span style={{ color: m.color }}>{v.toFixed(0)}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${v}%`, background: m.gradient }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Timeline */}
            <div className="glass-panel p-5">
              <div className="font-mono text-[10px] tracking-[0.3em] text-muted-foreground mb-3">
                RECENT TIMELINE
              </div>
              <div className="flex gap-1.5">
                {Array.from({ length: 12 }).map((_, i) => {
                  const h = history[i];
                  const c = h ? EMOTION_META[h]?.color : "oklch(1 0 0 / 0.05)";
                  return (
                    <div
                      key={i}
                      className="flex-1 h-8 rounded-md transition-all"
                      style={{ background: c, opacity: h ? 1 - i * 0.06 : 0.3 }}
                      title={h ?? "—"}
                    />
                  );
                })}
              </div>
            </div>
          </aside>
        </main>

        {/* FOOTER */}
        <footer className="mt-4 flex items-center justify-between font-mono text-[10px] tracking-widest text-muted-foreground">
          <span>UOG FINAL PROJECT · AI INTEGRATION PHASE</span>
          <span>ENDPOINT · http://localhost:5000/predict</span>
        </footer>
      </div>
    </div>
  );
}

function ModelSelector({ value, onChange }: { value: 'cnn' | 'logistic' | 'logistic_balanced'; onChange: (v: 'cnn' | 'logistic' | 'logistic_balanced') => void }) {
  return (
    <div className="glass-panel px-3 py-2 rounded-xl flex items-center gap-2" style={{ background: '#000' }}>
      <label className="font-mono text-xs text-muted-foreground">Model</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as any)}
        className="bg-black text-sm font-mono border border-white/5 rounded px-2 py-1 text-white"
      >
        <option value="cnn">CNN (Default)</option>
        <option value="logistic">Logistic Regression</option>
        <option value="logistic_balanced">Logistic (Balanced)</option>
      </select>
    </div>
  );
}

function CompareButton() {
  return (
    <div className="glass-panel px-4 py-2 flex items-center gap-3 rounded-xl!">
      <button
        onClick={() => window.open('/compare', '_blank')}
        className="font-mono text-sm font-semibold"
        style={{ color: 'oklch(0.85 0.15 210)' }}
      >
        Compare Models
      </button>
    </div>
  );
}

function ReportButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="glass-panel px-4 py-2 flex items-center gap-3 rounded-xl!">
        <button
          onClick={() => window.open('/report', '_blank')}
          className="font-mono text-sm font-semibold"
          style={{ color: 'oklch(0.85 0.15 210)' }}
        >
          View Report
        </button>
      </div>
      {/* Report opens in a new tab */}
    </>
  );
}

function DatabaseButton() {
  return (
    <div className="glass-panel px-4 py-2 flex items-center gap-3 rounded-xl!">
      <button
        onClick={() => window.open('/database', '_blank')}
        className="font-mono text-sm font-semibold"
        style={{ color: 'oklch(0.85 0.15 210)' }}
      >
        📊 DataSet
      </button>
    </div>
  );
}

function DocumentationButton() {
  return (
    <div className="glass-panel px-4 py-2 flex items-center gap-3 rounded-xl!">
      <button
        onClick={() => window.open('/documentation', '_blank')}
        className="font-mono text-sm font-semibold"
        style={{ color: 'oklch(0.85 0.15 210)' }}
      >
        📚 Docs
      </button>
    </div>
  );
}

function ReportModal({ onClose }: { onClose: () => void }) {
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<any>(null);

  useEffect(() => {
    let mounted = true;
    const fetchReport = async () => {
      try {
        setLoading(true);
        const res = await axios.get('http://localhost:5000/api/reports/generate');
        if (!mounted) return;
        setReport(res.data);
      } catch (e) {
        console.error('Failed to fetch report', e);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
    return () => { mounted = false; };
  }, []);
  const downloadCSV = () => {
    if (!report || !Array.isArray(report.predictions)) return;
    const rows = report.predictions.map((r: any) => ({
      timestamp: r.timestamp ?? "",
      predicted_emotion: r.predicted_emotion ?? "",
      probabilities: Array.isArray(r.probabilities) ? r.probabilities.map((p: number) => p.toFixed(4)).join('|') : "",
      image_hash: r.image_hash ?? "",
    }));
    const header = Object.keys(rows[0] ?? {}).join(',');
    const csv = [header, ...rows.map((row: Record<string, string>) => Object.values(row).map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `predictions_report_${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4">
      <div className="w-full max-w-5xl bg-background rounded-2xl p-6 max-h-[86vh] overflow-hidden shadow-2xl border border-white/5">
        <div className="flex items-center justify-between mb-4 gap-4">
          <div>
            <h3 className="font-display text-xl">Predictions Report</h3>
            <div className="mt-1 font-mono text-xs text-muted-foreground">Stored predictions captured from live inference</div>
            <div className="mt-2 font-mono text-xs text-muted-foreground">Total: <span className="font-semibold">{report?.count ?? 0}</span></div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={downloadCSV}
              className="px-3 py-2 bg-emerald-600 text-white rounded-md text-sm font-semibold"
            >
              Download CSV
            </button>
            <button onClick={onClose} className="px-3 py-2 bg-transparent border border-white/10 rounded-md text-sm font-mono text-muted-foreground">Close</button>
          </div>
        </div>

        {loading && <div className="font-mono text-sm">Loading report…</div>}

        {!loading && report && (
          <div className="overflow-auto h-[64vh] rounded-md">
            <table className="w-full text-left text-sm border-collapse">
              <thead className="sticky top-0 bg-background/80 backdrop-blur-md">
                <tr className="text-xs text-muted-foreground uppercase">
                  <th className="py-3 px-3 border-b border-white/5">Timestamp</th>
                  <th className="py-3 px-3 border-b border-white/5">Emotion</th>
                  <th className="py-3 px-3 border-b border-white/5">Probabilities</th>
                  <th className="py-3 px-3 border-b border-white/5">Image Hash</th>
                </tr>
              </thead>
              <tbody>
                {Array.isArray(report.predictions) && report.predictions.map((r: any, i: number) => (
                  <tr key={i} className={`${i % 2 === 0 ? 'bg-white/2' : ''}`}>
                    <td className="py-2 px-3 font-mono text-[13px] text-muted-foreground">{r.timestamp ?? '-'}</td>
                    <td className="py-2 px-3 font-mono text-[13px]">{r.predicted_emotion}</td>
                    <td className="py-2 px-3 font-mono text-[13px] text-muted-foreground">{Array.isArray(r.probabilities) ? r.probabilities.map((p: number) => (p * 100).toFixed(2) + '%').join(' · ') : '-'}</td>
                    <td className="py-2 px-3 font-mono text-[12px] text-muted-foreground truncate" style={{ maxWidth: 220 }}>{r.image_hash ?? '-'}</td>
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

function ModelComparisonModal({ onClose }: { onClose: () => void }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState<{
    kind: "summary" | "classes" | "matrix";
    key: string;
    label: string;
  } | null>(null);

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
  const classes = data ? Object.keys(data.cnn?.per_class ?? data.logistic?.per_class ?? data.logistic_balanced?.per_class ?? {}) : [];

  const perClassPrecision = classes.map((cls: string) => {
    const row: Record<string, any> = { name: cls };
    availableModels.forEach(({ key, label }) => {
      row[`${key}_precision`] = data?.[key]?.per_class?.[cls]?.precision ?? 0;
      row[`${key}_recall`] = data?.[key]?.per_class?.[cls]?.recall ?? 0;
      row[`${key}_f1`] = data?.[key]?.per_class?.[cls]?.f1 ?? 0;
      row[`${key}_label`] = label;
    });
    return row;
  });

  const overall = availableModels.map(({ key, label }) => ({
    name: label,
    value: (data?.[key]?.accuracy ?? 0) * 100,
  }));

  const formatPercent = (value: number) => `${(value * 100).toFixed(2)}%`;
  const summaryRows = ["macro_avg", "weighted_avg"] as const;
  const classLabels = classes.map((value) => value.charAt(0).toUpperCase() + value.slice(1));

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50">
      <div className="w-11/12 max-w-6xl bg-background rounded-2xl p-6 max-h-[90vh] overflow-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display text-lg">Model Comparison Report</h3>
            <p className="text-xs text-muted-foreground font-mono mt-1">
              {data?.cached ? `Loaded from MongoDB cache${data.cached_at ? ` · ${data.cached_at}` : ''}` : 'Freshly computed and stored in MongoDB'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={onClose} className="font-mono text-sm text-muted-foreground">Close</button>
          </div>
        </div>

        {loading && <div className="font-mono text-sm">Loading metrics…</div>}

        {!loading && data && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {availableModels.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDetail({ kind: "summary", key, label })}
                  className="glass-panel p-4 text-left transition-transform hover:scale-[1.01]"
                >
                  <div className="font-mono text-[10px] tracking-[0.25em] text-muted-foreground mb-2">OVERALL ACCURACY</div>
                  <div className="font-display text-3xl font-bold">{formatPercent(data?.[key]?.accuracy ?? 0)}</div>
                  <div className="text-xs text-muted-foreground mt-2">{label}</div>
                  <div className="mt-3 font-mono text-[10px] tracking-[0.2em] text-muted-foreground">CLICK TO VIEW DETAILS</div>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {availableModels.map(({ key, label }) => (
                <button
                  key={`${key}-summary`}
                  type="button"
                  onClick={() => setDetail({ kind: "summary", key, label })}
                  className="glass-panel p-4 text-left transition-transform hover:scale-[1.01]"
                >
                  <div className="font-mono text-[10px] tracking-[0.25em] text-muted-foreground mb-3">{label} SUMMARY</div>
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-muted-foreground">
                        <th className="py-2 font-mono">Metric</th>
                        <th className="py-2 font-mono">Precision</th>
                        <th className="py-2 font-mono">Recall</th>
                        <th className="py-2 font-mono">F1</th>
                      </tr>
                    </thead>
                    <tbody>
                      {summaryRows.map((rowKey) => {
                        const row = data?.[key]?.[rowKey] ?? {};
                        return (
                          <tr key={rowKey} className="border-b border-white/5">
                            <td className="py-2 font-mono text-muted-foreground capitalize">{rowKey.replace('_', ' ')}</td>
                            <td className="py-2 font-mono">{(row.precision ?? 0).toFixed(2)}</td>
                            <td className="py-2 font-mono">{(row.recall ?? 0).toFixed(2)}</td>
                            <td className="py-2 font-mono">{(row.f1 ?? 0).toFixed(2)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </button>
              ))}
            </div>

            <div style={{ height: 240 }} onClick={() => availableModels[0] && setDetail({ kind: "summary", key: availableModels[0].key, label: availableModels[0].label })}>
              <ResponsiveContainer>
                <BarChart data={overall}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#7c3aed" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div style={{ height: 340 }} onClick={() => availableModels[0] && setDetail({ kind: "classes", key: availableModels[0].key, label: availableModels[0].label })}>
              <ResponsiveContainer>
                <BarChart data={perClassPrecision}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  {availableModels.map(({ key, label }, index) => (
                    <Bar
                      key={`${key}-f1`}
                      dataKey={`${key}_f1`}
                      name={`${label} F1`}
                      fill={["#0ea5e9", "#f97316", "#22c55e"][index % 3]}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div style={{ height: 340 }} onClick={() => availableModels[0] && setDetail({ kind: "classes", key: availableModels[0].key, label: availableModels[0].label })}>
              <ResponsiveContainer>
                <BarChart data={perClassPrecision}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  {availableModels.map(({ key, label }, index) => (
                    <Bar
                      key={`${key}-precision`}
                      dataKey={`${key}_precision`}
                      name={`${label} Precision`}
                      fill={["#22c55e", "#3b82f6", "#f59e0b"][index % 3]}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div style={{ height: 340 }} onClick={() => availableModels[0] && setDetail({ kind: "classes", key: availableModels[0].key, label: availableModels[0].label })}>
              <ResponsiveContainer>
                <BarChart data={perClassPrecision}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  {availableModels.map(({ key, label }, index) => (
                    <Bar
                      key={`${key}-recall`}
                      dataKey={`${key}_recall`}
                      name={`${label} Recall`}
                      fill={["#ef4444", "#a855f7", "#14b8a6"][index % 3]}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div>
              <div className="font-mono text-sm mb-2">Per-class report</div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {availableModels.map(({ key, label }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setDetail({ kind: "classes", key, label })}
                    className="glass-panel p-4 text-left transition-transform hover:scale-[1.01]"
                  >
                    <div className="font-mono text-xs mb-2">{label}</div>
                    <div className="overflow-auto" style={{ maxHeight: 240 }}>
                      <table className="w-full text-left text-[11px]">
                        <thead>
                          <tr className="border-b border-white/10 text-muted-foreground">
                            <th className="py-2 font-mono">Class</th>
                            <th className="py-2 font-mono">Precision</th>
                            <th className="py-2 font-mono">Recall</th>
                            <th className="py-2 font-mono">F1</th>
                            <th className="py-2 font-mono">Support</th>
                          </tr>
                        </thead>
                        <tbody>
                          {classes.map((cls) => {
                            const row = data?.[key]?.per_class?.[cls] ?? {};
                            return (
                              <tr key={cls} className="border-b border-white/5">
                                <td className="py-2 font-mono capitalize text-muted-foreground">{cls}</td>
                                <td className="py-2 font-mono">{(row.precision ?? 0).toFixed(2)}</td>
                                <td className="py-2 font-mono">{(row.recall ?? 0).toFixed(2)}</td>
                                <td className="py-2 font-mono">{(row.f1 ?? 0).toFixed(2)}</td>
                                <td className="py-2 font-mono">{row.support ?? 0}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    <div className="mt-3 font-mono text-[10px] tracking-[0.2em] text-muted-foreground">CLICK TO OPEN LARGE TABLE</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="font-mono text-sm mb-2">Confusion matrices</div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {availableModels.map(({ key, label }) => (
                  <button
                    key={`${key}-cm`}
                    type="button"
                    onClick={() => setDetail({ kind: "matrix", key, label })}
                    className="glass-panel p-4 text-left transition-transform hover:scale-[1.01]"
                  >
                    <div className="font-mono text-xs mb-2">{label}</div>
                    <div className="overflow-auto" style={{ maxHeight: 240 }}>
                      <table className="w-full text-left text-[10px]">
                        <thead>
                          <tr className="border-b border-white/10 text-muted-foreground">
                            <th className="py-2 font-mono">Actual \ Pred</th>
                            {classLabels.map((labelName) => (
                              <th key={labelName} className="py-2 font-mono">{labelName}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {(data?.[key]?.confusion_matrix ?? []).map((row: number[], index: number) => (
                            <tr key={`${key}-cm-row-${index}`} className="border-b border-white/5">
                              <td className="py-2 font-mono text-muted-foreground">{classLabels[index] ?? index}</td>
                              {row.map((value, cellIndex) => (
                                <td key={`${key}-cm-cell-${index}-${cellIndex}`} className="py-2 font-mono">
                                  {value}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="mt-3 font-mono text-[10px] tracking-[0.2em] text-muted-foreground">CLICK TO OPEN LARGE MATRIX</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {detail && data && (
          <DetailPopup
            modelKey={detail.key}
            label={detail.label}
            kind={detail.kind}
            classes={classes}
            classLabels={classLabels}
            modelData={data[detail.key]}
            onClose={() => setDetail(null)}
          />
        )}
      </div>
    </div>
  );
}

function DetailPopup({
  modelKey,
  label,
  kind,
  classes,
  classLabels,
  modelData,
  onClose,
}: {
  modelKey: string;
  label: string;
  kind: "summary" | "classes" | "matrix";
  classes: string[];
  classLabels: string[];
  modelData: any;
  onClose: () => void;
}) {
  const title = kind === "matrix" ? `${label} Confusion Matrix` : kind === "classes" ? `${label} Per-Class Report` : `${label} Summary`;

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/70 p-4">
      <div className="w-full max-w-7xl max-h-[92vh] overflow-auto rounded-3xl border border-white/10 bg-background p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <div className="font-display text-2xl font-bold">{title}</div>
            <div className="font-mono text-xs text-muted-foreground mt-1">{modelKey}</div>
          </div>
          <button onClick={onClose} className="font-mono text-sm text-muted-foreground">Close</button>
        </div>

        <div className="grid gap-4 md:grid-cols-3 mb-6">
          <div className="glass-panel p-4">
            <div className="font-mono text-[10px] tracking-[0.25em] text-muted-foreground mb-2">ACCURACY</div>
            <div className="font-display text-3xl font-bold">{((modelData?.accuracy ?? 0) * 100).toFixed(2)}%</div>
          </div>
          <div className="glass-panel p-4">
            <div className="font-mono text-[10px] tracking-[0.25em] text-muted-foreground mb-2">MACRO AVG</div>
            <div className="text-sm font-mono space-y-1">
              <div>P: {(modelData?.macro_avg?.precision ?? 0).toFixed(2)}</div>
              <div>R: {(modelData?.macro_avg?.recall ?? 0).toFixed(2)}</div>
              <div>F1: {(modelData?.macro_avg?.f1 ?? 0).toFixed(2)}</div>
            </div>
          </div>
          <div className="glass-panel p-4">
            <div className="font-mono text-[10px] tracking-[0.25em] text-muted-foreground mb-2">WEIGHTED AVG</div>
            <div className="text-sm font-mono space-y-1">
              <div>P: {(modelData?.weighted_avg?.precision ?? 0).toFixed(2)}</div>
              <div>R: {(modelData?.weighted_avg?.recall ?? 0).toFixed(2)}</div>
              <div>F1: {(modelData?.weighted_avg?.f1 ?? 0).toFixed(2)}</div>
            </div>
          </div>
        </div>

        {kind === "summary" && (
          <div className="glass-panel p-4">
            <div className="font-mono text-xs mb-3">Summary table</div>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-muted-foreground">
                  <th className="py-2 font-mono">Metric</th>
                  <th className="py-2 font-mono">Precision</th>
                  <th className="py-2 font-mono">Recall</th>
                  <th className="py-2 font-mono">F1</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-white/5">
                  <td className="py-2 font-mono text-muted-foreground">macro avg</td>
                  <td className="py-2 font-mono">{(modelData?.macro_avg?.precision ?? 0).toFixed(2)}</td>
                  <td className="py-2 font-mono">{(modelData?.macro_avg?.recall ?? 0).toFixed(2)}</td>
                  <td className="py-2 font-mono">{(modelData?.macro_avg?.f1 ?? 0).toFixed(2)}</td>
                </tr>
                <tr className="border-b border-white/5">
                  <td className="py-2 font-mono text-muted-foreground">weighted avg</td>
                  <td className="py-2 font-mono">{(modelData?.weighted_avg?.precision ?? 0).toFixed(2)}</td>
                  <td className="py-2 font-mono">{(modelData?.weighted_avg?.recall ?? 0).toFixed(2)}</td>
                  <td className="py-2 font-mono">{(modelData?.weighted_avg?.f1 ?? 0).toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {kind === "classes" && (
          <div className="glass-panel p-4">
            <div className="font-mono text-xs mb-3">Per-class report</div>
            <div className="overflow-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-muted-foreground">
                    <th className="py-2 font-mono">Class</th>
                    <th className="py-2 font-mono">Precision</th>
                    <th className="py-2 font-mono">Recall</th>
                    <th className="py-2 font-mono">F1</th>
                    <th className="py-2 font-mono">Support</th>
                  </tr>
                </thead>
                <tbody>
                  {classes.map((cls) => {
                    const row = modelData?.per_class?.[cls] ?? {};
                    return (
                      <tr key={`${modelKey}-${cls}`} className="border-b border-white/5">
                        <td className="py-2 font-mono capitalize text-muted-foreground">{cls}</td>
                        <td className="py-2 font-mono">{(row.precision ?? 0).toFixed(2)}</td>
                        <td className="py-2 font-mono">{(row.recall ?? 0).toFixed(2)}</td>
                        <td className="py-2 font-mono">{(row.f1 ?? 0).toFixed(2)}</td>
                        <td className="py-2 font-mono">{row.support ?? 0}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {kind === "matrix" && (
          <div className="glass-panel p-4">
            <div className="font-mono text-xs mb-3">Confusion matrix</div>
            <div className="overflow-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-muted-foreground">
                    <th className="py-2 font-mono">Actual \ Pred</th>
                    {classLabels.map((labelName) => (
                      <th key={labelName} className="py-2 font-mono">{labelName}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(modelData?.confusion_matrix ?? []).map((row: number[], index: number) => (
                    <tr key={`${modelKey}-detail-row-${index}`} className="border-b border-white/5">
                      <td className="py-2 font-mono text-muted-foreground">{classLabels[index] ?? index}</td>
                      {row.map((value, cellIndex) => (
                        <td key={`${modelKey}-detail-cell-${index}-${cellIndex}`} className="py-2 font-mono">{value}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatPill({ label, value, accent }: { label: string; value: string; accent?: "ok" | "danger" }) {
  const color =
    accent === "danger" ? "oklch(0.70 0.24 25)" :
      accent === "ok" ? "oklch(0.85 0.20 145)" :
        "oklch(0.85 0.15 210)";
  return (
    <div className="glass-panel px-4 py-2 flex items-center gap-3 rounded-xl!">
      <span className="font-mono text-[10px] tracking-widest text-muted-foreground">{label}</span>
      <span className="font-mono text-sm font-semibold" style={{ color }}>{value}</span>
    </div>
  );
}

function Corner({ pos, color }: { pos: "tl" | "tr" | "bl" | "br"; color: string }) {
  const base = "absolute w-6 h-6 border-[3px]";
  const map: Record<string, string> = {
    tl: "-top-[3px] -left-[3px] border-r-0 border-b-0 rounded-tl-lg",
    tr: "-top-[3px] -right-[3px] border-l-0 border-b-0 rounded-tr-lg",
    bl: "-bottom-[3px] -left-[3px] border-r-0 border-t-0 rounded-bl-lg",
    br: "-bottom-[3px] -right-[3px] border-l-0 border-t-0 rounded-br-lg",
  };
  return <div className={`${base} ${map[pos]}`} style={{ borderColor: color, boxShadow: `0 0 12px ${color}` }} />;
}
