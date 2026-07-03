"use client";

import { useState, useEffect } from "react";
import { 
  AlertTriangle, Shield, HeartHandshake, PhoneCall, MapPin, 
  Upload, Radio, ShieldAlert, CheckSquare, Send, Compass,
  Truck, Activity, Users, Key, Play, Droplet, Wind, CloudRain
} from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, LineChart, Line } from "recharts";

// ==========================================
// CITIZEN DASHBOARD
// ==========================================
interface CitizenProps {
  onSosTriggered: () => void;
  onReportIncident: (report: any) => void;
  shelters: any[];
}

export function CitizenDashboard({ onSosTriggered, onReportIncident, shelters }: CitizenProps) {
  const [sosActive, setSosActive] = useState(false);
  const [sosCountdown, setSosCountdown] = useState(3);
  const [category, setCategory] = useState("FLOOD");
  const [severity, setSeverity] = useState("MEDIUM");
  const [description, setDescription] = useState("");
  const [fileAttached, setFileAttached] = useState<string | null>(null);
  const [aiReportDetails, setAiReportDetails] = useState<any | null>(null);

  // SOS Countdown Timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (sosActive && sosCountdown > 0) {
      timer = setTimeout(() => setSosCountdown(sosCountdown - 1), 1000);
    } else if (sosActive && sosCountdown === 0) {
      onSosTriggered();
      setSosActive(false);
      setSosCountdown(3);
      alert("EMERGENCY SIGNAL SENT! Coordinates locked. Emergency dispatch initiated.");
    }
    return () => clearTimeout(timer);
  }, [sosActive, sosCountdown, onSosTriggered]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const fileName = e.target.files[0].name;
      setFileAttached(fileName);
      
      // Simulate immediate AI inspection telemetry
      setAiReportDetails({
        status: "analyzing",
        filename: fileName
      });

      setTimeout(() => {
        setAiReportDetails({
          status: "done",
          assessment: category === "FIRE" ? "SEVERE_FLAME_PROPAGATION" : "SUBMERGED_VEHICLE_SURFACE",
          severity: "HIGH",
          confidence: 0.94,
          anomalies: ["Water line at 1.5m", "Road blockage adjacent", "Structural risk level: MEDIUM"]
        });
      }, 1500);
    }
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onReportIncident({
      title: `Citizen ${category.toLowerCase()} report`,
      description,
      category,
      severity: aiReportDetails?.severity || severity,
      latitude: 37.7749 + (Math.random() - 0.5) * 0.04,
      longitude: -122.4194 + (Math.random() - 0.5) * 0.04,
      mediaUrl: fileAttached || ""
    });
    setDescription("");
    setFileAttached(null);
    setAiReportDetails(null);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* SOS Panel */}
      <div className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center text-center relative overflow-hidden bg-red-950/20 border-red-500/20">
        <div className="absolute top-3 left-3 flex items-center gap-1 font-mono text-[9px] text-red-500 uppercase tracking-widest">
          <ShieldAlert className="w-3.5 h-3.5" /> Static Link Beacon
        </div>

        {sosActive ? (
          <div className="flex flex-col items-center justify-center h-48">
            <div className="text-6xl font-bold font-display text-red-500 animate-ping mb-2">{sosCountdown}</div>
            <p className="text-xs text-red-400 font-mono">Transmitting telemetry packets in {sosCountdown}s...</p>
            <button 
              onClick={() => { setSosActive(false); setSosCountdown(3); }}
              className="mt-6 border border-white/20 hover:bg-white/5 text-slate-300 rounded-lg px-4 py-1.5 text-xs font-semibold"
            >
              ABORT PACKET
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-6">
            <button
              onClick={() => setSosActive(true)}
              className="w-32 h-32 rounded-full bg-red-600 hover:bg-red-500 text-white font-bold tracking-widest text-lg pulse-crimson shadow-[0_0_30px_rgba(239,68,68,0.5)] border-4 border-red-400/30 transition-transform active:scale-95"
            >
              S O S
            </button>
            <h4 className="text-sm font-bold text-red-200 mt-6 tracking-wide">TRIGGER EMERGENCY BROADCAST</h4>
            <p className="text-xs text-slate-400 max-w-xs mt-1.5 leading-relaxed">
              Dispatch current location, telemetry nodes, and biometric state immediately to active emergency dispatchers.
            </p>
          </div>
        )}
      </div>

      {/* Incident Reporting Form */}
      <div className="glass-panel p-6 rounded-2xl bg-slate-900/50">
        <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4 border-b border-white/5 pb-2 font-display">Report Live Hazard Incident</h3>
        <form onSubmit={handleReportSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1">Hazard Category</label>
              <select 
                value={category} 
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-slate-200"
              >
                <option value="FLOOD">Flood Boundaries</option>
                <option value="FIRE">Wildfire / Smoke</option>
                <option value="ACCIDENT">Structural Damage</option>
                <option value="ROAD_DAMAGE">Road Blockages</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1">Observed Severity</label>
              <select 
                value={severity} 
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-slate-200"
              >
                <option value="LOW">Low Risk</option>
                <option value="MEDIUM">Medium / Localized</option>
                <option value="HIGH">High / Threatening</option>
                <option value="CRITICAL">Critical / Life Threat</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1">Incident Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide exact coordinates, structural risks, or victim details..."
              rows={2}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500/40"
            />
          </div>

          {/* Simulated File Upload with instant AI scan readout */}
          <div>
            <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1.5">Attach Drone/Camera Photo</label>
            <div className="flex gap-2">
              <label className="flex-1 bg-black/50 border border-dashed border-white/10 rounded-lg px-4 py-3 text-center cursor-pointer hover:bg-black/60 transition-colors flex items-center justify-center gap-2">
                <Upload className="w-4 h-4 text-slate-400" />
                <span className="text-xs text-slate-400 font-semibold">{fileAttached || "Upload file..."}</span>
                <input type="file" onChange={handleFileChange} className="hidden" accept="image/*" />
              </label>
            </div>
          </div>

          {aiReportDetails && (
            <div className="p-3 bg-blue-950/20 border border-blue-500/20 rounded-xl space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-mono text-blue-400 uppercase">
                <span className="flex items-center gap-1 font-bold"><Activity className="w-3.5 h-3.5 animate-spin" /> disaster-x-cv scan</span>
                <span>Conf: {Math.round(aiReportDetails.confidence * 100)}%</span>
              </div>
              {aiReportDetails.status === "analyzing" ? (
                <div className="text-[11px] text-slate-400 font-mono animate-pulse">Running tensor inference loops...</div>
              ) : (
                <div className="text-[11px] text-slate-300 font-mono">
                  <div>Detected: <b>{aiReportDetails.assessment}</b></div>
                  <div className="text-[10px] text-slate-400 mt-1 flex flex-wrap gap-1">
                    {aiReportDetails.anomalies.map((an: string, i: number) => (
                      <span key={i} className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-300">{an}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-500 text-white rounded-lg py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5"
          >
            <span>SUBMIT SECURITY REPORT</span>
          </button>
        </form>
      </div>

      {/* Shelter Locator Card */}
      <div className="glass-panel p-6 rounded-2xl md:col-span-2">
        <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4 border-b border-white/5 pb-2 font-display">Nearby Safe Camps & Refuges</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {shelters.map((shelter) => {
            const pct = Math.round((shelter.occupied / shelter.capacity) * 100);
            return (
              <div key={shelter.id} className="p-4 rounded-xl bg-black/30 border border-white/5 space-y-2">
                <div className="flex items-start justify-between">
                  <h4 className="font-semibold text-xs text-slate-200 line-clamp-1">{shelter.name}</h4>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/40 px-1.5 py-0.5 rounded">ONLINE</span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>Occupancy Index</span>
                    <span>{shelter.occupied}/{shelter.capacity} ({pct}%)</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <div className="flex flex-wrap gap-1 text-[8px] text-slate-400 font-mono">
                  {shelter.hasDoctors && <span className="bg-slate-800 px-1 rounded">⚕️ DOCTORS</span>}
                  {shelter.isPetFriendly && <span className="bg-slate-800 px-1 rounded">🐾 PETS</span>}
                  {shelter.isAccessible && <span className="bg-slate-800 px-1 rounded">♿ ACCESSIBLE</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// VOLUNTEER DASHBOARD
// ==========================================
export function VolunteerDashboard() {
  const [completedTasks, setCompletedTasks] = useState<string[]>([]);
  const [messages, setMessages] = useState<any[]>([
    { id: 1, sender: "Command HQ", text: "Heavy rain starting in Sector G. Stay vigilant.", time: "11:32" },
    { id: 2, sender: "Medic Unit 4", text: "Arrived at Presidio basecamp. Setting up surgical bays.", time: "11:35" }
  ]);
  const [newMessage, setNewMessage] = useState("");

  const toggleTask = (id: string) => {
    setCompletedTasks(prev => 
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    );
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    setMessages(prev => [
      ...prev,
      { id: Date.now(), sender: "You (Responder)", text: newMessage, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
    ]);
    setNewMessage("");
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Active Mission Telemetry */}
      <div className="glass-panel p-6 rounded-2xl md:col-span-2 space-y-4">
        <div className="flex items-center justify-between border-b border-white/5 pb-2">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-emerald-400 animate-spin" />
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider font-display">Active Mission Navigation</h3>
          </div>
          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/20 font-bold">ROUTE ENCRYPTED</span>
        </div>

        <div className="p-4 rounded-xl bg-black/40 border border-white/5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center font-mono">
          <div>
            <div className="text-[10px] text-slate-500 uppercase">Target Waypoint</div>
            <div className="text-sm font-bold text-slate-200">Presidio Shelter</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-500 uppercase">Distance Left</div>
            <div className="text-sm font-bold text-slate-200">1.24 Kilometers</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-500 uppercase">Estimated Arrival</div>
            <div className="text-sm font-bold text-emerald-400">4.5 Minutes</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-500 uppercase">Heading Vector</div>
            <div className="text-sm font-bold text-slate-200">312° Northwest</div>
          </div>
        </div>

        {/* Task checklist */}
        <div className="space-y-3 pt-2">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide flex items-center gap-1">
            <CheckSquare className="w-4 h-4 text-blue-400" /> Tactical Objectives checklist
          </h4>
          <div className="space-y-2 text-xs">
            {[
              { id: "task_1", text: "Establish contact with Presidio Shelter Manager (QR verification)" },
              { id: "task_2", text: "Unload MRE food packages from logistics vehicle" },
              { id: "task_3", text: "Verify medical status of emergency ICU wards" }
            ].map((task) => (
              <div 
                key={task.id} 
                onClick={() => toggleTask(task.id)}
                className="flex items-center gap-3 p-3 rounded-lg bg-black/20 hover:bg-black/35 border border-white/5 cursor-pointer transition-colors"
              >
                <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${completedTasks.includes(task.id) ? "bg-emerald-600 border-emerald-500" : "border-white/20"}`}>
                  {completedTasks.includes(task.id) && <span className="text-[10px] text-white">✓</span>}
                </div>
                <span className={`text-slate-300 ${completedTasks.includes(task.id) ? "line-through text-slate-500" : ""}`}>{task.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tactical Radio Chat Simulator */}
      <div className="glass-panel p-6 rounded-2xl flex flex-col h-[340px] bg-slate-900/50">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-4 border-b border-white/5 pb-2 font-display flex items-center gap-1.5">
          <Radio className="w-4 h-4 text-blue-400" /> Sector Group Radio
        </h3>
        
        <div className="flex-1 overflow-y-auto space-y-3 text-xs pr-1">
          {messages.map((msg) => (
            <div key={msg.id} className="p-2 rounded-lg bg-black/30 border border-white/5 space-y-0.5">
              <div className="flex justify-between text-[9px] font-mono text-slate-400">
                <span className="font-bold">{msg.sender}</span>
                <span>{msg.time}</span>
              </div>
              <p className="text-slate-200 font-mono text-[11px] leading-relaxed">{msg.text}</p>
            </div>
          ))}
        </div>

        <form onSubmit={handleSendMessage} className="mt-4 flex gap-1.5">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Radio transmission..."
            className="flex-1 bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
          />
          <button type="submit" className="bg-blue-600 hover:bg-blue-500 rounded-lg p-1.5 text-white">
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

// ==========================================
// GOVERNMENT DASHBOARD (Incident Commander)
// ==========================================
interface GovtProps {
  resources: any[];
  predictions: any[];
  onTriggerSimulation: (type: "fire" | "cyclone", payload: any) => void;
}

export function GovernmentDashboard({ resources, predictions, onTriggerSimulation }: GovtProps) {
  const [windSpeed, setWindSpeed] = useState(25);
  const [humidity, setHumidity] = useState(40);
  const [heading, setHeading] = useState(45);
  const [pressure, setPressure] = useState(965);

  // Transform resources for Recharts bar charts
  const resourceChartData = resources.map(res => ({
    name: res.name.split(" ")[0], // first word for clean charts
    Stock: res.quantity,
  }));

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Recharts resource level telemetry */}
      <div className="glass-panel p-6 rounded-2xl md:col-span-2 space-y-4 bg-slate-900/40">
        <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider border-b border-white/5 pb-2 font-display flex items-center gap-1.5">
          <Truck className="w-5 h-5 text-blue-400" /> Resource Inventory Allocations
        </h3>
        <div className="w-full h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={resourceChartData}>
              <XAxis dataKey="name" stroke="#8a939f" fontSize={10} tickLine={false} />
              <YAxis stroke="#8a939f" fontSize={10} tickLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px" }}
                labelStyle={{ color: "#94a3b8", fontWeight: "bold" }}
              />
              <Bar dataKey="Stock" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* PRE-DISASTER EARLY WARNING TELEMETRY SENSOR SCANNER */}
      <GovtEarlyWarningScanner onTriggerAlert={(locationName, type, lat, lng) => {
        // Trigger simulated alert callback
        onTriggerSimulation(type === "FIRE" ? "fire" : "cyclone", { heading: 45, pressure: 950, customAlert: true, locationName, lat, lng });
      }} />

      {/* AI Simulation Controllers */}
      <div className="glass-panel p-6 rounded-2xl md:col-span-3 space-y-4 bg-[#0a0f18]/60">
        <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider border-b border-white/5 pb-2 font-display">
          AI Predictive Simulation Controls
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Wildfire propagate sim */}
          <div className="p-4 rounded-xl bg-black/35 border border-white/5 space-y-4">
            <div className="flex items-center gap-2">
              <Wind className="w-4 h-4 text-red-400" />
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wide">Wildfire Cellular Propagation</h4>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">Wind Velocity ({windSpeed} kph)</label>
                <input 
                  type="range" min="5" max="60" value={windSpeed} onChange={(e) => setWindSpeed(parseInt(e.target.value))}
                  className="w-full accent-blue-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">Fuel Humidity ({humidity}%)</label>
                <input 
                  type="range" min="10" max="80" value={humidity} onChange={(e) => setHumidity(parseInt(e.target.value))}
                  className="w-full accent-blue-500"
                />
              </div>
            </div>
            <button
              onClick={() => onTriggerSimulation("fire", { windSpeed, humidity })}
              className="w-full bg-red-600 hover:bg-red-500 text-white rounded-lg py-2 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Play className="w-3.5 h-3.5" />
              <span>RUN WILDFIRE CELLULAR SIM</span>
            </button>
          </div>

          {/* Cyclone path prediction */}
          <div className="p-4 rounded-xl bg-black/35 border border-white/5 space-y-4">
            <div className="flex items-center gap-2">
              <CloudRain className="w-4 h-4 text-blue-400" />
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wide">USGS Cyclone Corridor Predictor</h4>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">Central Pressure ({pressure} hPa)</label>
                <input 
                  type="range" min="920" max="995" value={pressure} onChange={(e) => setPressure(parseInt(e.target.value))}
                  className="w-full accent-blue-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">Initial Heading ({heading}° NE)</label>
                <input 
                  type="range" min="0" max="180" value={heading} onChange={(e) => setHeading(parseInt(e.target.value))}
                  className="w-full accent-blue-500"
                />
              </div>
            </div>
            <button
              onClick={() => onTriggerSimulation("cyclone", { heading, pressure })}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white rounded-lg py-2 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Play className="w-3.5 h-3.5" />
              <span>FORECAST STORM TRACK VECTOR</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// ADMIN DASHBOARD
// ==========================================
interface AdminProps {
  logs: string[];
}

export function AdminDashboard({ logs }: AdminProps) {
  // Mock API usage stats
  const apiTrafficData = [
    { hour: "08:00", Requests: 120 },
    { hour: "09:00", Requests: 280 },
    { hour: "10:00", Requests: 450 },
    { hour: "11:00", Requests: 890 }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* System Telemetry Logs */}
      <div className="glass-panel p-6 rounded-2xl md:col-span-2 space-y-4">
        <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider border-b border-white/5 pb-2 font-display flex items-center gap-1.5">
          <Key className="w-5 h-5 text-blue-400" /> Active System Audit Logs
        </h3>
        <div className="bg-black/40 border border-white/5 p-4 rounded-xl h-60 overflow-y-auto space-y-2 font-mono text-[10px]">
          {logs.map((log, i) => (
            <div key={i} className="flex gap-2 text-slate-400 border-b border-white/5 pb-1">
              <span className="text-slate-500">[{new Date().toLocaleTimeString()}]</span>
              <span className="text-emerald-400 font-bold">INFO</span>
              <span className="text-slate-300">{log}</span>
            </div>
          ))}
          <div className="flex gap-2 text-slate-400">
            <span className="text-slate-500">[{new Date().toLocaleTimeString()}]</span>
            <span className="text-blue-400 font-bold">SYSTEM</span>
            <span className="text-slate-300">Heartbeat check complete. Cluster status: NORMAL.</span>
          </div>
        </div>
      </div>

      {/* Network Traffic */}
      <div className="glass-panel p-6 rounded-2xl space-y-4">
        <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider border-b border-white/5 pb-2 font-display flex items-center gap-1.5">
          <Activity className="w-5 h-5 text-cyan-400" /> API Gateway Load
        </h3>
        <div className="w-full h-44">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={apiTrafficData}>
              <XAxis dataKey="hour" stroke="#8a939f" fontSize={9} />
              <YAxis stroke="#8a939f" fontSize={9} />
              <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px" }} />
              <Line type="monotone" dataKey="Requests" stroke="#06b6d4" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-2 gap-2 text-center text-xs font-mono">
          <div className="p-2 bg-slate-900/60 rounded border border-white/5">
            <div className="text-[10px] text-slate-500">CPU Usage</div>
            <div className="font-bold text-slate-200">14.2%</div>
          </div>
          <div className="p-2 bg-slate-900/60 rounded border border-white/5">
            <div className="text-[10px] text-slate-500">Redis Cache</div>
            <div className="font-bold text-emerald-400">HIT (99.8%)</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// PRE-DISASTER EARLY WARNING TELEMETRY SENSOR SCANNER
// ==========================================
interface GovtEarlyWarningScannerProps {
  onTriggerAlert: (locationName: string, type: string, lat: number, lng: number) => void;
}

export function GovtEarlyWarningScanner({ onTriggerAlert }: GovtEarlyWarningScannerProps) {
  const [scanIndex, setScanIndex] = useState(0);
  const scanLogs = [
    "[INSAT-3DR] Multi-spectral scan: Brahmaputra region -> Soil moisture 94%",
    "[Seismic Hub Shimla] Ground vibrations: Tremor spike detected at 2.4Hz",
    "[CWC Dam Gauges] Mithi River flow level: +1.2m (Threshold alert)",
    "[IMD Cyclone Radar] Storm tracking heading: 285° (Odisha coast)",
    "[AWS Automated Rain Gauges] Rainfall: Assam Valley +25mm in 1 hour",
    "[INSAT-3D] Thermal Infrared scan: Uttarakhand forests -> hotspots normal",
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setScanIndex(prev => (prev + 1) % scanLogs.length);
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  const alerts = [
    { id: "al_1", locationName: "Assam Valley", type: "FLOOD", lat: 26.1433, lng: 91.7898, desc: "impending flash floods in 3h", prob: 92 },
    { id: "al_2", locationName: "Shimla, HP", type: "FIRE", lat: 31.1048, lng: 77.1734, desc: "high landslide / forest fire risk", prob: 88 },
    { id: "al_3", locationName: "Bhubaneswar, Odisha", type: "CYCLONE", lat: 20.2724, lng: 85.8338, desc: "impending cyclone Nisarga landfall", prob: 95 },
  ];

  return (
    <div className="glass-panel p-6 rounded-2xl space-y-4 bg-slate-900/40">
      <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider border-b border-white/5 pb-2 font-display flex items-center gap-1.5">
        <Activity className="w-5 h-5 text-red-500 animate-pulse" /> Active Pre-Disaster Early Warnings
      </h3>
      
      {/* Monospace live sensor scanner */}
      <div className="bg-black/60 p-3 rounded-lg border border-white/5 font-mono text-[9px] text-emerald-400 space-y-1 select-none">
        <div className="flex justify-between border-b border-white/5 pb-1 text-slate-500">
          <span>📡 LIVE SENSOR SCANNER</span>
          <span className="animate-pulse text-red-400">● SEC MONITORING</span>
        </div>
        <div className="truncate">{scanLogs[scanIndex]}</div>
      </div>

      {/* Warnings List */}
      <div className="space-y-2.5">
        {alerts.map((al) => (
          <div key={al.id} className="p-3 rounded-xl bg-black/20 border border-white/5 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-slate-200">{al.locationName}</span>
                <span className="text-[8px] font-mono font-bold bg-red-950 text-red-400 border border-red-500/20 px-1 py-0.2 rounded">{al.type}</span>
              </div>
              <p className="text-[10px] text-slate-400 leading-none">{al.desc}</p>
            </div>
            <div className="text-right flex flex-col items-end gap-1.5">
              <span className="text-[10px] font-mono text-red-400 font-bold">{al.prob}% Prob</span>
              <button
                onClick={() => onTriggerAlert(al.locationName, al.type, al.lat, al.lng)}
                className="bg-red-600 hover:bg-red-500 text-white text-[8px] font-bold px-2 py-1 rounded transition-colors"
              >
                DISPATCH SIREN
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

