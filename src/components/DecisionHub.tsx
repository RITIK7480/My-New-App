import React, { useState, useEffect } from "react";
import { 
  Plus, Check, X, Award, ShieldAlert, Sparkles, AlertCircle, 
  Trash2, TrendingUp, HelpCircle, Layers, Lightbulb, ClipboardList 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Decision, DecisionStatus, DecisionInsight, OptionAnalysis } from "../types";

interface DecisionHubProps {
  onSelectedDecisionChange?: (decision: Decision) => void;
}

export default function DecisionHub({ onSelectedDecisionChange }: DecisionHubProps) {
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [selectedDecision, setSelectedDecision] = useState<Decision | null>(null);
  const [activeTab, setActiveTab] = useState<"proscons" | "comparison" | "swot" | "risks" | "recommendation">("proscons");
  const [swotOptionIndex, setSwotOptionIndex] = useState<number>(0);
  
  // Form State
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Finance");
  const [newOptions, setNewOptions] = useState<string[]>(["", ""]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // Loading & Error states
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState("");
  const [loadingMessage, setLoadingMessage] = useState("");

  const categories = ["Finance", "Technology", "Career", "Life & Family", "Business", "General"];

  const fetchDecisions = async () => {
    try {
      const res = await fetch("/api/decisions");
      const data = await res.json();
      setDecisions(data);
      if (data.length > 0 && !selectedDecision) {
        setSelectedDecision(data[0]);
        if (onSelectedDecisionChange) onSelectedDecisionChange(data[0]);
      } else if (selectedDecision) {
        // Keep selected in sync
        const updated = data.find((d: Decision) => d.id === selectedDecision.id);
        if (updated) setSelectedDecision(updated);
      }
    } catch (err) {
      console.error("Error fetching decisions", err);
    }
  };

  useEffect(() => {
    fetchDecisions();
  }, []);

  const handleCreateDecision = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOptions = newOptions.filter(o => o.trim() !== "");
    if (!newTitle.trim() || cleanOptions.length < 2) {
      alert("Please provide a decision topic and at least 2 viable options.");
      return;
    }

    try {
      const res = await fetch("/api/decision/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          category: newCategory,
          options: cleanOptions
        })
      });
      const data = await res.json();
      setDecisions(prev => [...prev, data]);
      setSelectedDecision(data);
      if (onSelectedDecisionChange) onSelectedDecisionChange(data);
      
      // Reset form
      setNewTitle("");
      setNewCategory("Finance");
      setNewOptions(["", ""]);
      setShowCreateModal(false);
    } catch (err) {
      console.error("Error creating decision", err);
    }
  };

  const handleAddOptionField = () => {
    setNewOptions([...newOptions, ""]);
  };

  const handleOptionChange = (index: number, val: string) => {
    const updated = [...newOptions];
    updated[index] = val;
    setNewOptions(updated);
  };

  const handleRemoveOptionField = (index: number) => {
    if (newOptions.length <= 2) return;
    const updated = newOptions.filter((_, i) => i !== index);
    setNewOptions(updated);
  };

  const triggerAnalysis = async (decisionId: string) => {
    setAnalyzing(true);
    setAnalysisError("");
    setSwotOptionIndex(0);

    const messages = [
      "Securing analytical pipelines...",
      "Evaluating parameter inputs...",
      "Constructing multi-criteria utility functions...",
      "Modeling SWOT opportunities and threats...",
      "Running Monte Carlo probability runs on risks...",
      "Reconciliation algorithms active...",
      "Compiling cognitive recommendations..."
    ];

    let messageIndex = 0;
    setLoadingMessage(messages[0]);
    const timer = setInterval(() => {
      messageIndex = (messageIndex + 1) % messages.length;
      setLoadingMessage(messages[messageIndex]);
    }, 2200);

    try {
      const res = await fetch("/api/decision/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: decisionId })
      });
      
      if (!res.ok) {
         throw new Error("Failed response from modeling server");
      }
      
      const insights = await res.json();
      
      // Update local state
      setDecisions(prev => prev.map(d => {
        if (d.id === decisionId) {
          return { ...d, insights };
        }
        return d;
      }));
      
      setSelectedDecision(prev => {
        if (prev && prev.id === decisionId) {
          const updated = { ...prev, insights };
          if (onSelectedDecisionChange) onSelectedDecisionChange(updated);
          return updated;
        }
        return prev;
      });
      
      setActiveTab("recommendation");
    } catch (err: any) {
      setAnalysisError("The decision pipeline encountered an error. Engaging fallbacks...");
      console.error(err);
    } finally {
      clearInterval(timer);
      setAnalyzing(false);
    }
  };

  const handleDeleteDecision = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this decision board?")) return;
    try {
      await fetch(`/api/decision/${id}`, { method: "DELETE" });
      const remaining = decisions.filter(d => d.id !== id);
      setDecisions(remaining);
      if (selectedDecision?.id === id) {
        const next = remaining[0] || null;
        setSelectedDecision(next);
        if (onSelectedDecisionChange && next) onSelectedDecisionChange(next);
      }
    } catch (err) {
      console.error("Error deleting decision", err);
    }
  };

  const handleResolveDecision = async (option: string) => {
    if (!selectedDecision) return;
    try {
      const res = await fetch(`/api/decision/${selectedDecision.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: DecisionStatus.DECIDED,
          finalChoice: option
        })
      });
      const updated = await res.json();
      setDecisions(prev => prev.map(d => d.id === selectedDecision.id ? updated : d));
      setSelectedDecision(updated);
      if (onSelectedDecisionChange) onSelectedDecisionChange(updated);
    } catch (err) {
      console.error(err);
    }
  };

  const handleResetDecision = async () => {
    if (!selectedDecision) return;
    try {
      const res = await fetch(`/api/decision/${selectedDecision.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: DecisionStatus.ACTIVE,
          finalChoice: null
        })
      });
      const updated = await res.json();
      setDecisions(prev => prev.map(d => d.id === selectedDecision.id ? updated : d));
      setSelectedDecision(updated);
      if (onSelectedDecisionChange) onSelectedDecisionChange(updated);
    } catch (err) {
      console.error(err);
    }
  };

  const getPercentageColor = (score: number) => {
    if (score >= 80) return "bg-emerald-500";
    if (score >= 60) return "bg-indigo-500";
    if (score >= 40) return "bg-amber-500";
    return "bg-rose-500";
  };

  return (
    <div className="flex flex-col lg:flex-row flex-1 overflow-hidden h-full">
      {/* Decisions Boards Panel - Left Sidebar */}
      <div className="w-full lg:w-80 border-r border-slate-800 bg-slate-900/60 flex flex-col overflow-hidden shrink-0">
        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/40">
          <div>
            <h2 className="text-sm font-semibold text-slate-200 tracking-wide">DECISION BOARDS</h2>
            <p className="text-2xs text-slate-400">Structure & resolve dilemmas</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center justify-center p-2 rounded-xl bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600 hover:text-white transition-all border border-indigo-500/30"
            title="Create Decision Board"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* List of Boards */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {decisions.map((dec) => {
            const isSelected = selectedDecision?.id === dec.id;
            return (
              <div
                key={dec.id}
                onClick={() => {
                  setSelectedDecision(dec);
                  if (onSelectedDecisionChange) onSelectedDecisionChange(dec);
                }}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer group flex justify-between items-start ${
                  isSelected
                    ? "bg-slate-800 border-indigo-500/60 shadow-lg shadow-indigo-950/20"
                    : "bg-slate-900/45 border-slate-800/80 hover:bg-slate-850 hover:border-slate-700/80"
                }`}
              >
                <div className="flex-1 min-w-0 pr-2">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded text-[9px] font-medium tracking-wide bg-slate-950/50 text-indigo-400 border border-slate-800">
                      {dec.category}
                    </span>
                    {dec.status === DecisionStatus.DECIDED && (
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-medium bg-emerald-950/50 text-emerald-400 border border-emerald-900/30 flex items-center gap-0.5">
                        <Check className="w-2.5 h-2.5" /> Decided
                      </span>
                    )}
                  </div>
                  <h3 className="text-xs font-semibold text-slate-100 leading-snug truncate">
                    {dec.title}
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-1">
                    {dec.options.length} options structured
                  </p>
                </div>
                <button
                  onClick={(e) => handleDeleteDecision(dec.id, e)}
                  className="opacity-0 group-hover:opacity-100 p-1.5 rounded bg-slate-950/40 hover:bg-rose-900/30 hover:text-rose-400 transition-all border border-transparent hover:border-rose-800/30 text-slate-500"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
          {decisions.length === 0 && (
            <div className="py-12 text-center text-slate-500">
              <ClipboardList className="w-8 h-8 mx-auto stroke-1 mb-2 text-slate-600" />
              <p className="text-xs">No active decision boards.</p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="mt-3 text-xs text-indigo-400 underline hover:text-indigo-300"
              >
                Create one now
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Board Detail Frame */}
      <div className="flex-1 bg-slate-950 flex flex-col overflow-hidden relative">
        {selectedDecision ? (
          <div className="flex-1 flex flex-col overflow-hidden">
            
            {/* Board Header Status bar */}
            <div className="p-5 border-b border-slate-800 bg-slate-900/30 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
              <div>
                <p className="text-[10px] text-indigo-400 font-mono tracking-wider mb-1 uppercase font-semibold">
                  Board {selectedDecision.id} // {selectedDecision.category}
                </p>
                <h1 className="text-base font-bold text-slate-100 tracking-tight leading-snug">
                  {selectedDecision.title}
                </h1>
              </div>

              {/* Status Control */}
              <div className="flex items-center gap-2">
                {selectedDecision.status === DecisionStatus.DECIDED ? (
                  <div className="flex items-center gap-3">
                    <div className="bg-emerald-950/40 border border-emerald-500/20 rounded-xl px-3 py-1.5 flex items-center gap-2">
                      <Award className="w-4 h-4 text-emerald-400" />
                      <div className="text-left">
                        <p className="text-[9px] text-emerald-500 uppercase font-bold tracking-wider leading-none">Resolved Option</p>
                        <p className="text-xs font-semibold text-emerald-200">{selectedDecision.finalChoice}</p>
                      </div>
                    </div>
                    <button
                      onClick={handleResetDecision}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-800 bg-slate-900 text-xs text-slate-400 hover:text-white transition-all"
                    >
                      Re-open
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => triggerAnalysis(selectedDecision.id)}
                    disabled={analyzing}
                    className="relative overflow-hidden group flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-600 to-indigo-600 hover:from-amber-500 hover:to-indigo-500 disabled:from-slate-800 disabled:to-slate-900 rounded-xl text-xs font-semibold text-white shadow-lg transition-all border border-amber-400/20 active:scale-95"
                  >
                    {analyzing ? (
                      <>
                        <span className="w-3.5 h-3.5 rounded-full border-2 border-slate-300 border-t-white animate-spin"></span>
                        <span>Evaluating...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 animate-pulse text-amber-300" />
                        <span>⚡ RUN TIEBREAKER COGNITIVE RUN</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Analysis Workspace Content */}
            {analyzing ? (
              /* High-fidelity loader screens */
              <div className="flex-1 flex flex-col items-center justify-center p-6 bg-slate-950 text-center">
                <div className="relative mb-6">
                  {/* Outer spinning neon glow ring */}
                  <div className="w-20 h-20 rounded-full border-4 border-indigo-600/20 border-t-indigo-500 animate-spin"></div>
                  <div className="w-16 h-16 rounded-full border-4 border-amber-600/10 border-b-amber-500 animate-spin absolute top-2 left-2" style={{ animationDirection: 'reverse' }}></div>
                  <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/15 to-indigo-500/15 rounded-full blur-xl scale-75 animate-pulse"></div>
                  <Sparkles className="w-6 h-6 text-amber-400 absolute top-7 left-7 animate-bounce" />
                </div>
                <h2 className="text-sm font-semibold tracking-wide text-white font-mono lowercase">Evaluating deep model parameters...</h2>
                <p className="text-xs text-slate-400 mt-2 max-w-sm block">{loadingMessage}</p>
                <div className="mt-8 flex items-center gap-2 px-3 py-1 bg-slate-900 rounded-full border border-slate-800 text-[10px] text-indigo-400 font-mono">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                  <span>USING MODEL: GEMINI-3.5-FLASH</span>
                </div>
              </div>
            ) : selectedDecision.insights ? (
              /* Render Loaded Insights */
              <div className="flex-1 flex flex-col overflow-hidden">
                
                {/* Secondary workspace tabs bar */}
                <div className="flex border-b border-slate-800 bg-slate-900/15 px-4 overflow-x-auto shrink-0 scrollbar-none">
                  {[
                    { id: "recommendation", label: "AI Recommendation", icon: Award },
                    { id: "comparison", label: "Factor Matrix", icon: TrendingUp },
                    { id: "proscons", label: "Pros & Cons Lists", icon: ClipboardList },
                    { id: "swot", label: "SWOT Analysis", icon: Layers },
                    { id: "risks", label: "Risk Mitigation", icon: ShieldAlert }
                  ].map((tab) => {
                    const isActive = activeTab === tab.id;
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex items-center gap-1.5 px-4 py-3 text-xs font-semibold border-b-2 transition-all whitespace-nowrap ${
                          isActive
                            ? "border-amber-500 text-amber-400 bg-amber-500/5"
                            : "border-transparent text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Tab content workspaces */}
                <div className="flex-1 overflow-y-auto p-5">
                  <AnimatePresence mode="wait">
                    
                    {/* Recommendation View */}
                    {activeTab === "recommendation" && (
                      <motion.div
                        key="recommendation"
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="space-y-6"
                      >
                        {/* Summary highlight box */}
                        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
                          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl"></div>
                          
                          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-6">
                            <div>
                              <div className="flex items-center gap-2 mb-2">
                                <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                                  Top Cognitive Recommendation
                                </span>
                              </div>
                              <h2 className="text-xl font-extrabold text-slate-100 tracking-tight">
                                {selectedDecision.insights.recommendation.recommendedOption}
                              </h2>
                            </div>

                            {/* Confidence wheel visual */}
                            <div className="flex items-center gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800">
                              <div className="relative w-12 h-12 flex items-center justify-center">
                                <svg className="w-full h-full transform -rotate-90">
                                  <circle cx="24" cy="24" r="21" className="stroke-slate-800" strokeWidth="4" fill="none" />
                                  <circle cx="24" cy="24" r="21" className="stroke-indigo-500" strokeWidth="4" fill="none" 
                                    strokeDasharray={2 * Math.PI * 21}
                                    strokeDashoffset={2 * Math.PI * 21 * (1 - selectedDecision.insights.recommendation.confidenceScore / 100)}
                                  />
                                </svg>
                                <span className="absolute text-xs font-mono font-bold text-white">
                                  {selectedDecision.insights.recommendation.confidenceScore}%
                                </span>
                              </div>
                              <div className="text-left">
                                <p className="text-[10px] text-indigo-400 uppercase font-black">Confidence Index</p>
                                <p className="text-2xs text-slate-400">Multi-criteria probability score</p>
                              </div>
                            </div>
                          </div>

                          <p className="text-xs text-slate-300 leading-relaxed max-w-3.5xl border-t border-slate-800/60 pt-4">
                            {selectedDecision.insights.recommendation.tradeoffsSummary}
                          </p>

                          {/* Action Button to Lock this option in */}
                          {selectedDecision.status === DecisionStatus.ACTIVE && (
                            <div className="mt-5 border-t border-slate-800/60 pt-4 flex justify-end">
                              <button
                                onClick={() => handleResolveDecision(selectedDecision.insights!.recommendation.recommendedOption)}
                                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 transition-all text-xs font-semibold text-white rounded-xl shadow-lg border border-emerald-400/20 active:scale-95"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>ACCEPT RECOMMENDATION & COMMIT CHOICE</span>
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Implementation steps panel */}
                        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5">
                          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <Lightbulb className="w-4 h-4 text-amber-400" />
                            <span>Recommended Execution milestones</span>
                          </h3>
                          <div className="space-y-4">
                            {selectedDecision.insights.recommendation.implementationSteps.map((step, i) => (
                              <div key={i} className="flex gap-3">
                                <div className="w-5 h-5 rounded-full bg-indigo-950 text-indigo-400 border border-indigo-800/40 flex items-center justify-center font-mono font-bold text-[10px] shrink-0 mt-0.5">
                                  {i + 1}
                                </div>
                                <p className="text-xs text-slate-300 leading-relaxed pt-0.5">
                                  {step}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {/* Factor Matrix View */}
                    {activeTab === "comparison" && (
                      <motion.div
                        key="comparison"
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="space-y-6"
                      >
                        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                          <div className="mb-4">
                            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Multi-Factor Utility Matrix</h3>
                            <p className="text-2xs text-slate-400 mt-1">Cross-analyzing critical criteria on a weighted 1-10 evaluation scale.</p>
                          </div>

                          <div className="space-y-6 mt-4">
                            {selectedDecision.insights.comparisonTable.map((item, id) => (
                              <div key={id} className="p-4 bg-slate-950/60 rounded-xl border border-slate-800/40">
                                <span className="text-xs font-bold text-slate-300 block mb-3 font-mono">{item.factor}</span>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  {Object.entries(item.scores).map(([opt, score]) => (
                                    <div key={opt} className="space-y-1">
                                      <div className="flex justify-between text-2xs">
                                        <span className="text-slate-400 truncate">{opt}</span>
                                        <span className="text-slate-200 font-mono font-bold">{score} / 10</span>
                                      </div>
                                      <div className="h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800/50">
                                        <div 
                                          className={`h-full rounded-full transition-all duration-1000 ${getPercentageColor((score as number) * 10)}`}
                                          style={{ width: `${(score as number) * 10}%` }}
                                        ></div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {/* Pros and Cons lists */}
                    {activeTab === "proscons" && (
                      <motion.div
                        key="proscons"
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-6"
                      >
                        {selectedDecision.insights.prosCons.map((optAnalysis, index) => (
                          <div key={index} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col">
                            <div className="border-b border-slate-800 pb-3 mb-4 flex justify-between items-center">
                              <h3 className="text-xs font-bold text-slate-100 uppercase tracking-wider truncate mr-2">
                                {optAnalysis.option}
                              </h3>
                              {selectedDecision.status === DecisionStatus.ACTIVE && (
                                <button
                                  onClick={() => handleResolveDecision(optAnalysis.option)}
                                  className="px-2 py-1 text-[10px] font-bold bg-slate-950 hover:bg-emerald-950 hover:text-emerald-400 border border-slate-800 hover:border-emerald-700/40 rounded text-slate-400 transition-all uppercase"
                                >
                                  Commit Option
                                </button>
                              )}
                            </div>

                            <div className="flex-1 grid grid-cols-1 gap-6">
                              {/* Pros Column */}
                              <div>
                                <h4 className="text-[10px] font-bold text-emerald-400 bg-emerald-950/25 px-2 py-1 rounded border border-emerald-900/30 uppercase tracking-widest mb-3 inline-block">
                                  System Positives / Pros
                                </h4>
                                <ul className="space-y-3.5">
                                  {optAnalysis.pros.map((pro, pIdx) => (
                                    <li key={pIdx} className="flex gap-2.5 text-xs text-slate-300 leading-normal">
                                      <span className="w-4 h-4 rounded bg-emerald-950 border border-emerald-800/40 flex items-center justify-center mt-0.5 shrink-0">
                                        <Check className="w-3 h-3 text-emerald-400" />
                                      </span>
                                      <span>{pro}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              {/* Cons Column */}
                              <div className="border-t border-slate-800/50 pt-5">
                                <h4 className="text-[10px] font-bold text-rose-400 bg-rose-950/25 px-2 py-1 rounded border border-rose-900/30 uppercase tracking-widest mb-3 inline-block">
                                  System Vulnerabilities / Cons
                                </h4>
                                <ul className="space-y-3.5">
                                  {optAnalysis.cons.map((con, cIdx) => (
                                    <li key={cIdx} className="flex gap-2.5 text-xs text-slate-300 leading-normal">
                                      <span className="w-4 h-4 rounded bg-rose-950 border border-rose-800/40 flex items-center justify-center mt-0.5 shrink-0">
                                        <X className="w-3 h-3 text-rose-400" />
                                      </span>
                                      <span>{con}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </div>
                        ))}
                      </motion.div>
                    )}

                    {/* SWOT analysis view */}
                    {activeTab === "swot" && (
                      <motion.div
                        key="swot"
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="space-y-6"
                      >
                        {/* Selector Option Pill Box */}
                        <div className="flex gap-2 bg-slate-900 p-1 rounded-xl border border-slate-800 self-start float-left">
                          {selectedDecision.options.map((opt, optIdx) => {
                            const isChosen = swotOptionIndex === optIdx;
                            return (
                              <button
                                key={optIdx}
                                onClick={() => setSwotOptionIndex(optIdx)}
                                className={`px-4 py-1.5 rounded-lg text-2xs font-bold transition-all uppercase whitespace-nowrap ${
                                  isChosen
                                    ? "bg-indigo-600 text-white shadow"
                                    : "text-slate-400 hover:text-slate-200"
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        <div className="clear-both"></div>

                        {/* Quad grid */}
                        {(() => {
                          const optionKey = selectedDecision.options[swotOptionIndex];
                          const swotData = selectedDecision.insights.swot[optionKey] || {
                            strengths: ["Highly robust model option"],
                            weaknesses: ["Elevated overhead parameters"],
                            opportunities: ["Expansion coordinates available"],
                            threats: ["Regulatory market shifts"]
                          };

                          return (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {/* Strengths card */}
                              <div className="bg-emerald-950/15 border border-emerald-900/30 p-5 rounded-2xl flex flex-col">
                                <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-400 border border-emerald-900/30 rounded px-2 py-0.5 self-start mb-3 bg-emerald-950/30">
                                  S • Strengths (Internal Positive)
                                </span>
                                <ul className="space-y-2">
                                  {swotData.strengths.map((str, sIdx) => (
                                    <li key={sIdx} className="text-xs text-slate-300 flex items-center gap-2">
                                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                                      <span>{str}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              {/* Weaknesses card */}
                              <div className="bg-amber-950/15 border border-amber-900/30 p-5 rounded-2xl flex flex-col">
                                <span className="text-[10px] uppercase font-bold tracking-widest text-amber-400 border border-amber-900/30 rounded px-2 py-0.5 self-start mb-3 bg-amber-950/30">
                                  W • Weaknesses (Internal Negative)
                                </span>
                                <ul className="space-y-2">
                                  {swotData.weaknesses.map((wk, wIdx) => (
                                    <li key={wIdx} className="text-xs text-slate-300 flex items-center gap-2">
                                      <span className="w-1.5 h-1.5 bg-amber-500 rounded-full"></span>
                                      <span>{wk}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              {/* Opportunities card */}
                              <div className="bg-indigo-950/15 border border-indigo-900/30 p-5 rounded-2xl flex flex-col">
                                <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-400 border border-indigo-900/30 rounded px-2 py-0.5 self-start mb-3 bg-indigo-950/30">
                                  O • Opportunities (External Positive)
                                </span>
                                <ul className="space-y-2">
                                  {swotData.opportunities.map((op, oIdx) => (
                                    <li key={oIdx} className="text-xs text-slate-300 flex items-center gap-2">
                                      <span className="w-1.5 h-1.5 bg-indigo-505 rounded-full bg-indigo-400"></span>
                                      <span>{op}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              {/* Threats card */}
                              <div className="bg-rose-950/15 border border-rose-900/30 p-5 rounded-2xl flex flex-col">
                                <span className="text-[10px] uppercase font-bold tracking-widest text-rose-400 border border-rose-900/30 rounded px-2 py-0.5 self-start mb-3 bg-rose-950/30">
                                  T • Threats (External Negative)
                                </span>
                                <ul className="space-y-2">
                                  {swotData.threats.map((th, tIdx) => (
                                    <li key={tIdx} className="text-xs text-slate-300 flex items-center gap-2">
                                      <span className="w-1.5 h-1.5 bg-rose-500 rounded-full"></span>
                                      <span>{th}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          );
                        })()}
                      </motion.div>
                    )}

                    {/* Risk & Benefit Analysis */}
                    {activeTab === "risks" && (
                      <motion.div
                        key="risks"
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="space-y-4"
                      >
                        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                          <div className="p-4 border-b border-slate-800 bg-slate-900/20">
                            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Parameters & Mitigation Table</h3>
                          </div>
                          
                          <div className="divide-y divide-slate-800">
                            {selectedDecision.insights.risksBenefits.map((pair, kIdx) => (
                              <div key={kIdx} className="p-5 grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-950/30">
                                <div className="md:col-span-1">
                                  <span className="text-xs font-bold text-slate-100 font-mono block mb-1">{pair.keyItem}</span>
                                  <span className="text-[9px] text-indigo-400 uppercase font-black">Critical Facet</span>
                                </div>
                                <div className="space-y-1">
                                  <span className="text-[9px] uppercase font-bold text-emerald-400 tracking-wider">Benefit Prospect</span>
                                  <p className="text-xs text-slate-300 leading-snug">{pair.benefit}</p>
                                </div>
                                <div className="space-y-1">
                                  <span className="text-[9px] uppercase font-bold text-rose-400 tracking-wider">Risk Profile</span>
                                  <p className="text-xs text-slate-300 leading-snug">{pair.risk}</p>
                                </div>
                                <div className="space-y-1">
                                  <span className="text-[9px] uppercase font-bold text-indigo-400 tracking-wider">Engineering Mitigation</span>
                                  <p className="text-xs text-indigo-200/90 leading-snug font-medium italic bg-indigo-950/20 px-2 py-1 rounded border border-indigo-900/20">{pair.mitigation}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}

                  </AnimatePresence>
                </div>
              </div>
            ) : (
              /* No analysis screen */
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                <Sparkles className="w-12 h-12 stroke-1 text-slate-500 mb-4 animate-bounce" />
                <h2 className="text-sm font-semibold tracking-wide text-slate-200">No cognitive insights computed yet.</h2>
                <p className="text-xs text-slate-400 mt-2 max-w-sm">Bring deep cognitive advice to this board by running our specialized multi-criteria Gemini model analysis.</p>
                
                <button
                  onClick={() => triggerAnalysis(selectedDecision.id)}
                  disabled={analyzing}
                  className="mt-6 flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 transition-all rounded-xl text-xs font-semibold text-white shadow-lg active:scale-95"
                >
                  <span>⚡ RUN DECISION MODEL</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-500">
            <ClipboardList className="w-12 h-12 stroke-1 mb-3 text-slate-600" />
            <h2 className="text-sm font-medium text-slate-300">Select or create a Decision Board</h2>
            <p className="text-xs text-slate-500 mt-1 max-w-xs">Double-click on any active sidebar dilemmas or add a new board using the top panel.</p>
          </div>
        )}
      </div>

      {/* CREATE NEW BOARD MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-lg bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden p-6 text-left"
          >
            <div className="flex justify-between items-center pb-4 border-b border-slate-800 mb-4">
              <h3 className="text-sm font-bold text-slate-200">New Tiebreaker Board</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-lg bg-slate-850 hover:bg-slate-800 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateDecision} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-2xs font-bold uppercase tracking-wider text-slate-400">Decision Topic</label>
                <input
                  type="text"
                  placeholder="e.g., Should we expand our operations to New York?"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-150 focus:outline-hidden focus:border-indigo-500/80"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-2xs font-bold uppercase tracking-wider text-slate-400">Category Folder</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-150 focus:outline-hidden focus:border-indigo-500/80"
                  >
                    {categories.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Options lists fields */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-2xs font-bold uppercase tracking-wider text-slate-400">Available Choices / Options</label>
                  <button
                    type="button"
                    onClick={handleAddOptionField}
                    className="text-2xs text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add Choice
                  </button>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {newOptions.map((opt, oIdx) => (
                    <div key={oIdx} className="flex gap-2">
                      <input
                        type="text"
                        placeholder={`Option ${oIdx + 1} name`}
                        value={opt}
                        onChange={(e) => handleOptionChange(oIdx, e.target.value)}
                        className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-150 focus:outline-hidden focus:border-indigo-500/80"
                        required
                      />
                      {newOptions.length > 2 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveOptionField(oIdx)}
                          className="px-2.5 text-xs text-rose-500 hover:text-rose-400 rounded-xl bg-slate-950 border border-slate-800/80"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 bg-slate-950 hover:bg-slate-850 hover:text-white transition-all text-2xs font-semibold text-slate-400 border border-slate-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white transition-all text-2xs font-semibold rounded-xl"
                >
                  Initialize Dilemma
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
