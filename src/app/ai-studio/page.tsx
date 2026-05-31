"use client";

import { useState, useRef, useCallback, Suspense, lazy } from "react";
import {
  Upload,
  Sparkles,
  Box,
  CheckCircle2,
  ChevronLeft,
  AlertTriangle,
  Download,
  RotateCcw,
  Cpu,
  Zap,
  Server,
} from "lucide-react";
import Link from "next/link";

const GeneratedModelViewer = lazy(
  () => import("@/components/GeneratedModelViewer")
);

/* ─── Status types ─────────────────────────────────────────── */
type Status = "idle" | "uploading" | "processing" | "success" | "error";

/* ─── Helper: format bytes ─────────────────────────────────── */
function fmtBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1048576) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1048576).toFixed(1)} MB`;
}

export default function AIStudioPage() {
  const [status, setStatus] = useState<Status>("idle");
  const [preview, setPreview] = useState<string | null>(null);
  const [modelUrl, setModelUrl] = useState<string | null>(null);
  const [modelFormat, setModelFormat] = useState<"glb" | "obj">("glb");
  const [errorMsg, setErrorMsg] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [modelSize, setModelSize] = useState(0);
  const [source, setSource] = useState("");
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  /* ─── Timer helper ───────────────────────────────────────── */
  const startTimer = useCallback(() => {
    setElapsed(0);
    timerRef.current = setInterval(() => setElapsed((t) => t + 1), 1000);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  }, []);

  /* ─── Handle file upload + generate ──────────────────────── */
  const handleFile = async (file: File) => {
    // Show preview
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(file);

    setStatus("uploading");
    setModelUrl(null);
    setErrorMsg("");
    startTimer();

    try {
      const formData = new FormData();
      formData.append("file", file);

      setStatus("processing");

      const res = await fetch("/api/generate", {
        method: "POST",
        body: formData,
      });

      stopTimer();

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Unknown error" }));
        throw new Error(err.error || `Server error ${res.status}`);
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const format = (res.headers.get("X-Model-Format") || "glb") as
        | "glb"
        | "obj";
      const src = res.headers.get("X-Source") || "unknown";

      setModelUrl(url);
      setModelFormat(format);
      setModelSize(blob.size);
      setSource(src);
      setStatus("success");
    } catch (err: any) {
      stopTimer();
      setStatus("error");
      setErrorMsg(err.message || "Generation failed");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const reset = () => {
    setStatus("idle");
    setPreview(null);
    setModelUrl(null);
    setErrorMsg("");
    setElapsed(0);
    setModelSize(0);
    stopTimer();
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {/* ─── Header ─────────────────────────────────────────── */}
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm font-bold text-gray-400 hover:text-white mb-5 transition-colors"
      >
        <ChevronLeft size={16} /> Back to Menu
      </Link>

      <div className="mb-6">
        <h1 className="text-3xl sm:text-4xl font-black mb-2 flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: "rgba(59,130,246,0.15)" }}
          >
            <Cpu size={22} className="text-blue-400" />
          </div>
          3D AI Studio
        </h1>
        <p className="text-sm" style={{ color: "#9A6060" }}>
          Powered by{" "}
          <span className="text-blue-400 font-bold">Stability AI SF3D</span> — Upload a
          food photo and the cloud AI generates a high-quality 3D model in seconds
        </p>
      </div>

      {/* ─── Cloud status badge ────────────────────────────── */}
      <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs w-fit bg-green-500/10 border border-green-500/20">
        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
        <span className="text-green-500 font-bold">Cloud API Connected (Stability AI)</span>
      </div>


      {/* ─── Main grid ──────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-5">
        {/* ── Left: Upload ──────────────────────────────────── */}
        <div className="flex flex-col gap-4">
          {/* Preview */}
          {preview && status !== "idle" && (
            <div
              className="rounded-2xl overflow-hidden border animate-fade-in"
              style={{
                borderColor: "rgba(59,130,246,0.2)",
                background: "#110707",
              }}
            >
              <div className="p-3 border-b border-white/5 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                <span className="text-xs font-bold text-blue-400 uppercase tracking-wider">
                  Input Image
                </span>
              </div>
              <div className="p-3 flex justify-center">
                <img
                  src={preview}
                  alt="Food input"
                  className="max-h-48 rounded-xl object-contain"
                />
              </div>
            </div>
          )}

          {/* Upload zone */}
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            className="border-2 border-dashed rounded-3xl p-8 flex flex-col items-center justify-center text-center transition-all relative overflow-hidden"
            style={{
              borderColor:
                status === "idle"
                  ? "rgba(59,130,246,0.3)"
                  : status === "error"
                    ? "rgba(239,68,68,0.3)"
                    : status === "success"
                      ? "rgba(34,197,94,0.3)"
                      : "rgba(59,130,246,0.3)",
              background: "rgba(255,255,255,0.02)",
              minHeight: 280,
            }}
          >
            {/* IDLE */}
            {status === "idle" && (
              <>
                <div className="w-20 h-20 rounded-full bg-blue-500/15 text-blue-400 flex items-center justify-center mb-5">
                  <Upload size={36} />
                </div>
                <p className="font-bold text-white text-lg mb-1">
                  Upload Food Image
                </p>
                <p className="text-sm text-gray-500 mb-6 max-w-xs">
                  Drop a photo of any food item and Stability AI will generate a
                  high-quality 3D model for your menu
                </p>
                <input
                  ref={inputRef}
                  type="file"
                  accept="image/*"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  onChange={handleFileChange}
                />
                <button className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-8 rounded-full transition-colors pointer-events-none text-sm">
                  Select Photo
                </button>
                <p className="text-xs text-gray-600 mt-4">
                  Supports PNG, JPG, WebP
                </p>
              </>
            )}

            {/* PROCESSING */}
            {(status === "uploading" || status === "processing") && (
              <div className="flex flex-col items-center w-full max-w-sm animate-fade-in">
                <div className="relative mb-6">
                  <div className="w-20 h-20 rounded-full border-4 border-blue-500/20 border-t-blue-500 animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Zap size={24} className="text-blue-400" />
                  </div>
                </div>

                <p className="font-bold text-white text-lg mb-1">
                  {status === "uploading"
                    ? "Sending to Cloud API..."
                    : "Generating 3D Model..."}
                </p>

                <p className="text-sm text-blue-400 font-mono mb-1">
                  {elapsed}s elapsed
                </p>

                <p className="text-xs text-gray-500 mb-6">
                  {status === "processing"
                    ? "Stability AI is analyzing the image and reconstructing a high-resolution 3D mesh in the cloud..."
                    : "Uploading image to secure cloud server..."}
                </p>

                {/* Progress indicators */}
                <div className="w-full space-y-2">
                  {[
                    {
                      label: "Secure Upload",
                      done: status === "processing",
                      active: status === "uploading",
                    },
                    {
                      label: "AI Preprocessing",
                      done: status === "processing" && elapsed > 5,
                      active: status === "processing" && elapsed <= 5,
                    },
                    {
                      label: "Neural Cloud Reconstruction",
                      done: status === "processing" && elapsed > 30,
                      active: status === "processing" && elapsed > 5,
                    },
                    {
                      label: "GLB Asset Finalization",
                      done: false,
                      active: status === "processing" && elapsed > 30,
                    },
                  ].map((step, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div
                        className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                        style={{
                          background: step.done
                            ? "rgba(34,197,94,0.2)"
                            : step.active
                              ? "rgba(59,130,246,0.2)"
                              : "rgba(255,255,255,0.05)",
                          border: `1px solid ${step.done ? "rgba(34,197,94,0.4)" : step.active ? "rgba(59,130,246,0.4)" : "rgba(255,255,255,0.1)"}`,
                        }}
                      >
                        {step.done && (
                          <CheckCircle2 size={12} className="text-green-400" />
                        )}
                        {step.active && !step.done && (
                          <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                        )}
                      </div>
                      <span
                        className="text-xs font-semibold"
                        style={{
                          color: step.done
                            ? "#22C55E"
                            : step.active
                              ? "#60A5FA"
                              : "#555",
                        }}
                      >
                        {step.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SUCCESS */}
            {status === "success" && (
              <div className="flex flex-col items-center animate-fade-in z-20">
                <div className="w-20 h-20 rounded-full bg-green-500/15 text-green-400 flex items-center justify-center mb-5">
                  <CheckCircle2 size={36} />
                </div>
                <p className="font-bold text-white text-xl mb-1">
                  3D Model Generated!
                </p>
                <p className="text-sm text-gray-400 mb-2">
                  Generated in {elapsed}s · {fmtBytes(modelSize)} ·{" "}
                  {modelFormat.toUpperCase()}
                </p>
                <p className="text-xs text-gray-500 mb-6">
                  Source: Stability AI Cloud
                </p>

                <div className="flex gap-3">
                  {modelUrl && (
                    <a
                      href={modelUrl}
                      download={`food_model.${modelFormat}`}
                      className="flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white font-bold py-2.5 px-5 rounded-full transition-colors text-sm"
                    >
                      <Download size={16} /> Download .{modelFormat.toUpperCase()}
                    </a>
                  )}
                  <button
                    onClick={reset}
                    className="flex items-center gap-2 border border-gray-600 text-white font-bold py-2.5 px-5 rounded-full transition-colors hover:bg-white/5 text-sm"
                  >
                    <RotateCcw size={16} /> New Model
                  </button>
                </div>
              </div>
            )}

            {/* ERROR */}
            {status === "error" && (
              <div className="flex flex-col items-center animate-fade-in z-20 max-w-sm">
                <div className="w-20 h-20 rounded-full bg-red-500/15 text-red-400 flex items-center justify-center mb-5">
                  <AlertTriangle size={36} />
                </div>
                <p className="font-bold text-white text-xl mb-2">
                  Generation Failed
                </p>
                <pre className="text-xs text-red-300 mb-6 px-4 font-mono text-center whitespace-pre-wrap break-words bg-red-500/5 rounded-xl p-3 border border-red-500/10 max-h-40 overflow-y-auto w-full">
                  {errorMsg}
                </pre>
                <button
                  onClick={reset}
                  className="flex items-center gap-2 border border-red-500/20 text-red-400 font-bold py-2.5 px-5 rounded-full transition-colors hover:bg-red-500/10 text-sm"
                >
                  <RotateCcw size={16} /> Try Again
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ── Right: 3D Viewer ──────────────────────────────── */}
        <div
          className="rounded-3xl border overflow-hidden flex flex-col"
          style={{
            borderColor:
              status === "success"
                ? "rgba(255,215,0,0.2)"
                : "rgba(255,255,255,0.06)",
            background: "#110707",
            minHeight: 500,
          }}
        >
          {/* Viewer header */}
          <div className="p-4 border-b border-white/5 flex items-center justify-between">
            <span className="font-bold text-sm tracking-wide text-yellow-500 flex items-center gap-2">
              <Sparkles size={16} /> 3D MODEL VIEWER
            </span>
            {modelUrl && (
              <span className="text-xs bg-green-500/15 text-green-400 px-3 py-1 rounded-full font-bold">
                ● Live
              </span>
            )}
          </div>

          {/* Viewer content */}
          <div className="flex-1 relative flex items-center justify-center">
            {status === "success" && modelUrl ? (
              <div className="absolute inset-0 animate-fade-in">
                <Suspense
                  fallback={
                    <div className="flex items-center justify-center h-full">
                      <div className="w-12 h-12 rounded-full border-2 border-t-transparent border-yellow-400 animate-spin" />
                    </div>
                  }
                >
                  <GeneratedModelViewer
                    modelUrl={modelUrl}
                    format={modelFormat}
                    height={500}
                  />
                </Suspense>
              </div>
            ) : (status === "uploading" || status === "processing") ? (
              <div className="text-center px-8 animate-fade-in">
                <div className="relative inline-block mb-6">
                  <div className="w-24 h-24 rounded-3xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                    <Box size={40} className="text-blue-400 animate-pulse" />
                  </div>
                  <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-white animate-ping" />
                  </div>
                </div>
                <p className="text-white font-bold text-lg mb-1">
                  Cloud Reconstruction...
                </p>
                <p className="text-xs text-gray-500 max-w-xs mx-auto">
                  Stability AI is reconstructing a high-quality 3D model in the cloud.
                  This typically takes 5-15 seconds.
                </p>
              </div>
            ) : (
              <div className="text-center opacity-50 px-8">
                <Box size={56} className="mx-auto text-gray-700 mb-4" />
                <p className="text-gray-500 font-bold mb-2">
                  Your 3D model will appear here
                </p>
                <p className="text-xs text-gray-600 max-w-xs mx-auto">
                  Upload a food image on the left to generate a professional 3D model
                  via Stability AI Cloud API.
                </p>
              </div>
            )}
          </div>

          {/* Viewer footer */}
          {status === "success" && modelUrl && (
            <div className="p-3 border-t border-white/5 text-center">
              <p className="text-xs" style={{ color: "#7A5555" }}>
                Drag to rotate · Scroll to zoom · Auto-rotating
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

