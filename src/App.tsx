import React, { useState } from "react";
import { Compass, MessageSquare, Database, BarChart3, Lock, HelpCircle, ShieldAlert } from "lucide-react";
import DeviceFrame from "./components/DeviceFrame";
import DecisionHub from "./components/DecisionHub";
import TiebreakerChat from "./components/TiebreakerChat";
import CloudStorage from "./components/CloudStorage";
import AnalyticsView from "./components/AnalyticsView";
import { Decision } from "./types";

export default function App() {
  const [activeWorkspace, setActiveWorkspace] = useState<"hub" | "chat" | "drive" | "analytics">("hub");
  const [activeBoardTitle, setActiveBoardTitle] = useState<string>("Renting Home vs Buying");

  const sidebarItems = [
    { id: "hub", label: "Decision Hub", icon: Compass, badge: null },
    { id: "chat", label: "Tiebreaker Chat", icon: MessageSquare, badge: "2" },
    { id: "drive", label: "Secure Drive", icon: Database, badge: null },
    { id: "analytics", label: "Analytics", icon: BarChart3, badge: null }
  ] as const;

  const handleSelectedDecisionChange = (decision: Decision) => {
    setActiveBoardTitle(decision.title);
  };

  return (
    <DeviceFrame>
      <div className="flex-1 flex overflow-hidden h-full text-slate-100 bg-slate-950 font-sans">
        
        {/* Left Side App Navigation Rail */}
        <aside className="w-16 sm:w-60 border-r border-slate-800 bg-slate-900/40 flex flex-col justify-between items-center sm:items-stretch py-4 shrink-0 transition-all">
          <div className="space-y-6 w-full">
            
            {/* Desktop Brand Header */}
            <div className="hidden sm:flex items-center gap-2.5 px-4 pb-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-sm text-white shadow-md shadow-indigo-900/20">
                TB
              </div>
              <div>
                <h2 className="text-xs font-bold leading-none text-slate-200">The Tiebreaker</h2>
                <span className="text-[9px] text-slate-500 font-mono">v1.4 Encrypted Engine</span>
              </div>
            </div>

            {/* Navigation links list */}
            <nav className="space-y-1 px-2 w-full">
              {sidebarItems.map((item) => {
                const isActive = activeWorkspace === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveWorkspace(item.id)}
                    className={`w-full flex items-center justify-center sm:justify-start gap-3.5 px-3 py-2.5 rounded-xl transition-all cursor-pointer font-bold uppercase tracking-wider text-2xs ${
                      isActive
                        ? "bg-indigo-600/10 text-indigo-400 border border-indigo-500/10"
                        : "text-slate-400 hover:bg-slate-850 hover:text-slate-200 border border-transparent"
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    <span className="hidden sm:inline-block truncate">{item.label}</span>
                    {item.badge && (
                      <span className="hidden sm:inline-block ml-auto px-1.5 py-0.5 bg-indigo-600 text-white font-mono rounded text-[9px] leading-none shrink-0 font-bold">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Quick status bottom drawer */}
          <div className="px-3 w-full space-y-3">
            <div className="hidden sm:block border-t border-slate-800/80 pt-4 px-2 space-y-1 text-slate-500">
              <div className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                <span className="text-[9px] font-bold font-mono tracking-wide uppercase">Core Node Ready</span>
              </div>
              <p className="text-[9px]">Server: UTC 07:46</p>
            </div>
            
            <div className="flex items-center justify-center sm:justify-start gap-2.5 px-2 text-slate-450 text-xs">
              <Lock className="w-4.5 h-4.5 text-indigo-500 shrink-0 stroke-1.5" />
              <span className="hidden sm:inline text-[10px] text-slate-400 font-semibold truncate leading-none">Security Sealed</span>
            </div>
          </div>
        </aside>

        {/* Primary Screen Container Area */}
        <main className="flex-1 flex flex-col overflow-hidden bg-slate-950/20">
          
          {/* Main workspace panels mount */}
          <div className="flex-1 overflow-hidden relative">
            {activeWorkspace === "hub" && (
              <DecisionHub onSelectedDecisionChange={handleSelectedDecisionChange} />
            )}
            {activeWorkspace === "chat" && (
              <TiebreakerChat />
            )}
            {activeWorkspace === "drive" && (
              <CloudStorage />
            )}
            {activeWorkspace === "analytics" && (
              <AnalyticsView />
            )}
          </div>

        </main>

      </div>
    </DeviceFrame>
  );
}
