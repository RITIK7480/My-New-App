import React, { useState } from "react";
import { BarChart3, TrendingUp, Compass, Activity, Award, ShieldAlert, CheckCircle2, ChevronRight } from "lucide-react";
import { motion } from "motion/react";

export default function AnalyticsView() {
  const [activeCategory, setActiveCategory] = useState<string>("ALL");

  // Mock static statistics
  const kpis = [
    { label: "Total Decisions Made", value: "34", desc: "Resolved using analytical pipelines", trend: "+12% MoM", icon: Compass, color: "text-indigo-400" },
    { label: "Average Confidence Level", value: "81%", desc: "Weighted model confidence factor", trend: "+4.5%", icon: TrendingUp, color: "text-amber-400" },
    { label: "Active Team Vote Consensus", value: "73%", desc: "Agreement on polling ballots", trend: "Highly Stable", icon: Activity, color: "text-emerald-400" }
  ];

  const historicalDecisions = [
    { title: "Choose New York headquarters office", category: "Business", confidence: 88, status: "Rented", resolvedDate: "June 14, 2026", result: "Manhattan Suite" },
    { title: "Refinance corporate debt structures", category: "Finance", confidence: 74, status: "Active", resolvedDate: "June 19, 2026", result: "Fixed 5% note" },
    { title: "Select main storage database layer", category: "Technology", confidence: 91, status: "Resolved", resolvedDate: "June 10, 2026", result: "Postgres + Prisma" },
    { title: "Purchase secondary family utility vehicle", category: "Life & Family", confidence: 68, status: "Resolved", resolvedDate: "June 04, 2026", result: "Used Hybrid SUV" }
  ];

  const filteredHistory = activeCategory === "ALL" 
    ? historicalDecisions 
    : historicalDecisions.filter(d => d.category === activeCategory);

  return (
    <div className="flex-1 overflow-y-auto bg-slate-950 p-6 space-y-6">
      <div>
        <h2 className="text-sm font-bold tracking-wide text-slate-200 uppercase font-mono">Decision History & Analytics</h2>
        <p className="text-2xs text-slate-500 mt-1">Cross-referencing resolved models and consensus analytics</p>
      </div>

      {/* KPI stats section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {kpis.map((kpi, index) => {
          const Icon = kpi.icon;
          return (
            <div key={index} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl"></div>
              
              <div className="flex justify-between items-start mb-4">
                <span className="text-xs font-bold text-slate-400">{kpi.label}</span>
                <Icon className={`w-5 h-5 ${kpi.color}`} />
              </div>

              <div>
                <h3 className="text-2xl font-black text-white tracking-tight">{kpi.value}</h3>
                <div className="flex justify-between items-center mt-2">
                  <p className="text-[10px] text-slate-500">{kpi.desc}</p>
                  <span className="text-[9px] font-mono font-bold text-indigo-400 bg-indigo-950/40 border border-indigo-900/30 px-1.5 py-0.5 rounded-md">
                    {kpi.trend}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* SVG-based customized Category Distribution chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Category breakdown visual */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 lg:col-span-1">
          <div>
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Topic Distribution</h3>
            <p className="text-2xs text-slate-500 mt-0.5">Most common categories analysed</p>
          </div>

          <div className="space-y-4 pt-2">
            {[
              { cat: "Finance", percentage: 38, count: 12, color: "bg-emerald-500", raw: "#10b981" },
              { cat: "Technology", percentage: 29, count: 9, color: "bg-indigo-500", raw: "#6366f1" },
              { cat: "Business", percentage: 20, count: 7, color: "bg-amber-500", raw: "#f59e0b" },
              { cat: "Life & Family", percentage: 13, count: 4, color: "bg-rose-500", raw: "#f43f5e" }
            ].map((stat) => (
              <div key={stat.cat} className="space-y-1.5">
                <div className="flex justify-between text-2xs font-semibold">
                  <span className="text-slate-300">{stat.cat}</span>
                  <span className="text-slate-400 font-mono">{stat.percentage}% ({stat.count})</span>
                </div>
                <div className="h-2 bg-slate-950 border border-slate-850 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${stat.color} transition-all duration-1000`}
                    style={{ width: `${stat.percentage}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic consensus timeline visualization using stylized grids */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 lg:col-span-2">
          <div className="flex justify-between items-center flex-wrap gap-2">
            <div>
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Probability Agreement consensus</h3>
              <p className="text-2xs text-slate-500 mt-0.5">Historical average agreement factor across teammates</p>
            </div>
            
            <span className="text-[10px] uppercase font-bold text-slate-400 bg-slate-950 border border-slate-800 px-3 py-1 rounded-lg">
              Aggregate average: 73.4%
            </span>
          </div>

          {/* Graph visual representation */}
          <div className="h-44 bg-slate-950 rounded-xl border border-slate-850 p-4 flex items-end justify-between relative">
            <div className="absolute inset-x-0 top-1/2 h-px bg-slate-800 border-dashed z-0" title="Consensus Threshold 50%"></div>
            
            {[
              { label: "W1", value: 45 },
              { label: "W2", value: 68 },
              { label: "W3", value: 72 },
              { label: "W4", value: 55 },
              { label: "W5", value: 89 },
              { label: "W6", value: 82 },
              { label: "W7", value: 91 },
              { label: "W8", value: 73 }
            ].map((pt, i) => (
              <div key={i} className="flex flex-col items-center gap-2 z-10 w-full">
                <span className="text-[9px] font-mono font-bold text-slate-400">{pt.value}%</span>
                <div className="w-8 md:w-11 bg-indigo-600/25 border border-indigo-500/30 rounded-t-lg relative flex items-end justify-center group hover:bg-indigo-600 hover:border-indigo-400 transition-all cursor-pointer"
                  style={{ height: `${pt.value * 1.2}px` }}
                >
                  <div className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 bg-slate-900 border border-slate-800 p-1 rounded text-[8px] whitespace-nowrap text-white font-mono shadow z-50">
                    Week {i + 1}
                  </div>
                </div>
                <span className="text-[9px] font-mono text-slate-500">{pt.label}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Historical logs table list view */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 bg-slate-950/30 flex flex-wrap justify-between items-center gap-4">
          <span className="text-[10px] uppercase font-bold text-slate-300 tracking-wider">Historical System Registers</span>
          <div className="flex gap-1.5">
            {["ALL", "Finance", "Technology", "Business", "Life & Family"].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1 text-[9px] font-bold rounded uppercase transition-all ${
                  activeCategory === cat
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-950 text-slate-400 hover:bg-slate-850 hover:text-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-800/80">
          {filteredHistory.map((item, idx) => (
            <div key={idx} className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 hover:bg-slate-900/25 transition-all text-left">
              <div className="min-w-0 flex-1">
                <span className="text-[8px] font-extrabold uppercase text-indigo-400 tracking-widest block mb-0.5">{item.category}</span>
                <h4 className="text-xs font-bold text-slate-200 truncate">{item.title}</h4>
                <p className="text-[10px] text-slate-500 mt-1 font-mono">
                  Settle Target: {item.result} • Checked off {item.resolvedDate}
                </p>
              </div>

              <div className="flex items-center gap-4 shrink-0 justify-between sm:justify-end w-full sm:w-auto">
                <div className="text-left sm:text-right">
                  <span className="text-[9px] uppercase font-bold text-slate-500 block mb-0.5">Reliability index</span>
                  <span className="text-xs font-mono font-bold text-slate-200">{item.confidence}%</span>
                </div>
                
                <span className="px-2 py-0.5 rounded bg-slate-950 text-[10px] font-bold text-slate-400 border border-slate-850 block">
                  Archive
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
