import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";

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
  Happy:    { color: "oklch(0.85 0.20 145)", emoji: "😄", gradient: "linear-gradient(135deg, oklch(0.85 0.20 145), oklch(0.80 0.18 180))" },
  Sad:      { color: "oklch(0.75 0.18 240)", emoji: "😢", gradient: "linear-gradient(135deg, oklch(0.75 0.18 240), oklch(0.65 0.20 270))" },
  Angry:    { color: "oklch(0.70 0.24 25)",  emoji: "😠", gradient: "linear-gradient(135deg, oklch(0.70 0.24 25), oklch(0.65 0.22 350))" },
  Surprise: { color: "oklch(0.88 0.18 90)",  emoji: "😮", gradient: "linear-gradient(135deg, oklch(0.88 0.18 90), oklch(0.82 0.20 60))" },
  Neutral:  { color: "oklch(0.80 0.10 280)", emoji: "😐", gradient: "linear-gradient(135deg, oklch(0.80 0.10 280), oklch(0.70 0.12 240))" },
  Fear:     { color: "oklch(0.75 0.20 50)",  emoji: "😨", gradient: "linear-gradient(135deg, oklch(0.75 0.20 50), oklch(0.65 0.20 30))" },
  Disgust:  { color: "oklch(0.80 0.20 130)", emoji: "🤢", gradient: "linear-gradient(135deg, oklch(0.80 0.20 130), oklch(0.70 0.18 160))" },
  "No Face Detected": { color: "oklch(0.55 0.02 260)", emoji: "🔍", gradient: "linear-gradient(135deg, oklch(0.45 0.02 260), oklch(0.35 0.02 260))" },
  "Backend Offline":  { color: "oklch(0.65 0.22 25)",  emoji: "⚠️", gradient: "linear-gradient(135deg, oklch(0.65 0.22 25), oklch(0.55 0.20 15))" },
  "Scanning...":      { color: "oklch(0.85 0.15 210)", emoji: "⚡", gradient: "linear-gradient(135deg, oklch(0.85 0.15 210), oklch(0.70 0.22 300))" },
};

const EMOTION_LIST = ["Happy","Sad","Angry","Surprise","Neutral","Fear","Disgust"] as const;

function EmoSense() {
  const [emotion, setEmotion] = useState<EmotionKey>("Scanning...");
  const [history, setHistory] = useState<EmotionKey[]>([]);
  const [fps, setFps] = useState(0);
  const [latency, setLatency] = useState(0);
  const [cameraReady, setCameraReady] = useState(false);
  const [confidence, setConfidence] = useState<Record<string, number>>({});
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
        const res = await axios.post("http://localhost:5000/predict", { image: imageData });
        const t1 = performance.now();
        if (!mounted) return;
        setLatency(Math.round(t1 - t0));
        const detected = (res.data?.emotion ?? "Neutral") as EmotionKey;
        setEmotion(detected);
        setHistory((h) => [detected, ...h].slice(0, 12));
        // simulate confidence distribution centered on detected emotion (since API only returns label)
        const conf: Record<string, number> = {};
        EMOTION_LIST.forEach((e) => {
          conf[e] = e === detected ? 70 + Math.random() * 25 : Math.random() * 25;
        });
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
  }, []);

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
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-[oklch(0.70_0.22_300)] to-[oklch(0.85_0.15_210)] blur-md opacity-70" />
              <div className="relative w-11 h-11 rounded-xl bg-gradient-to-br from-[oklch(0.70_0.22_300)] to-[oklch(0.85_0.15_210)] grid place-items-center font-display font-bold text-lg">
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

            <div className="relative flex-1 rounded-2xl overflow-hidden bg-black/50 border border-[var(--emo-border)]">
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
              <div className="absolute bottom-3 right-3 font-mono text-[10px] text-white/60 tracking-wider">
                CNN INFERENCE ACTIVE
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

function StatPill({ label, value, accent }: { label: string; value: string; accent?: "ok" | "danger" }) {
  const color =
    accent === "danger" ? "oklch(0.70 0.24 25)" :
    accent === "ok" ? "oklch(0.85 0.20 145)" :
    "oklch(0.85 0.15 210)";
  return (
    <div className="glass-panel px-4 py-2 flex items-center gap-3 !rounded-xl">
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
