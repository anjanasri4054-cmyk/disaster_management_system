"use client";

import { useState, useRef, useEffect } from "react";
import { Terminal, Send, ShieldAlert, Cpu, Sparkles } from "lucide-react";

interface CommandCenterProps {
  onExecuteCommand: (actionType: string, payload?: any) => void;
  logs: string[];
  setLogs: React.Dispatch<React.SetStateAction<string[]>>;
}

export default function CommandCenter({ onExecuteCommand, logs, setLogs }: CommandCenterProps) {
  const [input, setInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll terminal logs
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isProcessing) return;

    const query = input.trim().toLowerCase();
    setInput("");
    setIsProcessing(true);

    // Add user query to logs
    setLogs((prev) => [...prev, `cmd_usr@disaster-x:~$ ${input}`]);

    // Simulate AI parsing sequence
    setTimeout(() => {
      setLogs((prev) => [...prev, "🛰️ disaster-x-ai: Parsing natural language telemetry..."]);
      
      setTimeout(() => {
        // Evaluate command
        if (query.includes("flood") || query.includes("water")) {
          setLogs((prev) => [
            ...prev,
            "🔍 disaster-x-ai: Filtering GIS map overlay -> [FLOODS]",
            "🌊 disaster-x-ai: 2 active flood boundaries detected. Rendering vector lines.",
            "✔️ Success: Map set to flood view."
          ]);
          onExecuteCommand("SET_LAYER", "flood");
        } else if (query.includes("fire") || query.includes("spread") || query.includes("wildfire")) {
          setLogs((prev) => [
            ...prev,
            "🔥 disaster-x-ai: Active wildfire spread simulation triggered.",
            "🧮 disaster-x-ai: Wind vectors analyzed. Propagation polygon drawn.",
            "✔️ Success: Zoomed into wildfire boundary."
          ]);
          onExecuteCommand("SIMULATE_FIRE");
        } else if (query.includes("cyclone") || query.includes("path") || query.includes("storm")) {
          setLogs((prev) => [
            ...prev,
            "🌀 disaster-x-ai: Fetching USGS Cyclone telemetry.",
            "📈 disaster-x-ai: Plotting Category 3 storm track coordinates.",
            "✔️ Success: Displayed cyclone corridor."
          ]);
          onExecuteCommand("SET_LAYER", "cyclone");
        } else if (query.includes("shelter") || query.includes("refuge") || query.includes("hospital")) {
          setLogs((prev) => [
            ...prev,
            "🏠 disaster-x-ai: Mapping civil infrastructure overlay.",
            "📋 disaster-x-ai: ICU bed and shelter occupancy logs refreshed.",
            "✔️ Success: Map items loaded."
          ]);
          onExecuteCommand("SET_LAYER", "infrastructure");
        } else if (query.includes("reset") || query.includes("all") || query.includes("clear")) {
          setLogs((prev) => [
            ...prev,
            "🧹 disaster-x-ai: Resetting active filters.",
            "✔️ Success: All overlays visible."
          ]);
          onExecuteCommand("SET_LAYER", "all");
        } else if (query.includes("sos") || query.includes("emergency")) {
          setLogs((prev) => [
            ...prev,
            "🚨 CRITICAL ALERT: Global emergency panic mode triggered.",
            "🔊 Broadcast: Notification dispatched to Police, Fire, and Ambulance squads.",
            "📍 Locating nearest command units..."
          ]);
          onExecuteCommand("TRIGGER_SOS");
        } else {
          setLogs((prev) => [
            ...prev,
            "🤖 Gemini-3.5: Query could not be bound to specific map API command.",
            "💡 Available Commands: 'show flood', 'simulate fire', 'track cyclone', 'show infrastructure', 'trigger emergency', 'reset layers'"
          ]);
        }
        setIsProcessing(false);
      }, 1000);
    }, 500);
  };

  return (
    <div className="flex flex-col h-full rounded-2xl border border-white/5 bg-[#0b0e14]/90 shadow-2xl overflow-hidden glass-panel">
      {/* HUD Header */}
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 bg-[#0d121c]">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-blue-400 animate-pulse" />
          <span className="font-mono text-xs font-bold tracking-widest text-slate-300 uppercase">AI Command Center v1.2</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-[10px] font-mono text-slate-400">Gemini-3.5 Connected</span>
        </div>
      </div>

      {/* Terminal Screen logs */}
      <div 
        ref={scrollRef}
        className="flex-1 p-4 font-mono text-[11px] space-y-2 overflow-y-auto bg-black/40 text-slate-300 select-text"
      >
        <div className="text-slate-500">// Initialize DISASTER-X neural net pipeline...</div>
        <div className="text-slate-500">// Satellite links locked. Emergency network online.</div>
        
        {logs.map((log, idx) => {
          let textClass = "text-slate-300";
          if (log.startsWith("cmd_usr")) textClass = "text-cyan-400 font-semibold";
          else if (log.includes("Success")) textClass = "text-emerald-400 font-bold";
          else if (log.includes("CRITICAL") || log.includes("ALERT")) textClass = "text-red-400 animate-pulse font-bold";
          else if (log.includes("disaster-x-ai:")) textClass = "text-blue-300";
          
          return (
            <div key={idx} className={`${textClass} leading-relaxed break-words`}>
              {log}
            </div>
          );
        })}
        {isProcessing && (
          <div className="flex items-center gap-1 text-slate-400 animate-pulse">
            <Cpu className="w-3.5 h-3.5 animate-spin" />
            <span>Analyzing query vectors...</span>
          </div>
        )}
      </div>

      {/* Input bar */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-white/5 bg-[#0a0d14] flex gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type e.g., 'simulate fire' or 'show flood'..."
            className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-blue-500/50 placeholder:text-slate-600 focus:ring-1 focus:ring-blue-500/20"
          />
          <Sparkles className="absolute right-3 top-2.5 w-3.5 h-3.5 text-blue-500/50 pointer-events-none" />
        </div>
        <button
          type="submit"
          disabled={isProcessing}
          className="bg-blue-600/90 hover:bg-blue-600 border border-blue-500/30 text-white rounded-lg px-3 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send className="w-3.5 h-3.5" />
          <span>RUN</span>
        </button>
      </form>
    </div>
  );
}
