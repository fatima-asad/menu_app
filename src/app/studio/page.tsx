"use client";

import { useState } from "react";
import { Upload, Sparkles, Box, CheckCircle2, ChevronLeft } from "lucide-react";
import Link from "next/link";

export default function AIStudioPage() {
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<"idle" | "uploading" | "processing" | "success">("idle");
  const [progress, setProgress] = useState(0);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setImageFiles(Array.from(e.target.files));
      simulateProcessing();
    }
  };

  const simulateProcessing = () => {
    setStatus("uploading");
    setProgress(0);
    
    // Simulate upload
    const uploadInterval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(uploadInterval);
          setStatus("processing");
          setProgress(0);
          
          // Simulate AI modeling
          const prepInterval = setInterval(() => {
             setProgress((p2) => {
               if (p2 >= 100) {
                 clearInterval(prepInterval);
                 setStatus("success");
                 return 100;
               }
               return p2 + Math.floor(Math.random() * 15);
             });
          }, 300);
          return 100;
        }
        return p + 25;
      });
    }, 200);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link href="/" className="inline-flex items-center gap-1 text-sm font-bold text-gray-400 hover:text-white mb-6">
        <ChevronLeft size={16} /> Back to Menu
      </Link>
      
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-black mb-2 flex items-center gap-3">
          <Cpu className="text-blue-500" /> AI 3D Generation Studio
        </h1>
        <p className="text-gray-400 text-sm">
          Upload any food image and let our AI generate a highly detailed 3D model for your AR Menu.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Upload Section */}
        <div 
          className="border-2 border-dashed rounded-3xl p-8 flex flex-col items-center justify-center text-center transition-all relative overflow-hidden"
          style={{ 
            borderColor: status === "idle" ? "rgba(59, 130, 246, 0.4)" : "rgba(34, 197, 94, 0.4)",
            background: "rgba(255,255,255,0.03)",
            minHeight: 300
          }}
        >
          {status === "idle" && (
            <>
              <div className="w-16 h-16 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center mb-4">
                <Upload size={32} />
              </div>
              <p className="font-bold text-white mb-1">Drag & Drop Food Image</p>
              <p className="text-sm text-gray-400 mb-6">or click to browse from your device</p>
              <input 
                type="file" 
                accept="image/*" 
                multiple
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                onChange={handleFileChange}
              />
              <button className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-6 rounded-full transition-colors">
                Select Photo
              </button>
            </>
          )}

          {(status === "uploading" || status === "processing") && (
            <div className="flex flex-col items-center w-full max-w-xs">
              <div className="w-16 h-16 rounded-full border-4 border-blue-500/30 border-t-blue-500 animate-spin mb-6" />
              <p className="font-bold text-white mb-2 text-lg">
                {status === "uploading" ? "Uploading Image..." : "Generating 3D Mesh..."}
              </p>
              <p className="text-sm text-blue-400 mb-6 font-mono animate-pulse">
                {status === "processing" ? "Running MenuVerse-3D-V2.1..." : ""}
              </p>
              <div className="w-full bg-gray-800 rounded-full h-2.5 overflow-hidden">
                <div 
                  className="bg-blue-500 h-2.5 rounded-full transition-all duration-300 ease-out" 
                  style={{ width: `${progress}%` }} 
                />
              </div>
            </div>
          )}

          {status === "success" && (
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center mb-4">
                <CheckCircle2 size={32} />
              </div>
              <p className="font-bold text-white text-xl mb-2">Generation Complete!</p>
              <p className="text-sm text-gray-400 mb-6 px-4">
                We've successfully generated the 3D model and added it to your live menu queue!
              </p>
              <button 
                onClick={() => { setStatus("idle"); setImageFiles([]); }}
                className="border border-gray-600 text-white font-bold py-2 px-6 rounded-full transition-colors hover:bg-white/5"
              >
                Generate Another
              </button>
            </div>
          )}
        </div>

        {/* 3D Preview Section */}
        <div className="rounded-3xl border border-yellow-500/20 overflow-hidden flex flex-col" style={{ background: "#110707" }}>
          <div className="p-4 border-b border-white/5 flex items-center justify-between">
            <span className="font-bold text-sm tracking-wide text-yellow-500 flex items-center gap-2">
              <Sparkles size={16} /> LIVE PREVIEW
            </span>
          </div>
          
          <div className="flex-1 relative flex items-center justify-center min-h-[300px]">
            {status === "success" ? (
              // In a real app we'd load the model viewer here, but for prototyping we show a cool success message
              <div className="text-center animate-fade-in p-6">
                <Box size={48} className="mx-auto text-yellow-500 mb-4 animate-bounce" />
                <p className="text-white font-bold text-lg mb-2">Model Rendered Successfully</p>
                <p className="text-gray-400 text-sm">
                  Placeholder 3D models have been linked in your AR Viewer to demonstrate this flow. 
                  Head to the Menu to view them in AR!
                </p>
              </div>
            ) : (
              <div className="text-center opacity-50">
                <Box size={48} className="mx-auto text-gray-600 mb-4" />
                <p className="text-gray-500 font-bold">Waiting for input...</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}

function Cpu(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="16" height="16" x="4" y="4" rx="2" />
      <rect width="6" height="6" x="9" y="9" rx="1" />
      <path d="M15 2v2" />
      <path d="M15 20v2" />
      <path d="M2 15h2" />
      <path d="M2 9h2" />
      <path d="M20 15h2" />
      <path d="M20 9h2" />
      <path d="M9 2v2" />
      <path d="M9 20v2" />
    </svg>
  );
}
