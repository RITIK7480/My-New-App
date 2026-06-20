import React, { useState } from "react";
import { Laptop, Smartphone, Tablet, Terminal } from "lucide-react";

interface DeviceFrameProps {
  children: React.ReactNode;
}

export default function DeviceFrame({ children }: DeviceFrameProps) {
  const [device, setDevice] = useState<"web" | "ios" | "android">("web");

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 font-sans">
      {/* Device Toggle Controls Header */}
      <div className="bg-slate-950 border-b border-slate-800 py-3 px-6 flex flex-wrap justify-between items-center gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-900/30">
            TB
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-wide text-white">THE TIEBREAKER</h1>
            <p className="text-xs text-indigo-400 font-mono">Cross-Platform Sandbox</p>
          </div>
        </div>

        {/* Display Selector */}
        <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 shadow-inner">
          <button
            onClick={() => setDevice("web")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              device === "web"
                ? "bg-indigo-600 text-white shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Laptop className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Desktop Web</span>
          </button>
          <button
            onClick={() => setDevice("ios")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              device === "ios"
                ? "bg-indigo-600 text-white shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>iOS Mobile</span>
          </button>
          <button
            onClick={() => setDevice("android")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              device === "android"
                ? "bg-indigo-600 text-white shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Tablet className="w-3.5 h-3.5" />
            <span>Android Mobile</span>
          </button>
        </div>

        {/* Environment Indicators */}
        <div className="hidden lg:flex items-center gap-3 text-xs text-indigo-300 font-mono bg-slate-900/50 px-3 py-1.5 rounded-lg border border-slate-800">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>E2E ENCRYPTED PROXY ACTIVE</span>
        </div>
      </div>

      {/* Main Container Sandbox */}
      <div className="flex-1 overflow-auto bg-slate-950 flex items-center justify-center p-2 sm:p-4 md:p-6">
        {device === "web" ? (
          /* Web Interface Wrapper */
          <div className="w-full h-full max-w-[1500px] bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl flex flex-col">
            {children}
          </div>
        ) : device === "ios" ? (
          /* iOS Hardware Template */
          <div className="w-[380px] h-[780px] bg-black rounded-[50px] border-[12px] border-slate-800 shadow-[0_0_50px_rgba(0,0,0,0.8)] relative flex flex-col overflow-hidden shrink-0">
            {/* Dynamic Island Notch */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-6 bg-black rounded-full z-50 flex items-center justify-between px-3">
              <div className="w-2.5 h-2.5 rounded-full bg-slate-900"></div>
              <div className="w-1.5 h-1.5 rounded-full bg-blue-900/45"></div>
            </div>

            {/* iOS Top Bar info */}
            <div className="h-10 bg-slate-900 text-[10px] font-semibold text-slate-300 px-6 pt-3 flex justify-between items-center z-40 relative">
              <span>9:41</span>
              <div className="flex items-center gap-1.5">
                <span className="tracking-widest">5G</span>
                <span className="w-4 h-2.5 border border-slate-400 rounded-sm inline-block p-px relative">
                  <span className="absolute top-[2px] right-px bottom-[2px] left-px bg-slate-300 rounded-2xs"></span>
                </span>
              </div>
            </div>

            {/* Interactive Screen viewport */}
            <div className="flex-1 bg-slate-900 text-slate-100 overflow-auto flex flex-col relative">
              {children}
            </div>

            {/* iOS Home Indicator Bar */}
            <div className="h-6 bg-slate-900 flex justify-center items-center pb-2 z-40 relative">
              <div className="w-32 h-1 bg-white/60 rounded-full"></div>
            </div>
          </div>
        ) : (
          /* Android Hardware Template */
          <div className="w-[385px] h-[775px] bg-slate-950 rounded-[35px] border-[8px] border-slate-700 shadow-[0_0_40px_rgba(0,0,0,0.85)] relative flex flex-col overflow-hidden shrink-0">
            {/* Simple Camera Hole */}
            <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-4.5 h-4.5 rounded-full bg-black z-50 flex items-center justify-center border border-slate-800 text-2xs text-blue-500 font-bold">
              •
            </div>

            {/* Android Top Status bar */}
            <div className="h-9 bg-slate-900 text-[10px] font-mono text-slate-400 px-5 pt-2 flex justify-between items-center z-40 relative border-b border-slate-800/40">
              <span>UTC 07:46</span>
              <div className="flex items-center gap-1.5">
                <span>VOLTE</span>
                <span>89%</span>
              </div>
            </div>

            {/* Interactive screen viewport */}
            <div className="flex-1 bg-slate-900 text-slate-100 overflow-auto flex flex-col relative">
              {children}
            </div>

            {/* Android Soft Nav panel */}
            <div className="h-8 bg-slate-900 flex justify-around items-center px-10 pb-0.5 z-40 relative border-t border-slate-800/20">
              <div className="w-3.5 h-3.5 border-2 border-slate-400 rounded-sm"></div>
              <div className="w-3.5 h-3.5 border-2 border-slate-400 rounded-full"></div>
              <div className="text-slate-400 text-xs font-black select-none">◀</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
