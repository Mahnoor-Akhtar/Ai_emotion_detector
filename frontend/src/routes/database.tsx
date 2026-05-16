import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";

export const Route = createFileRoute("/database")({
  head: () => ({ meta: [{ title: "EmoSense AI — Database Report" }] }),
  component: DatabasePage,
});

const EMOTION_COLORS: Record<string, string> = {
  ANGRY: "#fb7185",
  DISGUST: "#34d399",
  FEAR: "#a78bfa",
  HAPPY: "#38bdf8",
  NEUTRAL: "#94a3b8",
  SAD: "#60a5fa",
  SURPRISE: "#f59e0b",
};

function DatabasePage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const fetchAnalysis = async () => {
      try {
        setLoading(true);
        const res = await axios.get("http://localhost:5000/api/dataset/analysis");
        if (!mounted) return;
        setData(res.data);
        setError(null);
      } catch (e: any) {
        console.error("Failed to fetch dataset analysis", e);
        if (mounted) {
          setError(e.response?.data?.error || "Failed to load dataset analysis");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };
    fetchAnalysis();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="h-screen w-full overflow-x-hidden box-border bg-gradient-to-b from-[#071024] to-[#0b1220] p-4 md:p-8 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dataset analysis...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen w-full overflow-x-hidden box-border bg-gradient-to-b from-[#071024] to-[#0b1220] p-4 md:p-8 text-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-4">❌ {error}</p>
          <p className="text-muted-foreground">Please ensure the backend server is running</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  const classes = data.classes || [];
  const summary = data.summary || {};

  const chartData = classes.map((cls: any) => ({
    emotion: cls.emotion,
    training: cls.training,
    testing: cls.testing,
  }));

  return (
    <div className="h-screen w-full overflow-x-hidden box-border bg-gradient-to-b from-[#071024] to-[#0b1220] p-4 md:p-8 text-white overflow-y-auto">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">📊 Dataset Analysis</h1>
          <p className="text-muted-foreground">
            Comprehensive breakdown of training and testing samples across emotion classes
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-gradient-to-br from-cyan-900/30 to-cyan-900/10 border border-cyan-700/50 rounded-lg p-6">
            <p className="text-muted-foreground text-sm mb-2">Total Samples</p>
            <p className="text-3xl font-bold text-cyan-400">{summary.grand_total?.toLocaleString()}</p>
          </div>
          <div className="bg-gradient-to-br from-blue-900/30 to-blue-900/10 border border-blue-700/50 rounded-lg p-6">
            <p className="text-muted-foreground text-sm mb-2">Training Samples</p>
            <p className="text-3xl font-bold text-blue-400">{summary.total_training?.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-1">{summary.train_percentage}%</p>
          </div>
          <div className="bg-gradient-to-br from-purple-900/30 to-purple-900/10 border border-purple-700/50 rounded-lg p-6">
            <p className="text-muted-foreground text-sm mb-2">Testing Samples</p>
            <p className="text-3xl font-bold text-purple-400">{summary.total_testing?.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-1">{summary.test_percentage}%</p>
          </div>
          <div className={`bg-gradient-to-br ${summary.has_imbalance ? 'from-orange-900/30 to-orange-900/10' : 'from-green-900/30 to-green-900/10'} border ${summary.has_imbalance ? 'border-orange-700/50' : 'border-green-700/50'} rounded-lg p-6`}>
            <p className="text-muted-foreground text-sm mb-2">Class Imbalance</p>
            <p className={`text-3xl font-bold ${summary.has_imbalance ? 'text-orange-400' : 'text-green-400'}`}>{summary.imbalance_ratio}x</p>
            <p className="text-xs text-muted-foreground mt-1">
              {summary.has_imbalance ? "⚠️ Significant" : "✓ Balanced"}
            </p>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Bar Chart */}
          <div className="bg-gradient-to-br from-slate-900/50 to-slate-900/20 border border-slate-700/50 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Training vs Testing Distribution</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="emotion" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid #475569",
                    borderRadius: "8px",
                  }}
                  labelStyle={{ color: "#e2e8f0" }}
                />
                <Legend />
                <Bar dataKey="training" fill="#60a5fa" />
                <Bar dataKey="testing" fill="#a78bfa" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Statistics */}
          <div className="bg-gradient-to-br from-slate-900/50 to-slate-900/20 border border-slate-700/50 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Dataset Statistics</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center pb-3 border-b border-slate-700/30">
                <span className="text-muted-foreground">Emotions Classes</span>
                <span className="font-semibold text-cyan-400">{classes.length}</span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-slate-700/30">
                <span className="text-muted-foreground">Avg Samples/Class</span>
                <span className="font-semibold text-blue-400">{Math.round(summary.avg_samples_per_class)}</span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-slate-700/30">
                <span className="text-muted-foreground">Min Samples (Minority)</span>
                <span className="font-semibold text-red-400">{summary.min_samples_per_class}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Max Samples (Majority)</span>
                <span className="font-semibold text-green-400">{summary.max_samples_per_class}</span>
              </div>
            </div>

            {summary.has_imbalance && (
              <div className="mt-6 p-4 bg-orange-900/20 border border-orange-700/50 rounded-lg">
                <p className="text-orange-300 text-sm font-medium mb-2">⚠️ Class Imbalance Detected</p>
                <p className="text-xs text-muted-foreground">
                  Consider using class weighting, data augmentation, or oversampling for minority classes during model training.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Detailed Table */}
        <div className="bg-gradient-to-br from-slate-900/50 to-slate-900/20 border border-slate-700/50 rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-700/50">
            <h2 className="text-xl font-semibold">Per-Class Breakdown</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-700/50 bg-slate-900/30">
                  <th className="px-6 py-3 text-left text-sm font-semibold text-muted-foreground">Emotion</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-muted-foreground">Training</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-muted-foreground">Testing</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-muted-foreground">Total</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-muted-foreground">Train %</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-muted-foreground">Test %</th>
                </tr>
              </thead>
              <tbody>
                {classes.map((cls: any, idx: number) => (
                  <tr key={idx} className="border-b border-slate-700/30 hover:bg-slate-900/30 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: EMOTION_COLORS[cls.emotion] || "#94a3b8" }}
                        ></div>
                        <span className="font-medium">{cls.emotion}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right text-blue-400">{cls.training.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right text-purple-400">{cls.testing.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right font-semibold text-cyan-400">{cls.total.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right text-muted-foreground">{cls.train_percentage}%</td>
                    <td className="px-6 py-4 text-right text-muted-foreground">{cls.test_percentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-8 p-6 bg-gradient-to-br from-blue-900/20 to-blue-900/10 border border-blue-700/50 rounded-lg">
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-blue-400">💡 Dataset Quality: </span>
            My dataset contains {summary.grand_total?.toLocaleString()} samples across {classes.length} emotion classes
            with a train/test split of {summary.train_percentage}%/{summary.test_percentage}%. 
            {summary.has_imbalance 
              ? ` The ${summary.imbalance_ratio}x class imbalance ratio indicates minority classes (like ${
                  classes.find((c: any) => c.total === summary.min_samples_per_class)?.emotion
                }) may need special handling.`
              : ' Class distribution is well-balanced.'}
          </p>
        </div>
      </div>
    </div>
  );
}
