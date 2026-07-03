"use client";

import { useState } from "react";
import { Shield, Fingerprint, ScanFace, Lock, Mail, User, Phone, CheckCircle, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface AuthScreenProps {
  onLoginSuccess: (user: { name: string; role: string; email: string }) => void;
}

export default function AuthScreen({ onLoginSuccess }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("commander@disasterx.ai");
  const [password, setPassword] = useState("••••••••");
  const [name, setName] = useState("Incident Commander");
  const [role, setRole] = useState("GOVT_OFFICER");
  const [authMode, setAuthMode] = useState<"form" | "biometric" | "otp">("form");
  const [biometricType, setBiometricType] = useState<"fingerprint" | "face" | null>(null);
  const [biometricProgress, setBiometricProgress] = useState(0);
  const [otpCode, setOtpCode] = useState("");
  const [error, setError] = useState("");

  const handleCredentialsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError("Please specify email address.");
      return;
    }
    setError("");
    // Trigger MFA OTP step to simulate enterprise security
    setAuthMode("otp");
  };

  const triggerBiometricScan = (type: "fingerprint" | "face") => {
    setError("");
    setBiometricType(type);
    setAuthMode("biometric");
    setBiometricProgress(0);

    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      setBiometricProgress(progress);
      if (progress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          onLoginSuccess({
            name: name || "Officer Admin",
            role: role,
            email: email,
          });
        }, 600);
      }
    }, 150);
  };

  const handleOtpVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length === 6) {
      onLoginSuccess({
        name: name,
        role: role,
        email: email,
      });
    } else {
      setError("MFA security token must be exactly 6 digits.");
    }
  };

  return (
    <div className="w-full max-w-md mx-auto glass-panel rounded-3xl border border-white/10 p-8 shadow-2xl relative overflow-hidden bg-[#0d121d]/90">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-amber-500 to-red-500"></div>

      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 mb-4 shadow-[0_0_15px_rgba(59,130,246,0.15)]">
          <Shield className="w-7 h-7 text-blue-400" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-white font-display">DISASTER-X SECURE</h2>
        <p className="text-xs text-slate-400 mt-1 font-mono">// Cryptographic Response Credentials</p>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-950/40 border border-red-500/20 rounded-xl text-xs text-red-400 font-mono">
          🚨 {error}
        </div>
      )}

      <AnimatePresence mode="wait">
        {authMode === "form" && (
          <motion.div
            key="form"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.2 }}
          >
            <form onSubmit={handleCredentialsSubmit} className="space-y-4">
              {!isLogin && (
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1.5 font-mono">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-black/40 border border-white/5 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500/40 focus:ring-1 focus:ring-blue-500/10"
                      placeholder="Jane Doe"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1.5 font-mono">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-black/40 border border-white/5 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500/40 focus:ring-1 focus:ring-blue-500/10"
                    placeholder="name@agency.gov"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1.5 font-mono">Access Key Code</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-black/40 border border-white/5 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500/40 focus:ring-1 focus:ring-blue-500/10"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1.5 font-mono">Command Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-black/60 border border-white/5 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500/40"
                >
                  <option value="CITIZEN">Citizen (SOS, Local Reports, Safe Zones)</option>
                  <option value="VOLUNTEER">Volunteer / Responder (Rescue Mission, Navigation)</option>
                  <option value="GOVT_OFFICER">Incident Commander / Govt (Resource Dispatch, AI Predict)</option>
                  <option value="ADMIN">Super Admin (System Monitoring, Audit logs)</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white rounded-xl py-3 text-sm font-semibold transition-colors mt-2 shadow-[0_4px_20px_rgba(37,99,235,0.2)]"
              >
                {isLogin ? "Authenticate Command Console" : "Register Credentials"}
              </button>
            </form>

            {/* Biometric quick entry options */}
            <div className="mt-6 border-t border-white/5 pt-6 text-center">
              <p className="text-[10px] uppercase tracking-widest font-mono text-slate-500 mb-4">Or Quick Access Biometrics</p>
              <div className="flex justify-center gap-4">
                <button
                  onClick={() => triggerBiometricScan("fingerprint")}
                  className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white/2 hover:bg-white/5 border border-white/5 w-24 transition-all"
                >
                  <Fingerprint className="w-6 h-6 text-amber-500 mb-2" />
                  <span className="text-[10px] text-slate-400 font-mono">Fingerprint</span>
                </button>
                <button
                  onClick={() => triggerBiometricScan("face")}
                  className="flex flex-col items-center justify-center p-3 rounded-2xl bg-white/2 hover:bg-white/5 border border-white/5 w-24 transition-all"
                >
                  <ScanFace className="w-6 h-6 text-blue-400 mb-2" />
                  <span className="text-[10px] text-slate-400 font-mono">Face ID</span>
                </button>
              </div>
            </div>

            <div className="text-center mt-6">
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="text-xs text-slate-400 hover:text-white transition-colors"
              >
                {isLogin ? "Need to register emergency role?" : "Already have security credentials?"}
              </button>
            </div>
          </motion.div>
        )}

        {authMode === "biometric" && (
          <motion.div
            key="biometric"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="text-center py-6 flex flex-col items-center"
          >
            <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest font-mono">
              Scanning Biometric Signature
            </h4>
            <p className="text-xs text-slate-400 mb-8 font-mono">
              {biometricType === "fingerprint" ? "Place finger on optical sensor" : "Align face in scanner boundary"}
            </p>

            <div className="relative w-36 h-36 flex items-center justify-center rounded-full bg-slate-900 border border-white/10 mb-8 shadow-inner">
              {/* Radar spin */}
              <div 
                className="absolute inset-0 rounded-full border border-blue-500/20"
                style={{ clipPath: "polygon(50% 50%, 100% 0, 100% 100%)", transform: `rotate(${biometricProgress * 3.6}deg)` }}
              />
              
              {/* Dynamic status ring */}
              <svg className="absolute w-full h-full transform -rotate-95">
                <circle
                  cx="72"
                  cy="72"
                  r="64"
                  stroke={biometricType === "fingerprint" ? "#f59e0b" : "#3b82f6"}
                  strokeWidth="3"
                  fill="transparent"
                  strokeDasharray={`${2 * Math.PI * 64}`}
                  strokeDashoffset={`${2 * Math.PI * 64 * (1 - biometricProgress / 100)}`}
                  className="transition-all duration-150"
                />
              </svg>

              {biometricType === "fingerprint" ? (
                <Fingerprint className={`w-14 h-14 ${biometricProgress === 100 ? "text-emerald-400" : "text-amber-500 animate-pulse"}`} />
              ) : (
                <ScanFace className={`w-14 h-14 ${biometricProgress === 100 ? "text-emerald-400" : "text-blue-400 animate-pulse"}`} />
              )}
            </div>

            <div className="w-full bg-black/40 h-1.5 rounded-full overflow-hidden mb-6">
              <div 
                className="bg-blue-500 h-full transition-all duration-150"
                style={{ width: `${biometricProgress}%` }}
              />
            </div>

            <button
              onClick={() => setAuthMode("form")}
              className="text-xs text-slate-400 hover:text-white transition-colors"
            >
              Cancel Scan
            </button>
          </motion.div>
        )}

        {authMode === "otp" && (
          <motion.div
            key="otp"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <div className="text-center mb-6">
              <h4 className="text-sm font-bold text-white mb-2 uppercase tracking-widest font-mono">MFA Security Token Required</h4>
              <p className="text-xs text-slate-400">
                A 6-digit cryptographic security code was sent to your registered terminal unit (+1 ••• ••• 88).
              </p>
            </div>

            <form onSubmit={handleOtpVerify} className="space-y-6">
              <div>
                <input
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="Enter 6-digit code (e.g. 123456)"
                  className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-center text-lg font-mono tracking-widest text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl py-3 text-sm font-semibold transition-colors shadow-[0_4px_20px_rgba(16,185,129,0.2)]"
              >
                Verify Code & Enter
              </button>

              <div className="flex justify-between text-xs text-slate-400 pt-2">
                <button
                  type="button"
                  onClick={() => setAuthMode("form")}
                  className="hover:text-white transition-colors"
                >
                  Back to credentials
                </button>
                <button
                  type="button"
                  className="hover:text-white transition-colors flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" /> Resend Code
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
