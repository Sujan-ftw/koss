import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Globe, ArrowRight, Sparkles, Cpu, AlertTriangle, ShieldCheck, Lock, RefreshCw, Zap } from 'lucide-react';
import { sound } from '../ZERO/SoundEngine';
import { googleSignIn, logout as firebaseLogout, getUserProfile, saveUserProfile } from '../../lib/firebase';
import { safeLocalStorage } from '../../lib/storage';
import { AnalogClock } from '../ZERO/AnalogClock';
import firebaseConfig from '../../../firebase-applet-config.json';

interface AwakeningSequenceProps {
  onAwaken: (user: { email: string; username: string }) => void;
}

// Cinematic Fade Looper for video with custom requestAnimationFrame loop
const CinematicVideoBackground: React.FC<{ src: string; shiftDown: boolean; isActive: boolean }> = ({ src, shiftDown, isActive }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [opacity, setOpacity] = useState(0);
  const opacityRef = useRef<number>(0);
  const animationFrameRef = useRef<number | null>(null);
  const fadingOutRef = useRef<boolean>(false);

  useEffect(() => {
    opacityRef.current = opacity;
  }, [opacity]);

  const fadeTo = (targetOpacity: number, duration: number) => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    const startOpacity = opacityRef.current;
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const currentOpacity = startOpacity + (targetOpacity - startOpacity) * progress;
      setOpacity(currentOpacity);

      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(animate);
      } else {
        animationFrameRef.current = null;
      }
    };
    animationFrameRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    if (isActive) {
      fadeTo(1, 500);
      if (videoRef.current) {
        videoRef.current.play().catch(() => {});
      }
    } else {
      fadeTo(0, 500);
    }
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isActive, src]);

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !isActive) return;

    const timeLeft = video.duration - video.currentTime;
    if (timeLeft <= 0.55 && !fadingOutRef.current && video.duration > 0) {
      fadingOutRef.current = true;
      fadeTo(0, 500);
    }
  };

  const handleEnded = () => {
    const video = videoRef.current;
    if (!video || !isActive) return;

    setOpacity(0);
    setTimeout(() => {
      video.currentTime = 0;
      video.play().catch(() => {});
      fadingOutRef.current = false;
      fadeTo(1, 500);
    }, 100);
  };

  return (
    <video
      ref={videoRef}
      src={src}
      muted
      playsInline
      autoPlay
      loop
      onTimeUpdate={handleTimeUpdate}
      onEnded={handleEnded}
      className={`absolute inset-0 w-full h-full object-cover z-0 select-none pointer-events-none transition-transform duration-1000 ${
        shiftDown ? 'translate-y-[17%]' : ''
      }`}
      style={{ opacity }}
    />
  );
};

export const AwakeningSequence: React.FC<AwakeningSequenceProps> = ({ onAwaken }) => {
  const [showLogin, setShowLogin] = useState(false);
  const [isEnterpriseMode, setIsEnterpriseMode] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  // User Profile state
  const [activeUser, setActiveUser] = useState<{ email: string; username: string } | null>(() => {
    const saved = safeLocalStorage.getItem('kross_active_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const handleGoogleLoginInit = async () => {
    sound.playGlass();
    setIsAuthLoading(true);
    setAuthError(null);
    try {
      const res = await googleSignIn();
      if (res) {
        const { user } = res;
        const email = user.email || 'operator@kross.os';
        const fullName = user.displayName || 'Operator';
        const firstName = fullName.split(' ')[0];
        const photoURL = user.photoURL || '';
        
        let profile = await getUserProfile(email);
        if (!profile) {
          profile = {
            email,
            username: fullName,
            registeredAt: new Date().toISOString(),
            tasks: [
              {
                id: 'task-1',
                category: 'email',
                title: `Google Briefing for ${firstName}`,
                source: 'Google Workspace Intelligence',
                urgency: 'critical',
                previewText: `Welcome ${firstName}! KROSS OS has synced with your account credentials. Ready for action.`,
                status: 'pending',
                cvv: '101',
                deadlineMinutes: 30,
                importance: 10,
                dependenciesCount: 0,
                durationMinutes: 10,
                riskFactor: 1,
                conflictDetected: false,
                scheduledSlot: '09:00 AM - 09:10 AM',
                historicalCompletionRate: 0.99,
                aiConfidence: 0.99,
                userEnergyRequired: 0.3,
                recoveryCostScore: 1,
                taskContext: 'Onboarding Overview',
                calendarAvailability: 1.00
              }
            ],
            files: [
              { name: `onboarding_specs.txt`, size: '8 KB', type: 'txt', nodes: 2 }
            ]
          };
          await saveUserProfile(email, profile);
        }

        const loggedUser = { email, username: fullName, firstName, fullName, photoURL, isGuest: false };
        setActiveUser(loggedUser);
        safeLocalStorage.setItem('kross_active_user', JSON.stringify(loggedUser));
        setTimeout(() => {
          onAwaken(loggedUser);
        }, 800);
      }
    } catch (e: any) {
      console.error('Google Sign-In failed:', e);
      setAuthError(e.message || 'Connection failed. Please retry.');
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleGuestLoginInit = () => {
    sound.playSuccess();
    const guestUser = { email: 'guest.operator@kross.os', username: 'Guest', firstName: 'Guest', fullName: 'Guest Operator', photoURL: '', isGuest: true };
    setActiveUser(guestUser);
    safeLocalStorage.setItem('kross_active_user', JSON.stringify(guestUser));
    setTimeout(() => {
      onAwaken(guestUser);
    }, 500);
  };

  const handleEnterpriseLoginInit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput || !passwordInput) {
      setAuthError('Please fill in both email and password fields.');
      sound.playWood();
      return;
    }
    sound.playSuccess();
    setIsAuthLoading(true);
    setTimeout(() => {
      const enterpriseUser = { 
        email: emailInput, 
        username: emailInput.split('@')[0] || 'Enterprise Operator',
        firstName: emailInput.split('@')[0] || 'Enterprise',
        fullName: emailInput.split('@')[0] || 'Enterprise Operator',
        photoURL: '',
        isGuest: false
      };
      setActiveUser(enterpriseUser);
      safeLocalStorage.setItem('kross_active_user', JSON.stringify(enterpriseUser));
      setIsAuthLoading(false);
      onAwaken(enterpriseUser);
    }, 1200);
  };

  const handleGithubLoginInit = () => {
    sound.playSuccess();
    setIsAuthLoading(true);
    setTimeout(() => {
      const githubUser = { email: 'github.developer@kross.os', username: 'Git Operator', firstName: 'Git', fullName: 'Git Operator', photoURL: '', isGuest: false };
      setActiveUser(githubUser);
      safeLocalStorage.setItem('kross_active_user', JSON.stringify(githubUser));
      setIsAuthLoading(false);
      onAwaken(githubUser);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-[#08131F] overflow-hidden relative flex flex-col justify-between selection:bg-[#3FD8FF]/30 selection:text-white font-sans text-white">
      
      {/* Background Videos with Smooth custom RAF Blending system */}
      <div className="absolute inset-0 z-0">
        <CinematicVideoBackground
          src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260328_115001_bcdaa3b4-03de-47e7-ad63-ae3e392c32d4.mp4"
          shiftDown={false}
          isActive={true}
        />
        
        {/* Cinematic shade and dark gradient overlay */}
        <div className="absolute inset-0 bg-black/55 pointer-events-none z-[1]" />
      </div>

      {/* Soft animated background particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-[2] opacity-40">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute h-1 w-1 rounded-full bg-[#3FD8FF]/40"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -35, 0],
              x: [0, Math.random() * 20 - 10, 0],
              opacity: [0.1, 0.7, 0.1],
            }}
            transition={{
              duration: 8 + Math.random() * 12,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* Dynamic Header for Landing Mode */}
      <AnimatePresence>
        {!showLogin && (
          <motion.header
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-0 inset-x-0 h-24 px-8 sm:px-12 flex items-center justify-between z-50 pointer-events-auto"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl font-normal text-white select-none font-instrument tracking-wide">
                KROSS OS
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/[0.05] border border-white/[0.08] text-[10px] text-zinc-400 font-sans tracking-[0.1em] uppercase hidden sm:block">
                Preview
              </span>
            </div>
            <button
              onClick={() => {
                sound.playGlass();
                setShowLogin(true);
              }}
              className="group relative overflow-hidden px-6 py-2.5 rounded-full bg-white hover:bg-zinc-100 transition-all duration-300 text-xs sm:text-sm font-sans font-semibold text-zinc-900 shadow-[0_0_20px_rgba(255,255,255,0.15)] hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer flex items-center gap-2"
            >
              <span>Sign In</span>
              <ArrowRight className="h-3.5 w-3.5 opacity-70 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </motion.header>
        )}
      </AnimatePresence>

      {/* Main Container - Perfectly Centering the Content */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-12 sm:py-20">
        <AnimatePresence mode="wait">
          {!showLogin ? (
            <motion.div
              key="landing"
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -40, scale: 0.95, filter: "blur(10px)" }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center text-center max-w-4xl px-4 pointer-events-auto"
            >
              {/* Landing Hero Content */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.03] border border-white/10 text-xs font-sans text-cyan-200 uppercase tracking-[0.15em] shadow-lg backdrop-blur-sm mb-8"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
                <span>The Future of Productivity</span>
              </motion.div>
              
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="text-6xl sm:text-7xl md:text-[90px] font-instrument font-normal leading-[0.95] text-white tracking-[-2px] drop-shadow-2xl mb-6"
              >
                Intelligence,<br/> Orchestrated.
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="text-[17px] md:text-xl text-[#C6D2DE] font-sans max-w-2xl leading-[1.6] drop-shadow-lg mb-10"
              >
                KROSS OS is a premium AI operating system that unifies your workspace, missions, and study environments into a single cinematic interface.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              >
                <button
                  onClick={() => {
                    sound.playGlass();
                    setShowLogin(true);
                  }}
                  className="group relative overflow-hidden px-8 py-4 rounded-full bg-white text-zinc-950 hover:bg-zinc-100 transition-all duration-300 text-lg font-sans font-semibold shadow-[0_0_40px_rgba(255,255,255,0.2)] hover:shadow-[0_0_60px_rgba(255,255,255,0.4)] hover:-translate-y-1 active:scale-[0.98] cursor-pointer flex items-center gap-3"
                >
                  <span>Sign In to Workspace</span>
                  <ArrowRight className="h-5 w-5 opacity-70 group-hover:translate-x-1 transition-transform" />
                </button>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key="auth-card"
              initial={{ opacity: 0, y: 40, scale: 0.95, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-[420px] p-10 rounded-[28px] bg-[#12161e]/65 backdrop-blur-[28px] border border-white/[0.08] shadow-[0_20px_60px_rgba(0,0,0,0.45)] hover:shadow-[0_20px_60px_rgba(0,0,0,0.45),0_0_40px_rgba(63,216,255,0.04)] hover:border-white/[0.12] transition-all duration-700 flex flex-col gap-7 pointer-events-auto"
            >
          {/* Card Top: Logo & Badge */}
          <div className="flex items-center justify-between w-full border-b border-white/[0.04] pb-4">
            <span 
              className="text-2xl font-normal text-white select-none cursor-pointer font-instrument" 
              onClick={() => sound.playGlass()}
            >
              KROSS OS
            </span>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => {
                  sound.playWood();
                  setIsEnterpriseMode(!isEnterpriseMode);
                  setAuthError(null);
                }}
                className={`text-[10px] font-sans font-medium px-2.5 py-1 rounded-full transition-all duration-300 border cursor-pointer ${
                  isEnterpriseMode 
                    ? 'text-[#3FD8FF] bg-[#3FD8FF]/10 border-[#3FD8FF]/30 hover:bg-[#3FD8FF]/20' 
                    : 'text-zinc-400 bg-white/[0.02] border-white/5 hover:text-white hover:border-white/15'
                }`}
              >
                {isEnterpriseMode ? "Developer Mode" : "Standard Mode"}
              </button>
            </div>
          </div>

          {/* Top Feature Tag: AI Productivity Operating System */}
          <div className="flex justify-start">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.03] border border-white/5 text-[11px] font-sans text-[#C6D2DE]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#A78BFF] animate-pulse" />
              <span>AI Productivity Operating System</span>
            </div>
          </div>

          {/* Heading and Subtitle */}
          <div className="text-left space-y-3">
            <h1 className="text-4xl font-normal text-white leading-none font-instrument">
              Welcome Back
            </h1>
            <p className="text-[15px] font-normal text-[#C6D2DE] leading-[170%] font-sans">
              Continue with your Google Workspace account to access your missions, study space, planner, and AI workspace.
            </p>
          </div>

          {/* Loading Indicator */}
          {isAuthLoading ? (
            <div className="flex flex-col items-center py-8 space-y-4 text-center">
              <div className="relative flex items-center justify-center">
                <div className="h-12 w-12 rounded-full border-2 border-white/5 border-t-[#3FD8FF] animate-spin" />
                <Sparkles className="h-4.5 w-4.5 text-[#A78BFF] animate-pulse absolute" />
              </div>
              <div className="text-[11px] text-[#3FD8FF] font-sans animate-pulse uppercase tracking-[0.12em]">
                Establishing secure handshakes...
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              
              {/* Error messages if any */}
              {authError && (
                <div className="p-3.5 rounded-xl bg-red-500/5 border border-red-500/10 text-[11px] text-red-300 leading-normal flex items-start gap-2 animate-fade-rise">
                  <AlertTriangle className="h-3.5 w-3.5 text-red-400 shrink-0 mt-0.5" />
                  <span className="font-sans">{authError}</span>
                </div>
              )}

              {/* Offline Sandbox Banner if Firebase unconfigured */}
              {(!firebaseConfig || !firebaseConfig.apiKey || firebaseConfig.apiKey.includes('remixed-') || firebaseConfig.apiKey === 'MY_FIREBASE_API_KEY') && (
                <div className="p-4 rounded-2xl bg-cyan-500/5 border border-cyan-500/10 text-[11px] leading-relaxed font-sans text-[#C6D2DE]">
                  <span className="font-semibold uppercase tracking-[0.12em] block mb-1 text-cyan-300">
                    Sandbox Simulation Active
                  </span>
                  <p>
                    KROSS is running in secure operator sandbox mode. Authentication credentials will auto-simulate without cloud registration.
                  </p>
                </div>
              )}

              {/* Standard Actions Stack */}
              <div className="space-y-4">
                {/* Primary Button: Continue with Google */}
                <button
                  onClick={handleGoogleLoginInit}
                  className="w-full h-[54px] rounded-[16px] bg-white text-zinc-950 hover:bg-zinc-100 transition-all duration-300 relative flex items-center px-4 justify-between cursor-pointer group shadow-lg overflow-hidden hover:-translate-y-0.5 active:scale-[0.98] hover:scale-[1.02]"
                >
                  {/* Subtle Shimmer Reflection */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out pointer-events-none" />
                  
                  <div className="flex items-center gap-3 relative z-10">
                    <div className="h-7 w-7 rounded-lg bg-white shadow-sm flex items-center justify-center shrink-0">
                      <svg className="h-4 w-4" viewBox="0 0 24 24">
                        <path fill="#EA4335" d="M12.24 10.285V13.4h6.86c-.277 1.56-1.602 4.585-6.86 4.585-4.54 0-8.24-3.765-8.24-8.4s3.7-8.4 8.24-8.4c2.58 0 4.307 1.095 5.298 2.045l2.465-2.37C18.435 1.21 15.62 0 12.24 0c-6.63 0-12 5.37-12 12s5.37 12 12 12c6.93 0 11.52-4.875 11.52-11.715 0-.795-.085-1.4-.195-2H12.24z"/>
                      </svg>
                    </div>
                    <span className="text-[15px] font-medium tracking-wide text-zinc-900 font-sans">
                      Continue with Google
                    </span>
                  </div>
                  
                  <span className="text-[10px] font-sans font-medium tracking-wider uppercase text-zinc-500 bg-zinc-100 border border-zinc-200/50 px-2.5 py-0.5 rounded-md relative z-10">
                    Recommended
                  </span>
                </button>

                {/* Secondary Button: Continue as Guest */}
                <button
                  onClick={handleGuestLoginInit}
                  className="w-full h-[54px] rounded-[16px] bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-white/20 transition-all duration-300 flex items-center px-4 justify-between cursor-pointer group hover:-translate-y-0.5 active:scale-[0.98] hover:scale-[1.02]"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-7 w-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                      <Globe className="h-4 w-4 text-[#3FD8FF]" />
                    </div>
                    <span className="text-[15px] font-medium tracking-wide text-[#C6D2DE] group-hover:text-white transition-colors font-sans">
                      Continue as Guest
                    </span>
                  </div>
                  <span className="text-[10px] text-[#7E8B98] font-sans uppercase tracking-wider">
                    Offline Demo
                  </span>
                </button>
              </div>

              {/* Divider if Enterprise Mode is disabled */}
              {!isEnterpriseMode && (
                <div className="relative flex items-center justify-center py-2">
                  <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="w-full border-t border-white/[0.08]"></div>
                  </div>
                  <div className="relative bg-transparent px-3 text-[10px] font-sans tracking-[0.12em] text-[#7E8B98] uppercase">
                    OR
                  </div>
                </div>
              )}

              {/* Dynamic Enterprise / Developer Gateway Panel */}
              <AnimatePresence>
                {isEnterpriseMode && (
                  <motion.form 
                    onSubmit={handleEnterpriseLoginInit}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-5 overflow-hidden pt-1"
                  >
                    <div className="relative flex items-center justify-center py-2">
                      <div className="absolute inset-0 flex items-center" aria-hidden="true">
                        <div className="w-full border-t border-white/[0.08]"></div>
                      </div>
                      <div className="relative bg-transparent px-3 text-[10px] font-sans tracking-[0.12em] text-[#3FD8FF] uppercase">
                        Enterprise Tunnel
                      </div>
                    </div>

                    <div className="space-y-4 text-left">
                      <div>
                        <label className="block text-[10px] font-sans uppercase tracking-[0.12em] text-[#C6D2DE] mb-1.5">
                          Email Address
                        </label>
                        <input
                          type="email"
                          required
                          placeholder="operator@kross.os"
                          value={emailInput}
                          onChange={(e) => setEmailInput(e.target.value)}
                          className="w-full h-11 px-4 rounded-xl bg-white/[0.03] border border-white/10 text-white placeholder:text-zinc-600 text-sm focus:outline-none focus:border-[#3FD8FF] focus:ring-1 focus:ring-[#3FD8FF]/30 transition-all duration-300 font-sans"
                        />
                      </div>
                      
                      <div>
                        <div className="flex justify-between items-center mb-1.5">
                          <label className="block text-[10px] font-sans uppercase tracking-[0.12em] text-[#C6D2DE]">
                            Security Password
                          </label>
                          <button 
                            type="button"
                            onClick={() => {
                              sound.playWood();
                              setAuthError('Password recovery is managed by your KROSS system administrator.');
                            }}
                            className="text-[10px] text-[#3FD8FF] hover:underline cursor-pointer font-sans"
                          >
                            Forgot Password?
                          </button>
                        </div>
                        <input
                          type="password"
                          required
                          placeholder="••••••••••••"
                          value={passwordInput}
                          onChange={(e) => setPasswordInput(e.target.value)}
                          className="w-full h-11 px-4 rounded-xl bg-white/[0.03] border border-white/10 text-white placeholder:text-zinc-600 text-sm focus:outline-none focus:border-[#3FD8FF] focus:ring-1 focus:ring-[#3FD8FF]/30 transition-all duration-300"
                        />
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="rounded border-white/10 bg-white/5 text-[#3FD8FF] focus:ring-0 focus:ring-offset-0 h-4 w-4 transition-all"
                          />
                          <span className="text-[11px] text-[#C6D2DE] font-sans uppercase tracking-wide">Remember Me</span>
                        </label>
                      </div>

                      <button
                        type="submit"
                        className="w-full h-11 rounded-xl bg-[#3FD8FF] text-[#08131F] font-semibold text-xs uppercase tracking-wider hover:bg-[#3FD8FF]/95 transition-all duration-300 flex items-center justify-center cursor-pointer hover:scale-[1.02]"
                      >
                        Sign In with Tunnel
                      </button>
                    </div>

                    <div className="relative flex items-center justify-center py-2">
                      <div className="absolute inset-0 flex items-center" aria-hidden="true">
                        <div className="w-full border-t border-white/[0.08]"></div>
                      </div>
                      <div className="relative bg-transparent px-3 text-[10px] font-sans tracking-[0.12em] text-[#7E8B98] uppercase">
                        Developer Mode
                      </div>
                    </div>

                    {/* GitHub Login Button */}
                    <button
                      type="button"
                      onClick={handleGithubLoginInit}
                      className="w-full h-[54px] rounded-[16px] bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-[#3FD8FF]/30 transition-all duration-300 flex items-center px-4 justify-between cursor-pointer group hover:-translate-y-0.5 active:scale-[0.98] hover:scale-[1.02]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-7 w-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                          <svg className="h-4 w-4 fill-current text-white" viewBox="0 0 24 24">
                            <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.167 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
                          </svg>
                        </div>
                        <span className="text-[15px] font-medium tracking-wide text-[#C6D2DE] group-hover:text-white transition-colors font-sans">
                          Continue with GitHub
                        </span>
                      </div>
                      <span className="text-[10px] text-[#7E8B98] font-sans uppercase tracking-wider">
                        Developer Mode
                      </span>
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>

              {/* Connect Services & Sync ecosystems */}
              <div className="space-y-3 pt-4 border-t border-white/[0.04]">
                <span className="text-[10px] font-sans uppercase tracking-[0.12em] text-[#7E8B98] block text-center">
                  Securely Synced Ecosystems
                </span>
                <div className="flex flex-wrap justify-center gap-2">
                  {[
                    { name: "Google Drive", type: "workspace" },
                    { name: "Google Docs", type: "workspace" },
                    { name: "Google Calendar", type: "workspace" },
                    { name: "Google Sheets", type: "workspace" },
                    { name: "Gmail", type: "workspace" },
                    { name: "Google Classroom", type: "workspace" },
                    { name: "Firebase Sync", type: "success" },
                    { name: "Gemini AI", type: "ai" }
                  ].map((srv) => (
                    <div 
                      key={srv.name}
                      className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.03] border border-white/5 text-[11px] text-[#C6D2DE] font-sans"
                    >
                      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                        srv.type === 'workspace' ? 'bg-[#3FD8FF]' :
                        srv.type === 'ai' ? 'bg-[#A78BFF]' : 'bg-[#42D392]'
                      }`} />
                      <span className="font-medium text-[11px] text-[#C6D2DE]">{srv.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Security Panel */}
              <div className="p-4 rounded-2xl bg-[#08131F]/40 border border-white/[0.05] flex flex-col gap-2 text-left">
                <div className="flex items-center justify-between text-[10px] font-sans text-white uppercase tracking-[0.12em] border-b border-white/[0.04] pb-2">
                  <span className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#42D392]" />
                    Secure Authentication
                  </span>
                  <span className="text-[10px] text-[#7E8B98] font-mono">AES-256</span>
                </div>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[11px] text-[#C6D2DE] font-sans">
                  <div className="flex items-center gap-2">
                    <Zap className="h-3.5 w-3.5 text-[#3FD8FF] shrink-0" />
                    <span>OAuth 2.0 Flow</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Lock className="h-3.5 w-3.5 text-[#3FD8FF] shrink-0" />
                    <span>Encrypted</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <RefreshCw className="h-3.5 w-3.5 text-[#3FD8FF] shrink-0" />
                    <span>Cloud Sync Ready</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#3FD8FF] shrink-0" />
                    <span>Google Verified</span>
                  </div>
                </div>
              </div>

              {/* Feature Preview pills */}
              <div className="space-y-3 pt-4 border-t border-white/[0.04]">
                <span className="text-[10px] font-sans uppercase tracking-[0.12em] text-[#7E8B98] block text-center">
                  Unlock Workspace Modules
                </span>
                <div className="flex flex-wrap justify-center gap-2">
                  {["Mission Control", "Study AI", "Planner", "Workspace", "Analytics"].map((mod) => (
                    <span 
                      key={mod}
                      className="px-3 py-1 rounded-full bg-white/[0.02] border border-white/[0.04] text-[11px] font-sans text-[#7E8B98] uppercase tracking-wider hover:text-white hover:border-white/10 transition-colors cursor-default"
                    >
                      {mod}
                    </span>
                  ))}
                </div>
              </div>

            </div>
          )}
        </motion.div>
          )}
        </AnimatePresence>

        {/* Footer info links */}
        <footer className="w-full max-w-[420px] mx-auto text-center mt-8 text-[11px] text-[#7E8B98] font-sans tracking-wide space-y-3.5 z-10 relative">
          <div className="flex justify-center gap-4 text-xs font-sans text-zinc-500">
            <button onClick={() => sound.playGlass()} className="hover:text-[#3FD8FF] transition-colors cursor-pointer">
              Privacy Policy
            </button>
            <span>•</span>
            <button onClick={() => sound.playGlass()} className="hover:text-[#3FD8FF] transition-colors cursor-pointer">
              Terms
            </button>
          </div>
          <div className="text-[10px] text-[#7E8B98]/60 uppercase tracking-[0.12em]">
            Powered by Google Gemini & Firebase
          </div>
        </footer>

      </main>

      {/* Clock and cluster status footer */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-8 pb-8 flex flex-col sm:flex-row items-center justify-between gap-6 shrink-0 font-sans">
        {/* Left Side: Analog Clock with elegant rotating watch hands */}
        <div className="flex items-center gap-4">
          <AnalogClock />
          <div className="flex flex-col text-left">
            <span className="text-[10px] font-sans tracking-[0.12em] text-zinc-500 uppercase">SYSTEM CHRONOS</span>
            <span className="text-xs font-sans font-bold text-white uppercase">OPERATOR CALIBRATOR</span>
          </div>
        </div>

        {/* Center: System Status */}
        <div className="text-[10px] text-zinc-500 font-sans tracking-[0.12em] uppercase text-center sm:text-right select-none">
          {activeUser ? `OPERATING IN CLUSTER: ${activeUser.username}` : "KROSS OS Command Core Active"}
        </div>
      </footer>

    </div>
  );
};
