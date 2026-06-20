import React, { useState } from "react";
import { 
  Cloud, HardDrive, FileText, Image, Video, Mic, Lock, Users, Globe, 
  Search, SlidersHorizontal, UploadCloud, Trash2, ShieldCheck, Download, Plus 
} from "lucide-react";
import { motion } from "motion/react";
import { SecureFile, AccessControl } from "../types";

export default function CloudStorage() {
  const [files, setFiles] = useState<SecureFile[]>([
    {
      id: "file_1",
      name: "MVP_Architecture_Flowcharts.pdf",
      size: "8.4 MB",
      mimeType: "application/pdf",
      icon: "file",
      uploadedAt: "June 18, 2026",
      accessControl: AccessControl.SHARED,
      owner: "Sarah Miller (BA)"
    },
    {
      id: "file_2",
      name: "Tiebreaker_Smart_Key.key",
      size: "256 KB",
      mimeType: "text/plain",
      icon: "lock",
      uploadedAt: "June 20, 2026",
      accessControl: AccessControl.PRIVATE,
      owner: "You"
    },
    {
      id: "file_3",
      name: "Product_UserJourney_Mockups.jpg",
      size: "14.2 MB",
      mimeType: "image/jpeg",
      icon: "image",
      uploadedAt: "June 15, 2026",
      accessControl: AccessControl.PUBLIC,
      owner: "Marcus Chen (TL)"
    },
    {
      id: "file_4",
      name: "VoiceNote_Decision_Debate_A1.mp3",
      size: "3.1 MB",
      mimeType: "audio/mpeg",
      icon: "audio",
      uploadedAt: "June 19, 2026",
      accessControl: AccessControl.SHARED,
      owner: "Sarah Miller (BA)"
    }
  ]);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterAccess, setFilterAccess] = useState<string>("ALL");
  const [dragActive, setDragActive] = useState(false);

  const getIconForType = (type: string) => {
    if (type.includes("pdf")) return <FileText className="w-5.5 h-5.5 text-blue-500" />;
    if (type.includes("image")) return <Image className="w-5.5 h-5.5 text-emerald-500" />;
    if (type.includes("audio")) return <Mic className="w-5.5 h-5.5 text-purple-500" />;
    if (type.includes("video")) return <Video className="w-5.5 h-5.5 text-amber-500" />;
    return <FileText className="w-5.5 h-5.5 text-slate-500" />;
  };

  const updateAccess = (id: string, newAccess: AccessControl) => {
    setFiles(prev => prev.map(f => f.id === id ? { ...f, accessControl: newAccess } : f));
  };

  const deleteFile = (id: string) => {
    if (!confirm("Are you sure you want to scrub this secured media from the cloud?")) return;
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  // Drag and Drop simulated upload hook
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const uploadedFile = e.dataTransfer.files[0];
      const newFile: SecureFile = {
        id: `file_${Date.now()}`,
        name: uploadedFile.name,
        size: `${(uploadedFile.size / (1024 * 1024)).toFixed(1)} MB`,
        mimeType: uploadedFile.type,
        icon: uploadedFile.type.includes("pdf") ? "file" : "doc",
        uploadedAt: "Just now",
        accessControl: AccessControl.PRIVATE,
        owner: "You"
      };
      setFiles(prev => [newFile, ...prev]);
    }
  };

  const simulatedFileUpload = () => {
    const randomNames = ["Startup_Sprint_Checklist.docx", "Budget_Sheet_2026.xlsx", "DecisionMatrix_Draft3.pdf"];
    const name = randomNames[Math.floor(Math.random() * randomNames.length)];
    const newFile: SecureFile = {
      id: `file_${Date.now()}`,
      name,
      size: "2.5 MB",
      mimeType: "application/pdf",
      icon: "file",
      uploadedAt: "Just now",
      accessControl: AccessControl.PRIVATE,
      owner: "You"
    };
    setFiles(prev => [newFile, ...prev]);
  };

  const filteredFiles = files.filter(f => {
    const matchesSearch = f.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterAccess === "ALL" || f.accessControl === filterAccess;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="flex-1 flex flex-col md:flex-row h-full min-h-0 bg-slate-950 overflow-hidden">
      
      {/* File management sidebar */}
      <div className="w-full md:w-64 border-r border-slate-800 bg-slate-900/60 p-5 shrink-0 space-y-6">
        <div>
          <h2 className="text-sm font-bold tracking-wide text-slate-200">CLOUD STORAGE</h2>
          <p className="text-2xs text-slate-500 mt-1">E2E client-encrypted cloud drive</p>
        </div>

        {/* Hard Drive Storage usage meters */}
        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-850 space-y-3">
          <div className="flex items-center gap-2 text-indigo-400">
            <HardDrive className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-wider font-mono">Drive Quota</span>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-2xs font-mono">
              <span className="text-slate-400">Locked Storage</span>
              <span className="text-slate-200">25.9 MB / 100 GB</span>
            </div>
            <div className="h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
              <div className="h-full bg-indigo-500 rounded-full" style={{ width: '0.5%' }}></div>
            </div>
            <p className="text-[9px] text-slate-500 font-mono">0.02% Allocated</p>
          </div>
        </div>

        {/* Shortcut file filters panel */}
        <div className="space-y-2">
          <label className="text-2xs font-bold uppercase text-slate-500 tracking-wider">Access Filters</label>
          <div className="space-y-1">
            {[
              { id: "ALL", label: "All Secured Media", count: files.length },
              { id: AccessControl.PRIVATE, label: "Private Only [Me]", count: files.filter(f => f.accessControl === AccessControl.PRIVATE).length },
              { id: AccessControl.SHARED, label: "Shared with Workgroup", count: files.filter(f => f.accessControl === AccessControl.SHARED).length },
              { id: AccessControl.PUBLIC, label: "Public Access URL", count: files.filter(f => f.accessControl === AccessControl.PUBLIC).length }
            ].map((filt) => (
              <button
                key={filt.id}
                onClick={() => setFilterAccess(filt.id)}
                className={`w-full flex justify-between items-center px-3 py-2 text-2xs rounded-lg transition-all font-semibold uppercase ${
                  filterAccess === filt.id
                    ? "bg-indigo-650/15 text-indigo-400 border border-indigo-500/10"
                    : "text-slate-400 hover:bg-slate-850 hover:text-white"
                }`}
              >
                <span>{filt.label}</span>
                <span className="font-mono px-1.5 py-0.5 bg-slate-950 rounded text-slate-400 border border-slate-800">{filt.count}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Primary Files Browser */}
      <div className="flex-1 flex flex-col min-h-0 bg-slate-950 p-6 space-y-5">
        
        {/* Search header container */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
          <div className="flex-1 relative w-full sm:max-w-md">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            <input
              type="text"
              placeholder="Query secured cloud records..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-150 outline-hidden hover:border-slate-700 focus:border-indigo-500"
            />
          </div>

          <button
            onClick={simulatedFileUpload}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 transition-all rounded-xl text-xs font-semibold text-white flex items-center gap-1.5 shadow"
          >
            <UploadCloud className="w-4 h-4" />
            <span>ENCRYPT & UPLOAD SECURED</span>
          </button>
        </div>

        {/* Drag and Drop sandbox zona */}
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all ${
            dragActive 
              ? "border-indigo-400 bg-indigo-950/20" 
              : "border-slate-800 bg-slate-900/10 hover:border-slate-700/80"
          }`}
        >
          <UploadCloud className="w-8 h-8 text-indigo-400 mx-auto mb-2 stroke-1" />
          <h3 className="text-xs font-semibold text-slate-300">Drag & Drop new records to encrypt</h3>
          <p className="text-[10px] text-slate-500 mt-1">Supports images, PDF documentation, vector sheets, audio briefs up to 2GB.</p>
        </div>

        {/* File items list display */}
        <div className="flex-1 overflow-y-auto bg-slate-900/30 border border-slate-850 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-800 bg-slate-900/10 flex justify-between items-center">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Secured Cloud Records ({filteredFiles.length})</span>
            <div className="flex items-center gap-1 bg-emerald-950/20 text-emerald-400 border border-emerald-900/30 px-2 py-0.5 rounded text-[9px] font-mono font-bold">
              <ShieldCheck className="w-3 h-3 fill-current" />
              <span>AES-256 SAFE MODULE</span>
            </div>
          </div>

          <div className="divide-y divide-slate-800/80">
            {filteredFiles.map((f) => (
              <div key={f.id} className="p-4.5 flex gap-4 items-center justify-between hover:bg-slate-900/20 transition-all">
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800/60 shrink-0">
                    {getIconForType(f.mimeType)}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-semibold text-slate-200 truncate leading-snug">{f.name}</h4>
                    <p className="text-[10px] text-slate-400 font-mono mt-1">
                      {f.size} • Uploaded by {f.owner} ({f.uploadedAt})
                    </p>
                  </div>
                </div>

                {/* Operations & Access Dropdown controls */}
                <div className="flex items-center gap-4 text-right">
                  
                  {/* sharing access selector */}
                  <div>
                    <span className="text-[9px] uppercase font-bold text-slate-500 block mb-1">Sharing Access</span>
                    <select
                      value={f.accessControl}
                      onChange={(e) => updateAccess(f.id, e.target.value as AccessControl)}
                      className="bg-slate-950 border border-slate-800 text-[10px] text-slate-300 font-semibold p-1 px-2.5 rounded-lg outline-hidden cursor-pointer"
                    >
                      <option value={AccessControl.PRIVATE}>🔒 Only Me (Private)</option>
                      <option value={AccessControl.SHARED}>👥 Family Group</option>
                      <option value={AccessControl.PUBLIC}>🌐 Public Link</option>
                    </select>
                  </div>

                  <div className="flex gap-1.5">
                    <button
                      onClick={() => alert(`Starting encrypted stream download for: ${f.name}`)}
                      className="p-2 rounded bg-slate-950 hover:bg-slate-850 text-slate-400 hover:text-white border border-slate-800 transition-all"
                      title="Download clean file"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteFile(f.id)}
                      className="p-2 rounded bg-slate-950 hover:bg-rose-950/20 text-slate-500 hover:text-rose-400 border border-slate-800 hover:border-rose-900/30 transition-all"
                      title="Erase completely"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                </div>
              </div>
            ))}
            {filteredFiles.length === 0 && (
              <div className="py-20 text-center text-slate-500">
                <Cloud className="w-10 h-10 text-slate-600 mx-auto stroke-1 mb-2" />
                <p className="text-xs">No records correspond to the chosen filter.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
