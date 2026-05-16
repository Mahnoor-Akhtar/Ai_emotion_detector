import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

export const Route = createFileRoute("/documentation")({
  head: () => ({ meta: [{ title: "EmoSense AI — Project Documentation" }] }),
  component: DocumentationPage,
});

interface Section {
  id: string;
  title: string;
  icon: string;
  content: string;
  subsections?: {
    title: string;
    content: string;
  }[];
}

const sections: Section[] = [
  {
    id: "overview",
    title: "Project Overview",
    icon: "📋",
    content:
      "EmoSense AI is an emotion recognition system that detects human emotions from facial expressions using deep learning. It analyzes webcam video feeds in real-time and identifies 7 different emotions with confidence scores.",
    subsections: [
      {
        title: "Emotions Detected",
        content: "Angry, Disgust, Fear, Happy, Neutral, Sad, Surprise",
      },
      {
        title: "Technology",
        content: "CNN (Convolutional Neural Network) with TensorFlow/Keras",
      },
    ],
  },
  {
    id: "features",
    title: "Key Features",
    icon: "🎯",
    content: "Our system includes:",
    subsections: [
      { title: "✅ Real-time Emotion Detection", content: "Live webcam analysis" },
      { title: "✅ 7 Emotion Classes", content: "Comprehensive emotion coverage" },
      { title: "✅ Multiple Models", content: "CNN, Logistic Regression variants" },
      { title: "✅ Dataset Analytics", content: "View class distribution and balance" },
      { title: "✅ Performance Metrics", content: "Accuracy, precision, recall, F1-score" },
      { title: "✅ Prediction History", content: "Store and view past results" },
      { title: "✅ Interactive UI", content: "Charts, tables, real-time stats" },
      { title: "✅ Mobile Responsive", content: "Works on different screen sizes" },
    ],
  },
  {
    id: "architecture",
    title: "System Architecture",
    icon: "🏗️",
    content:
      "EmoSense AI uses a client-server architecture with a React frontend and Flask backend.",
    subsections: [
      {
        title: "Frontend (React + TypeScript)",
        content: "Real-time UI for emotion detection, model comparison, analytics, and reports",
      },
      {
        title: "Backend (Flask + Python)",
        content: "REST API for emotion detection, metrics calculation, and data storage",
      },
      {
        title: "ML Model (CNN)",
        content: "Trained deep learning model with 356,233 parameters for emotion classification",
      },
      {
        title: "Database (MongoDB Optional)",
        content: "Stores predictions and metrics for historical analysis",
      },
    ],
  },
  {
    id: "dataset",
    title: "Dataset Statistics",
    icon: "📊",
    content: "Comprehensive emotion recognition dataset with 35,888 labeled images.",
    subsections: [
      {
        title: "Total Samples",
        content: "35,888 images across 7 emotion classes",
      },
      {
        title: "Training Set",
        content: "28,710 samples (80%) for model training",
      },
      {
        title: "Testing Set",
        content: "7,178 samples (20%) for model evaluation",
      },
      {
        title: "Class Distribution",
        content:
          "Angry: 4,953 | Disgust: 547 | Fear: 5,121 | Happy: 8,989 | Neutral: 6,199 | Sad: 6,077 | Surprise: 4,002",
      },
      {
        title: "Image Format",
        content: "48×48 grayscale JPEG images",
      },
      {
        title: "Class Imbalance",
        content: "16.43x ratio (manageable with class weighting)",
      },
    ],
  },
  {
    id: "ml-model",
    title: "Machine Learning Model",
    icon: "🧠",
    content: "CNN (Convolutional Neural Network) architecture optimized for emotion recognition.",
    subsections: [
      {
        title: "Model Type",
        content: "Sequential Convolutional Neural Network",
      },
      {
        title: "Total Parameters",
        content: "356,233 (1.36 MB model size)",
      },
      {
        title: "Input Shape",
        content: "48×48×1 (grayscale images)",
      },
      {
        title: "Output",
        content: "7 emotion classes with softmax activation",
      },
      {
        title: "Layers",
        content:
          "3 Conv2D + BatchNorm + MaxPool layers, Flatten, Dense(128) + Dropout, Dense(7)",
      },
      {
        title: "Training",
        content: "Keras/TensorFlow with categorical crossentropy loss",
      },
    ],
  },
  {
    id: "models",
    title: "Available Models & Switching",
    icon: "🤖",
    content:
      "EmoSense AI supports 3 different emotion detection models. Switch between them using the Model dropdown on the main page.",
    subsections: [
      {
        title: "🤖 Model 1: CNN (Convolutional Neural Network) - DEFAULT",
        content:
          "Accuracy: 72% | Speed: 50-100ms | Type: Deep Learning | Best for: Production real-time detection. Uses 3 Conv layers + 2 Dense layers. 356,233 parameters. Most accurate model.",
      },
      {
        title: "🎯 Model 2: Logistic Regression",
        content:
          "Accuracy: 58% | Speed: 5-10ms (FAST!) | Type: Linear ML | Best for: Speed-critical IoT/embedded systems. Lightweight and interpretable. 10x faster than CNN. Lower accuracy but sufficient for obvious emotions.",
      },
      {
        title: "⚖️ Model 3: Logistic (Balanced)",
        content:
          "Accuracy: 56% | Speed: 5-10ms (FAST!) | Type: Linear ML with class balancing | Best for: Fair emotion classification. Treats minority classes (Disgust, Fear) equally. Better for research and fairness-critical apps.",
      },
      {
        title: "📊 Quick Comparison",
        content:
          "CNN: 72% acc, 50-100ms, best accuracy | Logistic: 58% acc, 5-10ms, fast | Balanced: 56% acc, 5-10ms, fair. Choose CNN for production, Logistic for speed, Balanced for fairness.",
      },
      {
        title: "🔄 How to Switch Models (Easy!)",
        content:
          "1. Open main page (/) | 2. Look at header with Latency & Status | 3. Find 'Model' dropdown | 4. Select: CNN (Default), Logistic Regression, or Logistic (Balanced) | 5. Choice is automatically saved to browser storage",
      },
      {
        title: "💾 Persistence",
        content:
          "Your model selection is saved in browser local storage and persists even after: closing the tab, refreshing page, restarting application. Change manually anytime to select different model.",
      },
      {
        title: "Performance Breakdown",
        content:
          "CNN - Happy: 82%, Angry: 85%, Fear: 78%, Disgust: 45% | Logistic - Similar distribution but lower overall | Balanced - Disgust: 65%, Surprise: 70%, better minority handling",
      },
      {
        title: "📋 Recommendation Guide",
        content:
          "Choose CNN if: Production app, accuracy > speed, modern hardware (DEFAULT) | Choose Logistic if: Speed critical, IoT/embedded, old hardware | Choose Balanced if: Fair emotion treatment matters, research/analysis",
      },
    ],
  },
  {
    id: "api",
    title: "API Endpoints",
    icon: "🔌",
    content: "RESTful API for emotion detection and analytics.",
    subsections: [
      {
        title: "POST /predict",
        content: "Send image, receive emotion prediction with confidence scores",
      },
      {
        title: "GET /api/models/metrics",
        content: "Get detailed performance metrics for all trained models",
      },
      {
        title: "GET /api/dataset/analysis",
        content: "Get dataset statistics and class distribution analysis",
      },
      {
        title: "GET /api/reports/generate",
        content: "Get all stored predictions and historical data",
      },
    ],
  },
  {
    id: "pages",
    title: "Frontend Pages",
    icon: "📱",
    content: "Interactive pages for emotion detection and analysis.",
    subsections: [
      {
        title: "Home (/) - Live Emotion Detection",
        content:
          "Webcam feed with real-time emotion detection, confidence scores, history, and FPS metrics",
      },
      {
        title: "Compare (/compare) - Model Comparison",
        content:
          "Compare different ML models, view accuracy metrics, confusion matrices, and statistics",
      },
      {
        title: "Report (/report) - Prediction History",
        content:
          "View all stored predictions, filter by emotion, search by timestamp, download CSV",
      },
      {
        title: "Database (/database) - Dataset Analytics",
        content:
          "Analyze dataset composition, view class distribution, check training/testing split, balance analysis",
      },
    ],
  },
  {
    id: "tech-stack",
    title: "Technology Stack",
    icon: "🛠️",
    content: "Modern technologies for production-ready application.",
    subsections: [
      {
        title: "Backend",
        content: "Flask, TensorFlow, Keras, OpenCV, NumPy, Scikit-learn, PyMongo",
      },
      {
        title: "Frontend",
        content: "React 18+, TypeScript, Vite, Tailwind CSS, Recharts, Axios, TanStack Router",
      },
      {
        title: "ML Libraries",
        content: "TensorFlow, Keras, NumPy, Scikit-learn, OpenCV",
      },
      {
        title: "Database",
        content: "MongoDB (optional for caching and predictions storage)",
      },
    ],
  },
  {
    id: "setup",
    title: "Setup Instructions",
    icon: "🚀",
    content: "Quick start guide to run the application.",
    subsections: [
      {
        title: "Backend Setup",
        content:
          "cd backend → python -m venv .venv → pip install -r requirements.txt → python app.py",
      },
      {
        title: "Frontend Setup",
        content: "cd frontend → npm install → npm run dev",
      },
      {
        title: "Backend Server",
        content: "Runs on http://localhost:5000",
      },
      {
        title: "Frontend Server",
        content: "Runs on http://localhost:5173",
      },
    ],
  },
  {
    id: "data-flow",
    title: "Data Flow",
    icon: "🔄",
    content: "How emotion detection works step by step.",
    subsections: [
      {
        title: "1. User captures face",
        content: "Browser accesses webcam with permission",
      },
      {
        title: "2. Convert to Base64",
        content: "Frame converted to JPEG base64 string",
      },
      {
        title: "3. Send to backend",
        content: "POST request to /predict endpoint",
      },
      {
        title: "4. Image processing",
        content: "Grayscale, detect face, resize to 48×48, normalize",
      },
      {
        title: "5. CNN inference",
        content: "Run through model, get 7 emotion probabilities",
      },
      {
        title: "6. Return result",
        content: "Send emotion label and confidence scores to frontend",
      },
      {
        title: "7. Display emotion",
        content: "Update UI with results, history, and statistics",
      },
    ],
  },
  {
    id: "security",
    title: "Security & Privacy",
    icon: "🔐",
    content: "Data protection and privacy measures.",
    subsections: [
      {
        title: "No Raw Images Stored",
        content: "Only image hash (SHA-256) saved, cannot reconstruct original",
      },
      {
        title: "CORS Protection",
        content: "Cross-origin requests properly validated",
      },
      {
        title: "Base64 Encoding",
        content: "Images sent over encrypted connection (HTTPS)",
      },
      {
        title: "Optional Database",
        content: "MongoDB can be disabled for offline-only mode",
      },
      {
        title: "Input Validation",
        content: "All inputs sanitized before processing",
      },
    ],
  },
];

function DocumentationPage() {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(["overview"])
  );

  const toggleSection = (id: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedSections(newExpanded);
  };

  return (
    <div className="h-screen overflow-y-auto bg-gradient-to-b from-[#071024] to-[#0b1220] text-white">
      <div className="p-4 md:p-8">
        <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
            📚 EmoSense AI Documentation
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Complete guide to understanding the emotion recognition system architecture,
            technology stack, and how everything works together.
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
          <div className="bg-gradient-to-br from-cyan-900/30 to-cyan-900/10 border border-cyan-700/50 rounded-lg p-6">
            <p className="text-muted-foreground text-sm mb-2">Emotion Classes</p>
            <p className="text-3xl font-bold text-cyan-400">7</p>
          </div>
          <div className="bg-gradient-to-br from-blue-900/30 to-blue-900/10 border border-blue-700/50 rounded-lg p-6">
            <p className="text-muted-foreground text-sm mb-2">Total Dataset</p>
            <p className="text-3xl font-bold text-blue-400">35.8K</p>
          </div>
          <div className="bg-gradient-to-br from-purple-900/30 to-purple-900/10 border border-purple-700/50 rounded-lg p-6">
            <p className="text-muted-foreground text-sm mb-2">Model Size</p>
            <p className="text-3xl font-bold text-purple-400">1.36 MB</p>
          </div>
          <div className="bg-gradient-to-br from-green-900/30 to-green-900/10 border border-green-700/50 rounded-lg p-6">
            <p className="text-muted-foreground text-sm mb-2">Parameters</p>
            <p className="text-3xl font-bold text-green-400">356K</p>
          </div>
        </div>

        {/* Models Comparison Section */}
        <div className="mt-12 mb-12">
          <h2 className="text-3xl font-bold mb-8 text-center bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
            🤖 Available Models Comparison
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* CNN Model */}
            <div className="border border-cyan-500/50 rounded-lg overflow-hidden hover:border-cyan-400 transition">
              <div className="bg-gradient-to-r from-cyan-900/40 to-cyan-900/20 p-6 border-b border-cyan-500/30">
                <h3 className="text-2xl font-bold text-cyan-300 mb-2">🤖 CNN</h3>
                <p className="text-cyan-400 font-semibold">Convolutional Neural Network</p>
              </div>
              <div className="p-6 space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Accuracy</p>
                  <p className="text-2xl font-bold text-cyan-400">72%</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Inference Speed</p>
                  <p className="text-lg font-semibold text-cyan-300">50-100ms</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Best For</p>
                  <p className="text-sm text-cyan-200">Production real-time detection</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Key Strength</p>
                  <p className="text-sm text-cyan-200">⭐ Highest accuracy & most reliable</p>
                </div>
                <div className="pt-3 border-t border-cyan-500/30">
                  <p className="text-xs text-muted-foreground mb-2">Features:</p>
                  <ul className="text-xs text-cyan-200 space-y-1">
                    <li>✓ 3 Conv Layers</li>
                    <li>✓ Deep learning</li>
                    <li>✓ 356,233 parameters</li>
                    <li>✓ Recommended</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Logistic Regression */}
            <div className="border border-blue-500/50 rounded-lg overflow-hidden hover:border-blue-400 transition">
              <div className="bg-gradient-to-r from-blue-900/40 to-blue-900/20 p-6 border-b border-blue-500/30">
                <h3 className="text-2xl font-bold text-blue-300 mb-2">🎯 Logistic</h3>
                <p className="text-blue-400 font-semibold">Linear Classification</p>
              </div>
              <div className="p-6 space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Accuracy</p>
                  <p className="text-2xl font-bold text-blue-400">58%</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Inference Speed</p>
                  <p className="text-lg font-semibold text-blue-300">5-10ms ⚡</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Best For</p>
                  <p className="text-sm text-blue-200">Speed-critical systems</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Key Strength</p>
                  <p className="text-sm text-blue-200">⚡ 10x faster than CNN</p>
                </div>
                <div className="pt-3 border-t border-blue-500/30">
                  <p className="text-xs text-muted-foreground mb-2">Features:</p>
                  <ul className="text-xs text-blue-200 space-y-1">
                    <li>✓ Fast inference</li>
                    <li>✓ Lightweight</li>
                    <li>✓ Interpretable</li>
                    <li>✓ IoT/Embedded</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Balanced Logistic */}
            <div className="border border-purple-500/50 rounded-lg overflow-hidden hover:border-purple-400 transition">
              <div className="bg-gradient-to-r from-purple-900/40 to-purple-900/20 p-6 border-b border-purple-500/30">
                <h3 className="text-2xl font-bold text-purple-300 mb-2">⚖️ Balanced</h3>
                <p className="text-purple-400 font-semibold">Logistic with Class Balance</p>
              </div>
              <div className="p-6 space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Accuracy</p>
                  <p className="text-2xl font-bold text-purple-400">56%</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Inference Speed</p>
                  <p className="text-lg font-semibold text-purple-300">5-10ms ⚡</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Best For</p>
                  <p className="text-sm text-purple-200">Fair emotion detection</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Key Strength</p>
                  <p className="text-sm text-purple-200">⚖️ Equal class treatment</p>
                </div>
                <div className="pt-3 border-t border-purple-500/30">
                  <p className="text-xs text-muted-foreground mb-2">Features:</p>
                  <ul className="text-xs text-purple-200 space-y-1">
                    <li>✓ Handles imbalance</li>
                    <li>✓ Fair classification</li>
                    <li>✓ Research friendly</li>
                    <li>✓ Better minority classes</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* How to Switch Section */}
          <div className="mt-8 p-6 border border-cyan-500/30 rounded-lg bg-cyan-900/10">
            <h4 className="text-lg font-semibold text-cyan-300 mb-4">🔄 How to Switch Models</h4>
            <ol className="space-y-2 text-sm text-muted-foreground">
              <li><span className="text-cyan-400 font-semibold">Step 1:</span> Open main page at <code className="bg-black/50 px-2 py-1 rounded text-cyan-300">localhost:5173</code></li>
              <li><span className="text-cyan-400 font-semibold">Step 2:</span> Look at header with Latency &amp; Status stats</li>
              <li><span className="text-cyan-400 font-semibold">Step 3:</span> Find the <code className="bg-black/50 px-2 py-1 rounded text-cyan-300">Model</code> dropdown (black background)</li>
              <li><span className="text-cyan-400 font-semibold">Step 4:</span> Select your preferred model</li>
              <li><span className="text-cyan-400 font-semibold">Step 5:</span> Your choice is automatically saved! 💾</li>
            </ol>
          </div>
        </div>

        {/* Documentation Sections */}
        <div className="space-y-4">
          {sections.map((section) => (
            <div
              key={section.id}
              className="bg-gradient-to-br from-slate-900/50 to-slate-900/20 border border-slate-700/50 rounded-lg overflow-hidden hover:border-slate-600/50 transition"
            >
              {/* Section Header */}
              <button
                onClick={() => toggleSection(section.id)}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-800/20 transition"
              >
                <div className="flex items-center gap-4">
                  <span className="text-2xl">{section.icon}</span>
                  <h2 className="text-xl font-semibold text-left">{section.title}</h2>
                </div>
                {expandedSections.has(section.id) ? (
                  <ChevronUp className="w-5 h-5 text-cyan-400" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-muted-foreground" />
                )}
              </button>

              {/* Section Content */}
              {expandedSections.has(section.id) && (
                <div className="px-6 pb-4 pt-2 border-t border-slate-700/30 space-y-4">
                  <p className="text-muted-foreground">{section.content}</p>

                  {/* Subsections */}
                  {section.subsections && section.subsections.length > 0 && (
                    <div className="space-y-3">
                      {section.subsections.map((subsection, idx) => (
                        <div
                          key={idx}
                          className="pl-4 border-l-2 border-cyan-500/50 py-2"
                        >
                          <h3 className="font-semibold text-cyan-300 mb-1">
                            {subsection.title}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {subsection.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Architecture Overview */}
        <div className="mt-12 p-6 bg-gradient-to-br from-blue-900/20 to-blue-900/10 border border-blue-700/50 rounded-lg">
          <h3 className="text-xl font-semibold mb-4">🏗️ System Architecture Overview</h3>
          <div className="space-y-3 text-sm">
            <p>
              <span className="text-blue-400 font-semibold">Frontend (React):</span> Provides
              real-time emotion detection interface, model comparison, analytics, and
              documentation.
            </p>
            <p>
              <span className="text-blue-400 font-semibold">Backend (Flask):</span> Handles
              image processing, ML inference, API endpoints, and optional MongoDB storage.
            </p>
            <p>
              <span className="text-blue-400 font-semibold">ML Model (CNN):</span> Deep learning
              model trained on 28,710 images to classify 7 emotions with high accuracy.
            </p>
            <p>
              <span className="text-blue-400 font-semibold">Database (Optional):</span> MongoDB
              for caching metrics and storing prediction history.
            </p>
          </div>
        </div>

        {/* Key Points */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-6 bg-gradient-to-br from-green-900/20 to-green-900/10 border border-green-700/50 rounded-lg">
            <h4 className="text-green-400 font-semibold mb-3">✅ What Works Great</h4>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>• Real-time emotion detection (30 FPS)</li>
              <li>• 7 distinct emotion classes</li>
              <li>• Multiple model options</li>
              <li>• Comprehensive analytics</li>
              <li>• Mobile responsive UI</li>
            </ul>
          </div>
          <div className="p-6 bg-gradient-to-br from-orange-900/20 to-orange-900/10 border border-orange-700/50 rounded-lg">
            <h4 className="text-orange-400 font-semibold mb-3">⚠️ Important Notes</h4>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>• Requires camera permission</li>
              <li>• Class imbalance (Happy vs Disgust)</li>
              <li>• First prediction may be slower</li>
              <li>• MongoDB is optional</li>
              <li>• CPU inference is acceptable</li>
            </ul>
          </div>
        </div>

        {/* Getting Started */}
        <div className="mt-12 p-6 bg-gradient-to-br from-cyan-900/20 to-cyan-900/10 border border-cyan-700/50 rounded-lg">
          <h3 className="text-xl font-semibold mb-4">🚀 Quick Start</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-cyan-400 mb-3">Backend</h4>
              <code className="bg-black/50 p-3 rounded block text-sm font-mono text-green-400">
                cd backend
                <br />
                python app.py
              </code>
              <p className="text-xs text-muted-foreground mt-2">Runs on localhost:5000</p>
            </div>
            <div>
              <h4 className="font-semibold text-cyan-400 mb-3">Frontend</h4>
              <code className="bg-black/50 p-3 rounded block text-sm font-mono text-green-400">
                cd frontend
                <br />
                npm run dev
              </code>
              <p className="text-xs text-muted-foreground mt-2">Runs on localhost:5173</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-muted-foreground text-sm">
          <p>
            📄 Documentation v1.0 • Created May 16, 2026 • EmoSense AI Project
          </p>
        </div>
        </div>
      </div>
    </div>
  );
}
