"use client";

import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { 
  Shield, Globe, Activity, Users, MapPin, 
  Layers, Lock, LogOut, Radio, Terminal, Settings2, FileBarChart2 
} from "lucide-react";
import AuthScreen from "@/components/auth-screen";
import CommandCenter from "@/components/command-center";
import { 
  CitizenDashboard, VolunteerDashboard, 
  GovernmentDashboard, AdminDashboard 
} from "@/components/dashboards";

// Dynamically import map component to bypass Next.js SSR document reference errors
const GisMap = dynamic(() => import("@/components/gis-map"), { ssr: false });

// ==========================================
// 3D CANVAS VECTOR GLOBE COMPONENT
// ==========================================
function VectorGlobe() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = canvas.width;
    let height = canvas.height;
    let rotation = 0;
    let animationFrameId: number;

    // Generate sphere points (meridians and parallels)
    const points: { x: number; y: number; z: number }[] = [];
    const numLat = 10;
    const numLng = 16;
    const radius = 100;

    for (let i = 0; i <= numLat; i++) {
      const lat = (Math.PI * i) / numLat - Math.PI / 2;
      for (let j = 0; j < numLng; j++) {
        const lng = (Math.PI * 2 * j) / numLng;
        const x = radius * Math.cos(lat) * Math.cos(lng);
        const y = radius * Math.cos(lat) * Math.sin(lng);
        const z = radius * Math.sin(lat);
        points.push({ x, y, z });
      }
    }

    // Hazard coordinates on sphere
    const hazards = [
      { lat: 0.6, lng: 1.2, name: "SF" },
      { lat: -0.4, lng: -0.8, name: "Syd" },
      { lat: 0.9, lng: -2.3, name: "Lon" },
    ];

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      rotation += 0.004;

      const cosRot = Math.cos(rotation);
      const sinRot = Math.sin(rotation);

      // Center of canvas
      const cx = width / 2;
      const cy = height / 2;

      // Draw wireframe grid paths
      ctx.strokeStyle = "rgba(59, 130, 246, 0.15)";
      ctx.lineWidth = 1;

      // Draw latitudinal circles
      for (let i = 0; i <= numLat; i++) {
        ctx.beginPath();
        for (let j = 0; j <= numLng; j++) {
          const p = points[i * numLng + (j % numLng)];
          if (!p) continue;
          // Rotate around Z axis
          const rx = p.x * cosRot - p.y * sinRot;
          const ry = p.x * sinRot + p.y * cosRot;
          // Project to 2D
          const screenX = cx + rx;
          const screenY = cy + p.z;
          if (j === 0) ctx.moveTo(screenX, screenY);
          else ctx.lineTo(screenX, screenY);
        }
        ctx.stroke();
      }

      // Draw hotspots
      hazards.forEach((h) => {
        const x = radius * Math.cos(h.lat) * Math.cos(h.lng + rotation);
        const y = radius * Math.cos(h.lat) * Math.sin(h.lng + rotation);
        const z = radius * Math.sin(h.lat);

        // Render dot if on the facing side of the sphere (y > 0)
        if (y >= 0) {
          ctx.beginPath();
          ctx.arc(cx + x, cy + z, 4, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(239, 68, 68, 0.9)";
          ctx.fill();

          // Outer glowing ring
          ctx.beginPath();
          ctx.arc(cx + x, cy + z, 8 + Math.sin(Date.now() / 200) * 3, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(239, 68, 68, 0.4)";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  return <canvas ref={canvasRef} width="280" height="280" className="mx-auto" />;
}

// ==========================================
// MAIN APP COMPONENT
// ==========================================
export default function Page() {
  const [user, setUser] = useState<{ name: string; role: string; email: string } | null>(null);
  const [activeLayer, setActiveLayer] = useState("all");
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [logs, setLogs] = useState<string[]>([
    "System loaded. Type commands into terminal console."
  ]);

  // Initial Mock Data Stores (Syncs in memory)
  const [incidents, setIncidents] = useState<any[]>([
    {
      id: "rep_flood_1",
      title: "Severe Monsoon Waterlogging",
      description: "Water levels have risen up to 4 feet in Kurla and Dharavi low-lying areas. Municipal water pumps active.",
      category: "FLOOD",
      severity: "HIGH",
      status: "VERIFIED",
      latitude: 19.0600,
      longitude: 72.8800,
      mediaUrl: "",
      createdAt: new Date(),
    },
    {
      id: "rep_fire_1",
      title: "MIDC Industrial Fire (Navi Mumbai)",
      description: "Chemical containment fire propagating due to dry winds. Thermal plumes detected.",
      category: "FIRE",
      severity: "CRITICAL",
      status: "DISPATCHED",
      latitude: 19.1000,
      longitude: 73.0100,
      mediaUrl: "",
      createdAt: new Date(),
    },
    {
      id: "rep_accident_1",
      title: "Landslide / Retaining Wall Collapse",
      description: "Debris blocking traffic on Ghatkopar hillside road. Responders on site.",
      category: "ACCIDENT",
      severity: "MEDIUM",
      status: "SUBMITTED",
      latitude: 19.0860,
      longitude: 72.9080,
      mediaUrl: "",
      createdAt: new Date(),
    },
    {
      id: "rep_flood_2",
      title: "Brahmaputra Basin Flash Floods (Assam)",
      description: "Brahmaputra River flow levels exceeded critical hazard mark. Responders utilizing motorboats.",
      category: "FLOOD",
      severity: "CRITICAL",
      status: "VERIFIED",
      latitude: 26.1433,
      longitude: 91.7898,
      mediaUrl: "",
      createdAt: new Date(),
    },
    {
      id: "rep_cyclone_2",
      title: "Cyclone Nisarga Sea surge (Odisha Coast)",
      description: "Severe weather monitoring station detected wave surges up to 3 meters. Active evacs in place.",
      category: "FLOOD",
      severity: "CRITICAL",
      status: "DISPATCHED",
      latitude: 20.2724,
      longitude: 85.8338,
      mediaUrl: "",
      createdAt: new Date(),
    },
    {
      id: "rep_seismic_1",
      title: "Seismic Tremor NCR Anomaly (Delhi)",
      description: "Seismograph detected 4.8 magnitude seismic tremor. Structural teams inspecting Delhi Metro segments.",
      category: "ACCIDENT",
      severity: "HIGH",
      status: "VERIFIED",
      latitude: 28.6139,
      longitude: 77.2090,
      mediaUrl: "",
      createdAt: new Date(),
    }
  ]);

  const [shelters, setShelters] = useState<any[]>([
    {
      id: "she_1",
      name: "Kurla Municipal High School (Safe Zone A)",
      latitude: 19.0710,
      longitude: 72.8870,
      capacity: 500,
      occupied: 185,
      foodStock: "HIGH",
      waterStock: "HIGH",
      hasDoctors: true,
      hasBeds: true,
      isWomenFriendly: true,
      isChildrenFriendly: true,
      isPetFriendly: true,
      isAccessible: true,
    },
    {
      id: "she_2",
      name: "Sion Relief Camp & Medical Refuge (Safe Zone B)",
      latitude: 19.0390,
      longitude: 72.8620,
      capacity: 350,
      occupied: 295,
      foodStock: "MEDIUM",
      waterStock: "LOW",
      hasDoctors: false,
      hasBeds: true,
      isWomenFriendly: true,
      isChildrenFriendly: true,
      isPetFriendly: false,
      isAccessible: true,
    },
    {
      id: "she_3",
      name: "Guwahati Stadium Civic Shelter (Safe Zone C)",
      latitude: 26.1400,
      longitude: 91.7910,
      capacity: 1200,
      occupied: 450,
      foodStock: "HIGH",
      waterStock: "HIGH",
      hasDoctors: true,
      hasBeds: true,
      isWomenFriendly: true,
      isChildrenFriendly: true,
      isPetFriendly: true,
      isAccessible: true,
    },
    {
      id: "she_4",
      name: "Odisha Coastal Refuge (Safe Zone D)",
      latitude: 20.2750,
      longitude: 85.8350,
      capacity: 800,
      occupied: 710,
      foodStock: "MEDIUM",
      waterStock: "HIGH",
      hasDoctors: true,
      hasBeds: true,
      isWomenFriendly: true,
      isChildrenFriendly: true,
      isPetFriendly: false,
      isAccessible: true,
    }
  ]);

  const [hospitals] = useState<any[]>([
    {
      id: "hos_1",
      name: "Sion Lokmanya Tilak Municipal General Hospital",
      latitude: 19.0370,
      longitude: 72.8600,
      totalBeds: 800,
      availableBeds: 110,
      icuBeds: 90,
      availableIcu: 15,
      ventilators: 60,
      hasAmbulance: true,
      phone: "+91-22-2407-6381",
    },
    {
      id: "hos_2",
      name: "Guwahati Medical College Trauma Center",
      latitude: 26.1200,
      longitude: 91.7800,
      totalBeds: 600,
      availableBeds: 140,
      icuBeds: 70,
      availableIcu: 18,
      ventilators: 40,
      hasAmbulance: true,
      phone: "+91-361-218-0000",
    },
    {
      id: "hos_3",
      name: "AIIMS Trauma Center (New Delhi)",
      latitude: 28.5672,
      longitude: 77.2100,
      totalBeds: 1000,
      availableBeds: 180,
      icuBeds: 120,
      availableIcu: 25,
      ventilators: 90,
      hasAmbulance: true,
      phone: "+91-11-2658-8500",
    }
  ]);

  const [predictions, setPredictions] = useState<any[]>([
    {
      id: "pred_cyclone_1",
      type: "CYCLONE",
      latitude: 18.9000,
      longitude: 72.7000,
      boundaryJson: JSON.stringify([
        [72.6500, 18.8200],
        [72.7200, 18.9500],
        [72.8000, 19.0800],
        [72.8800, 19.2200]
      ]),
      confidenceScore: 0.92,
      expectedTimeline: "6 hours until coastal landfall",
    }
  ]);

  const [resources, setResources] = useState<any[]>([
    { id: "1", name: "Rescue Boats & Life Vest Units", category: "LOGISTICS", quantity: 25 },
    { id: "2", name: "Trauma Surgical Kits", category: "MEDICAL", quantity: 120 },
    { id: "3", name: "MRE Ration Meal Packs", category: "FOOD", quantity: 350 },
    { id: "4", name: "Clean Water Tankers", category: "WATER", quantity: 30 }
  ]);

  // Terminal command pipeline executor
  const handleExecuteCommand = (actionType: string, payload?: any) => {
    switch (actionType) {
      case "SET_LAYER":
        setActiveLayer(payload);
        break;

      case "SIMULATE_FIRE":
        // Generate and append mock fire propagation boundary coordinates
        const fireSimId = `pred_fire_${Date.now()}`;
        const centerLat = 19.1000;
        const centerLng = 73.0100;
        
        const boundaryPoints = [];
        for (let i = 0; i < 8; i++) {
          const angle = (Math.PI * 2 / 8) * i;
          boundaryPoints.push([
            centerLng + Math.sin(angle) * 0.015,
            centerLat + Math.cos(angle) * 0.012
          ]);
        }
        boundaryPoints.push(boundaryPoints[0]); // close polygon

        const newFirePrediction = {
          id: fireSimId,
          type: "FIRE",
          latitude: centerLat,
          longitude: centerLng,
          boundaryJson: JSON.stringify(boundaryPoints),
          confidenceScore: 0.88,
          expectedTimeline: "Immediate spread boundary",
        };

        setPredictions((prev) => [newFirePrediction, ...prev]);
        setSelectedItem(newFirePrediction); // Pan map to prediction
        break;

      case "TRIGGER_SOS":
        // Add SOS incident marker centered on map view
        const sosIncident = {
          id: `sos_${Date.now()}`,
          title: "🚨 CRITICAL BEACON TRIGGERED",
          description: "MFA verified citizen SOS distress alert transmitting live location.",
          category: "ACCIDENT",
          severity: "CRITICAL",
          status: "SUBMITTED",
          latitude: 19.0760,
          longitude: 72.8777,
          createdAt: new Date()
        };
        setIncidents((prev) => [sosIncident, ...prev]);
        setSelectedItem(sosIncident);
        break;
        
      default:
        break;
    }
  };

  // Triggered when a Citizen logs an incident via dashboard form
  const handleReportIncident = (newReport: any) => {
    const reportWithId = {
      id: `rep_${Date.now()}`,
      status: "SUBMITTED",
      ...newReport,
      createdAt: new Date()
    };
    setIncidents((prev) => [reportWithId, ...prev]);
    setSelectedItem(reportWithId); // Zoom map to newly reported incident
    setLogs((prev) => [
      ...prev,
      `📋 disaster-x-system: Logged report ${reportWithId.id} [${newReport.category}]`,
      `🛰️ disaster-x-ai: Instantly routed coordinates to rescue squads.`
    ]);
  };

  // Triggered when Government Commander triggers predictive forecast simulations
  const handleTriggerSimulation = (type: "fire" | "cyclone", payload: any) => {
    if (payload.customAlert) {
      const customIncident = {
        id: `alert_${Date.now()}`,
        title: `⚠️ EARLY WARNING: ${payload.locationName}`,
        description: `National sensors detected active pre-disaster risk profile of [${type.toUpperCase()}] at coordinates. Sirens dispatched.`,
        category: type === "fire" ? "FIRE" : "FLOOD",
        severity: "CRITICAL",
        status: "SUBMITTED",
        latitude: payload.lat,
        longitude: payload.lng,
        createdAt: new Date()
      };
      setIncidents(prev => [customIncident, ...prev]);
      setSelectedItem(customIncident); // Center map on coordinate
      setLogs(prev => [
        ...prev,
        `🚨 early-warning: [${type.toUpperCase()}] critical alert triggered for ${payload.locationName}.`,
        `📡 disaster-x-system: Broadcasted local warning siren to citizen devices.`,
        `📦 logistics: Dispatched emergency response units to coordinate point [${payload.lat}, ${payload.lng}].`
      ]);
      return;
    }

    setLogs((prev) => [
      ...prev,
      `🧮 disaster-x-ai: Compiling simulation parameters for [${type.toUpperCase()}]`,
      `🌡️ Params: ${JSON.stringify(payload)}`,
      `📡 disaster-x-ai: Broadcasting predictions overlays to GIS Map layers...`
    ]);

    if (type === "fire") {
      handleExecuteCommand("SIMULATE_FIRE");
    } else {
      // Simulate cyclone tracking path vectors
      const cycloneSimId = `pred_cyc_${Date.now()}`;
      const startLat = 18.9000;
      const startLng = 72.7000;
      const headingRad = (payload.heading * Math.PI) / 180;
      
      const trackPoints = [];
      for (let i = 0; i < 6; i++) {
        const stepOffset = i * 0.02;
        trackPoints.push([
          startLng + Math.sin(headingRad) * stepOffset,
          startLat + Math.cos(headingRad) * stepOffset
        ]);
      }

      const newCyclonePrediction = {
        id: cycloneSimId,
        type: "CYCLONE",
        latitude: startLat,
        longitude: startLng,
        boundaryJson: JSON.stringify(trackPoints),
        confidenceScore: 0.90,
        expectedTimeline: `${payload.pressure} hPa - Forecast vector plotting`,
      };

      setPredictions((prev) => [newCyclonePrediction, ...prev]);
      setSelectedItem(newCyclonePrediction);
    }
  };

  const triggerSosSignal = () => {
    handleExecuteCommand("TRIGGER_SOS");
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-[#06080d] hud-grid relative">
      {/* GLOBAL HUD GLOW TOP OVERLAY */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-blue-500/30 to-transparent" />

      {/* TOP EMERGENCY ALERT TICKER */}
      <div className="bg-red-950/20 border-b border-red-500/10 text-red-400 py-1.5 px-6 flex items-center justify-between text-xs overflow-hidden select-none">
        <div className="flex items-center gap-2 font-bold font-mono">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
          </span>
          <span>CRITICAL NDMA TELEMETRY ALERT</span>
        </div>
        <div className="flex-1 mx-8 overflow-hidden relative h-4">
          <div className="absolute animate-[marquee_20s_linear_infinite] whitespace-nowrap text-[11px] font-mono tracking-wide text-slate-300">
            🌀 ARABIAN SEA CYCLONE FORECASTED HEADED NORTHEAST (LANDFALL 6H) • 🌊 MITHI RIVER LEVEL CRITICAL (BMC EMERGENCY DEPLOYED) • 🏠 KURLA MUNICIPAL SHELTER AT 85% CAPACITY • ⚕️ SION CLINICAL QUEUE ACTIVE.
          </div>
        </div>
        <div className="font-mono text-[10px] text-slate-400">
          SECURE NODE: IN-MUM-BMC-99
        </div>
      </div>

      {/* MAIN LAYOUT */}
      {!user ? (
        // LANDING PAGE - INTRO SYSTEM VIEW
        <main className="flex-1 flex flex-col p-6 lg:p-12 w-full max-w-7xl mx-auto space-y-12">
          {/* TOP DECK HEADER */}
          <div className="flex items-center justify-between border-b border-white/5 pb-6">
            <div className="flex items-center gap-2">
              <Shield className="w-6 h-6 text-blue-500 animate-pulse" />
              <span className="font-display font-bold text-lg tracking-widest text-white">DISASTER-X <span className="text-blue-500">AI</span></span>
            </div>
            <div className="flex items-center gap-4">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest font-bold">BMC operations center link live</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Side: Tagline & Interactive stats */}
            <div className="lg:col-span-7 space-y-8 text-left">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 bg-blue-950/30 border border-blue-500/20 rounded-full px-4 py-1 text-xs text-blue-400 font-semibold font-mono tracking-wider">
                  🛰️ MULTI-SPECTRAL GEOSPATIAL INTELLIGENCE
                </div>
                <h1 className="text-4xl lg:text-7xl font-bold tracking-tight leading-none text-white font-display">
                  PREDICT.<br />
                  RESPOND.<br />
                  <span className="bg-gradient-to-r from-red-500 via-amber-400 to-emerald-400 bg-clip-text text-transparent">SAVE LIVES.</span>
                </h1>
                <p className="text-sm lg:text-base text-slate-400 leading-relaxed max-w-xl font-mono">
                  SaaS Unified Operations Platform orchestrating AI cellular wild fire models, cyclonic path track vectors, BMC logistics dispatch pipelines, and emergency SOS alerts.
                </p>
              </div>

              {/* Dynamic Telemetry Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4">
                <div className="p-3 bg-slate-900/40 border border-white/5 rounded-xl glass-panel text-center">
                  <div className="text-2xl font-bold font-display text-red-500">03</div>
                  <div className="text-[9px] text-slate-500 font-mono uppercase tracking-wider">Active Hazards</div>
                </div>
                <div className="p-3 bg-slate-900/40 border border-white/5 rounded-xl glass-panel text-center">
                  <div className="text-2xl font-bold font-display text-emerald-400">420+</div>
                  <div className="text-[9px] text-slate-500 font-mono uppercase tracking-wider">NDRF Responders</div>
                </div>
                <div className="p-3 bg-slate-900/40 border border-white/5 rounded-xl glass-panel text-center">
                  <div className="text-2xl font-bold font-display text-blue-400">03</div>
                  <div className="text-[9px] text-slate-500 font-mono uppercase tracking-wider">Relief Camps</div>
                </div>
                <div className="p-3 bg-slate-900/40 border border-white/5 rounded-xl glass-panel text-center">
                  <div className="text-2xl font-bold font-display text-amber-500">&lt;1.2s</div>
                  <div className="text-[9px] text-slate-500 font-mono uppercase tracking-wider">Telemetry Latency</div>
                </div>
              </div>
            </div>

            {/* Right Side: Rotating globe canvas and Credentials form */}
            <div className="lg:col-span-5 flex flex-col items-center gap-6 w-full">
              <div className="w-full glass-panel border border-white/5 bg-[#0b0e14]/90 p-4 rounded-3xl space-y-4">
                {/* Globe chassis */}
                <div className="relative bg-black/40 border border-white/5 rounded-2xl py-4 overflow-hidden">
                  <VectorGlobe />
                  <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 text-center pointer-events-none w-full">
                    <div className="text-[8px] uppercase tracking-widest text-slate-500 font-mono">Satellite Node: INSAT-3DR</div>
                    <div className="text-[9px] font-bold text-slate-400 font-mono">LAT: 19.0760° N | LNG: 72.8777° E</div>
                  </div>
                </div>

                <AuthScreen onLoginSuccess={(u) => setUser(u)} />
              </div>
            </div>
          </div>

          {/* Features Row */}
          <div className="border-t border-white/5 pt-12 space-y-6">
            <h3 className="text-xs font-bold tracking-widest font-mono text-slate-500 uppercase text-center">
              SYSTEM CAPABILITIES INTEGRATED
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-left">
              {[
                { title: "Geospatial GIS Map", desc: "Monitored CartoDB Dark Voyager overlays drawing live disaster corridors, road blockages, and evacuation routes." },
                { title: "AI Predictive Engines", desc: "FastAPI-backed simulations projecting wind-velocity fire cells and Coriolis cyclone trajectories." },
                { title: "MFA Biometric Core", desc: "Dual security login incorporating simulated optical fingerprint scanners and facial node telemetry detectors." },
                { title: "Logistic Supply Dispatch", desc: "Unified inventories tracking water tankers, search helicopters, and ration packs with real-time updates." }
              ].map((f, i) => (
                <div key={i} className="p-4 rounded-2xl bg-slate-900/30 border border-white/5 space-y-2">
                  <h4 className="font-bold text-xs text-slate-200 tracking-wider font-display uppercase">{f.title}</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed font-mono">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </main>
      ) : (
        // LIVE COMMAND CENTER SUITE (AUTHENTICATED HUD VIEW)
        <div className="flex-1 flex flex-col overflow-hidden">
          
          {/* Header Panel */}
          <header className="bg-[#0b0e14]/90 border-b border-white/10 px-6 py-4 flex items-center justify-between z-10 glass-panel">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center">
                <Shield className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white tracking-widest font-display uppercase">DISASTER-X OPERATIONS</h2>
                <div className="flex items-center gap-1 text-[10px] text-slate-400 font-mono">
                  <MapPin className="w-3 h-3 text-red-400 animate-pulse" /> MUMBAI REGION INCIDENT NODE • ACTIVE CONSOLE
                </div>
              </div>
            </div>

            {/* Layer Control Bar */}
            <div className="hidden lg:flex items-center gap-2 bg-black/40 border border-white/5 rounded-xl p-1 font-mono text-[10px]">
              {[
                { id: "all", name: "All Overlays" },
                { id: "fire", name: "🔥 Wildfire" },
                { id: "flood", name: "🌊 Flood Zones" },
                { id: "cyclone", name: "🌀 Cyclone Path" },
                { id: "infrastructure", name: "🏠 Infrastructure" },
              ].map((layer) => (
                <button
                  key={layer.id}
                  onClick={() => setActiveLayer(layer.id)}
                  className={`px-3 py-1.5 rounded-lg transition-colors font-semibold ${activeLayer === layer.id ? "bg-blue-600/20 text-blue-400 border border-blue-500/30" : "text-slate-400 hover:text-white"}`}
                >
                  {layer.name}
                </button>
              ))}
            </div>

            {/* Operator Telemetry card */}
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-xs font-bold text-slate-200">{user.name}</div>
                <div className="text-[10px] font-mono text-emerald-400 font-semibold">{user.role} ROLE</div>
              </div>
              
              <button 
                onClick={() => setUser(null)}
                className="p-2 rounded-xl bg-red-950/20 border border-red-500/20 text-red-400 hover:bg-red-900/30 transition-colors"
                title="Lock Terminal"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Interactive GIS HUD Work Space Grid */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-5 p-6 gap-6 overflow-hidden">
            
            {/* GIS Map Canvas Panel (Span 3 Columns) */}
            <div className="lg:col-span-3 h-[450px] lg:h-auto flex flex-col">
              <GisMap
                activeLayer={activeLayer}
                onItemSelect={(item) => setSelectedItem(item)}
                selectedItem={selectedItem}
                incidents={incidents}
                shelters={shelters}
                hospitals={hospitals}
                predictions={predictions}
              />
            </div>

            {/* HUD Dashboard details & Command Center (Span 2 Columns) */}
            <div className="lg:col-span-2 flex flex-col gap-6 overflow-y-auto pr-1">
              
              {/* Dynamic Interactive Role Sub-Dashboard */}
              <div className="glass-panel p-6 rounded-2xl bg-[#090d16]/75 relative">
                <div className="absolute top-3 right-3 text-[9.5px] font-mono text-slate-500 uppercase tracking-widest flex items-center gap-1 select-none">
                  <Activity className="w-3 h-3 text-blue-400" /> Operational Console
                </div>
                
                {user.role === "CITIZEN" && (
                  <CitizenDashboard 
                    onSosTriggered={triggerSosSignal}
                    onReportIncident={handleReportIncident}
                    shelters={shelters}
                  />
                )}
                
                {user.role === "VOLUNTEER" && (
                  <VolunteerDashboard />
                )}
                
                {user.role === "GOVT_OFFICER" && (
                  <GovernmentDashboard 
                    resources={resources}
                    predictions={predictions}
                    onTriggerSimulation={handleTriggerSimulation}
                  />
                )}
                
                {user.role === "ADMIN" && (
                  <AdminDashboard logs={logs} />
                )}
              </div>

              {/* SpaceX-Inspired Terminal Command Bar */}
              <div className="flex-1 min-h-[220px]">
                <CommandCenter 
                  onExecuteCommand={handleExecuteCommand}
                  logs={logs}
                  setLogs={setLogs}
                />
              </div>

            </div>

          </div>

        </div>
      )}
    </div>
  );
}
