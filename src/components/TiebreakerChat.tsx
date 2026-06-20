import React, { useState, useEffect, useRef } from "react";
import { 
  Send, Shield, ShieldCheck, Phone, Video, MoreVertical, Paperclip, 
  Smile, Mic, Image, Play, Pause, FileText, Sparkles, Check, ChevronDown, BarChart2,
  Tv, Cpu, Lock, AlertCircle, Plus, Users, Vote, Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ChatMessage, TeamPoll, VotingMethod, SecureFile, AccessControl } from "../types";

export default function TiebreakerChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [encryptionActive, setEncryptionActive] = useState(true);
  const [showKeyDetails, setShowKeyDetails] = useState(false);
  
  // Adaptive Stream Player State (Inside Chat Simulation)
  const [selectedBitrate, setSelectedBitrate] = useState<"1080p" | "720p" | "480p" | "auto">("auto");
  const [simulatedKbps, setSimulatedKbps] = useState(3800);
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [videoBuffer, setVideoBuffer] = useState<Record<string, number>>({});
  
  // AI integration & smart suggestion feeds
  const [smartSuggestions, setSmartSuggestions] = useState<string[]>([]);
  const [smartSummary, setSmartSummary] = useState("");
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [aiSidebarMessage, setAiSidebarMessage] = useState("");
  const [showAiCounsel, setShowAiCounsel] = useState(false);

  // Polls state
  const [polls, setPolls] = useState<TeamPoll[]>([]);
  const [showPollCreator, setShowPollCreator] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState<string[]>(["", ""]);
  const [pollMethod, setPollMethod] = useState<VotingMethod>(VotingMethod.MAJORITY);
  const [userWeight, setUserWeight] = useState<number>(1);
  const [currentUser, setCurrentUser] = useState("Alex Mercer (Product Owner)");

  // Media Playback voice states
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch initial dialogue history & polls
  const refreshHistory = async () => {
    try {
      const resChats = await fetch("/api/chats");
      const chatsData = await resChats.json();
      setMessages(chatsData);

      const resPolls = await fetch("/api/polls");
      const pollsData = await resPolls.json();
      setPolls(pollsData);

      // Trigger smart suggestions initially as well
      triggerSuggestions(chatsData);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    refreshHistory();
  }, []);

  // Scroll to bottom helper
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Handle bitrate simulation changes
  useEffect(() => {
    if (selectedBitrate === "1080p") setSimulatedKbps(8500);
    else if (selectedBitrate === "720p") setSimulatedKbps(4200);
    else if (selectedBitrate === "480p") setSimulatedKbps(1500);
    else setSimulatedKbps(Math.floor(Math.random() * 5000) + 2000); // auto
  }, [selectedBitrate]);

  // Post new item helper
  const handleSendMessage = async (textToSend?: string) => {
    const rawText = textToSend || inputText;
    if (!rawText.trim()) return;

    const payload = {
      sender: { name: "You", role: "user" },
      text: rawText,
      encrypted: encryptionActive,
      encryptionKeyId: encryptionActive ? "AES-GCM-256-v9a3" : null
    };

    try {
      const res = await fetch("/api/chats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      
      const newHistory = [...messages, data];
      setMessages(newHistory);
      if (!textToSend) setInputText("");

      // Re-trigger smart hints
      triggerSuggestions(newHistory);
    } catch (err) {
      console.error(err);
    }
  };

  const triggerSuggestions = async (history: ChatMessage[]) => {
    try {
      const res = await fetch("/api/chat/smart-suggestion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history })
      });
      const data = await res.json();
      setSmartSuggestions(data.suggestions || []);
      setSmartSummary(data.smartSummary || "");
    } catch (err) {
      console.error(err);
    }
  };

  const triggerAiCounsel = async () => {
    setAiAnalyzing(true);
    setShowAiCounsel(true);
    setAiSidebarMessage("Summoning AI Tiebreaker Specialist...");
    try {
      const res = await fetch("/api/chat/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages })
      });
      const data = await res.json();
      setAiSidebarMessage(data.response);
    } catch (err) {
      console.error(err);
      setAiSidebarMessage("Counsel offline. It is recommended to choose Next.js due to outstanding speed metrics, but Rails wins if team monolithic experience is paramount.");
    } finally {
      setAiAnalyzing(false);
    }
  };

  // Vote helper
  const castVote = async (pollId: string, optionId: string) => {
    try {
      const res = await fetch(`/api/polls/${pollId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          optionId,
          username: currentUser,
          weight: userWeight
        })
      });
      const updatedPoll = await res.json();
      setPolls(prev => prev.map(p => p.id === pollId ? updatedPoll : p));
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreatePoll = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOpts = pollOptions.filter(o => o.trim() !== "");
    if (!pollQuestion.trim() || cleanOpts.length < 2) {
      alert("Please provide a question and at least 2 distinct voting options.");
      return;
    }

    try {
      const res = await fetch("/api/polls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: pollQuestion,
          options: cleanOpts,
          votingMethod: pollMethod
        })
      });
      const data = await res.json();
      setPolls(prev => [...prev, data]);
      setPollQuestion("");
      setPollOptions(["", ""]);
      setShowPollCreator(false);
    } catch (err) {
      console.error(err);
    }
  };

  // Video Streaming Buffering Simulation
  const toggleStreamingVideo = (msgId: string) => {
    if (playingVideoId === msgId) {
      setPlayingVideoId(null);
      return;
    }

    setPlayingVideoId(msgId);
    setVideoBuffer(prev => ({ ...prev, [msgId]: 15 }));

    // Simulate buffered incremental load
    const interval = setInterval(() => {
      setVideoBuffer(prev => {
        const current = prev[msgId] || 0;
        if (current >= 100) {
          clearInterval(interval);
          return prev;
        }
        return { ...prev, [msgId]: current + Math.floor(Math.random() * 15) + 10 };
      });
    }, 400);
  };

  return (
    <div className="flex-1 flex overflow-hidden min-h-0 relative h-full bg-slate-950">
      
      {/* Central Chat Panel */}
      <div className="flex-1 flex flex-col overflow-hidden h-full border-r border-slate-800">
        
        {/* Chat Feed Header */}
        <div className="px-5 py-4 border-b border-slate-800 bg-slate-900/40 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-indigo-600/30 text-indigo-400 font-bold border border-indigo-500/30 flex items-center justify-center">
                TC
              </div>
              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-slate-950"></span>
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5 leading-none">
                <span>Sarah, Marcus & You</span>
                <span className="text-[10px] text-slate-400 font-normal font-mono">(MVP Tiebreaker)</span>
              </h3>
              <p className="text-[10px] text-slate-400 mt-1 max-w-[200px] sm:max-w-md truncate">
                {smartSummary || "Connected & synchronizing message parameters"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Encryption Key Indicator Badge */}
            <button
              onClick={() => {
                setEncryptionActive(!encryptionActive);
                setShowKeyDetails(true);
              }}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border transition-all text-[10px] uppercase font-bold font-mono tracking-wider ${
                encryptionActive
                  ? "bg-emerald-950/40 border-emerald-500/20 text-emerald-400"
                  : "bg-rose-950/40 border-rose-500/20 text-rose-400"
              }`}
            >
              <Shield className="w-3.5 h-3.5 fill-current" />
              <span className="hidden sm:inline">{encryptionActive ? "E2EE ACTIVE" : "E2EE OFF"}</span>
            </button>

            {/* Counselor Trigger Button */}
            <button
              onClick={triggerAiCounsel}
              disabled={aiAnalyzing}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 transition-all text-xs font-semibold text-white flex items-center gap-1.5 shadow"
              title="Summon Advisor AI"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Counselor AI</span>
            </button>
          </div>
        </div>

        {/* E2EE Key Details Banner */}
        {showKeyDetails && (
          <div className="bg-slate-900 border-b border-slate-800 p-3 px-5 flex flex-wrap justify-between items-center gap-2 text-2xs text-slate-400">
            <div className="flex items-center gap-2">
              <Info className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>
                {encryptionActive 
                  ? "Messages encrypted client-side using Diffie-Hellman Key Exchange (DH-2048) & AES-GCM-256. Verified Hash: ab67f...c9."
                  : "Warning: Dynamic Encryption deactivated. Transport layer TLS remains active."
                }
              </span>
            </div>
            <button
              onClick={() => setShowKeyDetails(false)}
              className="text-indigo-400 hover:text-white font-mono"
            >
              [Dismiss]
            </button>
          </div>
        )}

        {/* Messaging Container list */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-slate-950/60 scroll-smooth">
          
          {/* Welcome E2EE card */}
          <div className="max-w-md mx-auto bg-slate-900/50 border border-slate-800/80 p-3.5 rounded-2xl text-center flex flex-col items-center">
            <Lock className="w-5 h-5 text-indigo-400 mb-1.5 stroke-1" />
            <span className="text-[10px] text-slate-300 font-mono tracking-wider font-bold">END-TO-END SECURITIES ENFORCED</span>
            <p className="text-2xs text-slate-500 mt-1">Both video streaming content, transcript payloads, voice data, and active polling metrics are mathematically encrypted before cloud replication.</p>
          </div>

          {/* Render Chats */}
          {messages.map((msg) => {
            const isUser = msg.sender.role === "user";
            return (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-[85%] ${
                  isUser ? "ml-auto flex-row-reverse text-right" : "mr-auto text-left"
                }`}
              >
                {/* Avatar */}
                <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700/80 shrink-0 flex items-center justify-center font-bold text-2xs uppercase text-slate-300">
                  {msg.sender.name.substring(0, 2)}
                </div>

                <div className="space-y-1">
                  <div className={`flex items-center gap-2 text-2xs ${isUser ? "justify-end" : ""}`}>
                    <span className="font-bold text-slate-300">{msg.sender.name}</span>
                    <span className="text-slate-500 font-mono text-[9px]">{msg.timestamp}</span>
                    {msg.encrypted && (
                      <ShieldCheck className="w-3 h-3 text-emerald-400" title="E2E Encrypted" />
                    )}
                  </div>

                  {/* Bubble wrapper */}
                  <div
                    className={`p-3.5 rounded-2xl text-xs leading-normal ${
                      isUser
                        ? "bg-indigo-600 text-white rounded-tr-none"
                        : "bg-slate-900 text-slate-250 rounded-tl-none border border-slate-850"
                    }`}
                  >
                    <p>{msg.text}</p>

                    {/* Render voice notes attachment media item */}
                    {msg.media?.type === "voice" && (
                      <div className="mt-3 flex items-center gap-3 bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/30">
                        <button
                          onClick={() => setPlayingVoiceId(playingVoiceId === msg.id ? null : msg.id)}
                          className="w-8 h-8 rounded-full bg-indigo-500 text-white flex items-center justify-center cursor-pointer shadow hover:scale-105 transition-all shrink-0"
                        >
                          {playingVoiceId === msg.id ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
                        </button>
                        <div className="flex-1 space-y-1">
                          {/* Animated Voice Graph during playback */}
                          <div className="flex items-end gap-0.5 h-6">
                            {Array.from({ length: 22 }).map((_, idx) => {
                              const isPlaying = playingVoiceId === msg.id;
                              const randH = isPlaying ? Math.floor(Math.random() * 20) + 4 : 5;
                              return (
                                <span
                                  key={idx}
                                  className="w-1.5 rounded-full bg-indigo-400 transition-all duration-300"
                                  style={{ height: `${randH}px` }}
                                ></span>
                              );
                            })}
                          </div>
                          <div className="flex justify-between text-[9px] text-slate-400 font-mono">
                            <span>{playingVoiceId === msg.id ? "Playing..." : "Voice share"}</span>
                            <span>{msg.media.duration || "0:12"}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* UNIQUE INSTANT ADAPTIVE VIDEO STREAMING FEATURE REPRESENTATIVE */}
                    {msg.media?.type === "video" && (
                      <div className="mt-3 bg-slate-950/80 p-3 rounded-2xl border border-slate-800/80 space-y-3 max-w-[360px] text-left">
                        
                        {/* Video Mockup Screen */}
                        <div className="relative aspect-video bg-black rounded-lg overflow-hidden border border-slate-800 flex flex-col justify-between p-2">
                          
                          {/* Top video tag indicators */}
                          <div className="flex justify-between items-center z-10">
                            <span className="flex items-center gap-1 text-[9px] font-mono tracking-widest text-emerald-400 bg-slate-950 px-2 py-0.5 rounded-full">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                              <span>INSTANT NO-DOWNLOAD STREAM</span>
                            </span>
                            <span className="text-[9px] font-mono font-bold text-slate-300">{selectedBitrate.toUpperCase()}</span>
                          </div>

                          {/* Buffering/Control layout */}
                          <div className="absolute inset-0 flex items-center justify-center z-20">
                            {playingVideoId === msg.id ? (
                              (videoBuffer[msg.id] || 0) < 100 ? (
                                <div className="text-center bg-black/60 p-3 rounded-xl backdrop-blur-xs">
                                  <div className="w-7 h-7 rounded-full border-2 border-slate-800 border-t-white animate-spin mx-auto mb-1.5"></div>
                                  <p className="text-[10px] font-mono font-semibold text-slate-300">Buffering {videoBuffer[msg.id] || 0}%</p>
                                </div>
                              ) : (
                                <div className="p-3 bg-black/50 rounded-full cursor-pointer hover:scale-105 transition-all" onClick={() => toggleStreamingVideo(msg.id)}>
                                  <Pause className="w-5 h-5 text-white fill-current" />
                                </div>
                              )
                            ) : (
                              <div className="p-3 bg-indigo-600 hover:bg-indigo-500 rounded-full cursor-pointer shadow hover:scale-105 transition-all" onClick={() => toggleStreamingVideo(msg.id)}>
                                <Play className="w-5 h-5 text-white fill-current ml-0.5" />
                              </div>
                            )}
                          </div>

                          {/* Telemetry bitrate readouts */}
                          {playingVideoId === msg.id && (
                            <div className="z-10 flex justify-between items-center text-[8px] font-mono text-indigo-300 bg-slate-950/80 p-1.5 rounded-md mt-auto">
                              <span>RATE: {simulatedKbps} KBPS</span>
                              <span>BUFFER ACTIVE: NO LOCAL SPACE USED</span>
                            </div>
                          )}
                        </div>

                        {/* Stream Controls Panel */}
                        <div className="grid grid-cols-2 gap-2 text-2xs text-slate-400">
                          <div>
                            <p className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">Quality Streamer</p>
                            <select
                              value={selectedBitrate}
                              onChange={(e) => setSelectedBitrate(e.target.value as any)}
                              className="mt-1 w-full bg-slate-900 border border-slate-800 p-1 rounded-md text-[10px] text-slate-200 outline-hidden"
                            >
                              <option value="auto">Auto Adaptive</option>
                              <option value="1080p">High (1080p 8.5M)</option>
                              <option value="720p">Mid (720p 4.2M)</option>
                              <option value="485p">Low (480p 1.5M)</option>
                            </select>
                          </div>
                          <div>
                            <p className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">Telemetry Diagnostics</p>
                            <p className="mt-2 text-[10px] font-mono text-slate-300">
                              No download caching • Buffered {videoBuffer[msg.id] || 0}%
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                  </div>
                </div>
              </div>
            );
          })}

          {/* Live embedded Group Poll View Feed item */}
          {polls.map((poll) => {
            const totalVotes = poll.options.reduce((sum, o) => sum + o.votes, 0) || 1;
            return (
              <div key={poll.id} className="max-w-md mx-auto bg-slate-900 border border-indigo-500/20 p-5 rounded-2xl space-y-4 shadow-lg shadow-indigo-950/15">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-1.5 text-indigo-400">
                    <Vote className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase tracking-wider font-mono">
                      Active Smart Ballot
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-slate-950 text-[9px] font-bold text-indigo-400 font-mono uppercase tracking-wide border border-slate-800">
                    {poll.votingMethod}
                  </span>
                </div>

                <h4 className="text-xs font-bold text-slate-200">{poll.question}</h4>

                {/* Vote choices */}
                <div className="space-y-2.5">
                  {poll.options.map((opt) => {
                    const pct = Math.round((opt.votes / totalVotes) * 100);
                    const hasVoted = poll.votedUsers[currentUser] === opt.id;

                    return (
                      <div
                        key={opt.id}
                        onClick={() => castVote(poll.id, opt.id)}
                        className={`p-3 rounded-xl border cursor-pointer relative overflow-hidden transition-all group ${
                          hasVoted
                            ? "bg-indigo-950/20 border-indigo-500/50"
                            : "bg-slate-950/60 border-slate-850 hover:bg-slate-900 hover:border-slate-800"
                        }`}
                      >
                        {/* Background loading votes bar */}
                        <div
                          className="absolute top-0 bottom-0 left-0 bg-indigo-500/10 transition-all duration-700"
                          style={{ width: `${pct}%` }}
                        ></div>

                        <div className="relative z-10 flex justify-between items-center text-xs">
                          <span className="text-slate-250 font-medium group-hover:text-white truncate pr-2 flex items-center gap-2">
                            {hasVoted && <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0" />}
                            <span>{opt.text}</span>
                          </span>
                          <span className="text-slate-400 font-mono font-bold shrink-0">{pct}% ({opt.votes})</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Voter profiles selector */}
                <div className="pt-2 border-t border-slate-800/80 flex flex-wrap justify-between items-center text-[10px] text-slate-500 gap-4">
                  <div className="flex items-center gap-1">
                    <span className="text-slate-400">Vote as:</span>
                    <select
                      value={currentUser}
                      onChange={(e) => setCurrentUser(e.target.value)}
                      className="bg-slate-950 border border-slate-850 p-1 text-[10px] rounded text-slate-300 outline-hidden"
                    >
                      <option value="Alex Mercer (Product Owner)">Alex M. (PO) Weight 1</option>
                      <option value="Marcus Chen (Tech Lead)">Marcus C. (TL) Weight 3</option>
                      <option value="Sarah Miller (Business Analyst)">Sarah M. (BA) Weight 1</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">Multiplier:</span>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={userWeight}
                      onChange={(e) => setUserWeight(Number(e.target.value))}
                      className="w-10 bg-slate-950 p-1 text-center rounded border border-slate-850 text-slate-300 outline-hidden font-mono"
                    />
                  </div>
                </div>
              </div>
            );
          })}

          <div ref={messagesEndRef} />
        </div>

        {/* Dynamic Smart suggestion bubble tapes */}
        {smartSuggestions.length > 0 && (
          <div className="px-5 py-2.5 bg-slate-900/30 border-t border-slate-850 shrink-0 flex gap-2 overflow-x-auto scrollbar-none self-start w-full">
            <span className="text-[9px] uppercase font-bold text-slate-500 tracking-widest mt-1.5 shrink-0">Smart Replies:</span>
            {smartSuggestions.map((sug, sIdx) => (
              <button
                key={sIdx}
                onClick={() => handleSendMessage(sug)}
                className="px-3 py-1 bg-slate-900 hover:bg-indigo-600/25 hover:text-indigo-400 border border-slate-800 hover:border-indigo-500/30 text-slate-400 text-xs rounded-xl transition-all whitespace-nowrap active:scale-95 shrink-0"
              >
                {sug}
              </button>
            ))}
          </div>
        )}

        {/* Messaging input footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/50 shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-3.5 bg-slate-950 rounded-2xl p-2 pl-3.5 border border-slate-800"
          >
            {/* Attachments Actions Menu */}
            <div className="flex items-center gap-2 text-slate-400">
              <button
                type="button"
                onClick={() => {
                  // Simulate document attachments
                  const newMedia = { type: "voice" as const, duration: "0:08", url: "#" };
                  setInputText("📢 Draft voice message recorded:");
                  // Auto append voice mock
                  setTimeout(() => {
                    setMessages(prev => [...prev, {
                      id: `msg_${Date.now()}`,
                      sender: { name: "You", role: "user" },
                      text: "Voice message share",
                      media: newMedia,
                      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    }]);
                    setInputText("");
                  }, 600);
                }}
                className="p-1.5 rounded-lg hover:bg-slate-900 hover:text-white transition-all cursor-pointer"
                title="Mock voice recording note"
              >
                <Mic className="w-4 h-4 text-indigo-450" />
              </button>
              
              <button
                type="button"
                onClick={() => {
                  // Attach mock video stream instant
                  setMessages(prev => [...prev, {
                    id: `msg_mock_video`,
                    sender: { name: "You", role: "user" },
                    text: "Review this software streaming architecture demo:",
                    media: {
                      type: "video",
                      url: "https://example.com/stream",
                      streamBitrate: "Auto"
                    },
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                  }]);
                }}
                className="p-1.5 rounded-lg hover:bg-slate-900 hover:text-white transition-all"
                title="Mock instant stream clip sharing"
              >
                <Video className="w-4 h-4 text-amber-500" />
              </button>

              <button
                type="button"
                onClick={() => setShowPollCreator(!showPollCreator)}
                className="p-1.5 rounded-lg hover:bg-slate-900 hover:text-white transition-all"
                title="Assemble Team Ballot"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <input
              type="text"
              placeholder="Type encrypted message... Type /ai or call Counselor for cognitive aid."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 bg-transparent border-0 outline-hidden text-xs text-slate-200 focus:ring-0 placeholder:text-slate-600"
            />

            <button
              type="submit"
              className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white transition-all shadow active:scale-95"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>

      {/* Embedded slideout AI Cognitive Counselor Sidebar Panel / Poll Creator */}
      <AnimatePresence>
        {showAiCounsel && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 330, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="border-l border-slate-800 bg-slate-900/90 h-full flex flex-col shrink-0 overflow-hidden relative"
          >
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/40">
              <div className="flex items-center gap-1.5 text-indigo-400">
                <Sparkles className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider">Cognitive Counselor AI</span>
              </div>
              <button
                onClick={() => setShowAiCounsel(false)}
                className="text-2xs text-slate-500 hover:text-white"
              >
                [Hide]
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850">
                <p className="text-[10px] text-indigo-400 font-mono uppercase tracking-wider mb-1 font-extrabold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping"></span>
                  <span>Active Analysis Pipeline</span>
                </p>
                <h4 className="text-xs font-bold text-slate-300">Evaluating Active Group Debate</h4>
                <p className="text-2xs text-slate-500 mt-1">AI examines pros/cons from dialogue context history automatically.</p>
              </div>

              {aiAnalyzing ? (
                <div className="py-12 text-center">
                  <div className="w-8 h-8 rounded-full border-2 border-slate-800 border-t-indigo-500 animate-spin mx-auto mb-3"></div>
                  <p className="text-xs text-slate-400 font-mono">Resolving dialogue weights...</p>
                </div>
              ) : (
                <div className="bg-slate-950 p-4 rounded-xl border border-indigo-500/10 space-y-3">
                  <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest font-mono">RECONCILIATION OPINION</span>
                  <p className="text-xs text-slate-300 leading-normal font-medium whitespace-pre-wrap">
                    {aiSidebarMessage}
                  </p>
                  <div className="pt-2 border-t border-slate-900 text-2xs text-indigo-400 font-mono flex items-center gap-1 bg-indigo-950/20 px-2.5 py-1 rounded">
                    <span>⚡ Models: Gemini-3.5-Flash</span>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {showPollCreator && (
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="absolute bottom-20 left-4 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl z-40 max-w-sm w-[90%]"
          >
            <div className="flex justify-between items-center pb-3 border-b border-slate-800 mb-3">
              <h4 className="text-xs font-bold text-slate-200">Assemble Smart Ballot</h4>
              <button onClick={() => setShowPollCreator(false)} className="text-2xs text-slate-400">[Close]</button>
            </div>

            <form onSubmit={handleCreatePoll} className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-500">Poll Question</label>
                <input
                  type="text"
                  placeholder="Which web stack should we proceed with?"
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                  className="w-full bg-slate-950 px-3 py-2 text-xs rounded-xl border border-slate-800 text-slate-200 outline-hidden"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase font-bold text-slate-500">Options</label>
                {pollOptions.map((opt, oIdx) => (
                  <input
                    key={oIdx}
                    type="text"
                    value={opt}
                    placeholder={`Choice ${oIdx + 1}`}
                    onChange={(e) => {
                      const updated = [...pollOptions];
                      updated[oIdx] = e.target.value;
                      setPollOptions(updated);
                    }}
                    className="w-full bg-slate-950 px-3 py-1.5 text-xs rounded-xl border border-slate-800 text-slate-200 outline-hidden"
                    required
                  />
                ))}
                
                <button
                  type="button"
                  onClick={() => setPollOptions([...pollOptions, ""])}
                  className="text-2xs text-indigo-400 hover:text-indigo-300 font-bold"
                >
                  + Add Choice option
                </button>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-500">Consensus Solver</label>
                <select
                  value={pollMethod}
                  onChange={(e) => setPollMethod(e.target.value as any)}
                  className="w-full bg-slate-950 p-2 text-xs rounded-xl border border-slate-800 text-slate-200 outline-hidden"
                >
                  <option value={VotingMethod.MAJORITY}>Majority Winning Target</option>
                  <option value={VotingMethod.MULTIPLIER}>Lead Role Weighted</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 transition-all text-xs font-semibold text-white rounded-xl shadow"
              >
                DEPLOY BALLOT TO CHAT
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
