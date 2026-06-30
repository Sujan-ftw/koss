import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Video, Settings2, Sparkles, Volume2, ShieldAlert, Grid, Layers, Sun, Activity } from 'lucide-react';
import { sound } from './SoundEngine';
import Hls from 'hls.js';

import { safeLocalStorage } from '../../lib/storage';

export type CognitiveState = 'white' | 'cyan' | 'blue' | 'violet' | 'emerald' | 'red';

interface LivingBackgroundProps {
  state: CognitiveState;
  selectedDesignId?: string;
  onDesignChange?: (id: string) => void;
}

export const BACKGROUND_DESIGNS = [
  {
    id: 'velorah',
    name: 'KROSS Horizon 💫',
    url: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260314_131748_f2ca2a28-fed7-44c8-b9a9-bd9acdd5ec31.mp4',
    hue: 0,
    brightness: 'brightness-110',
    isIframe: false
  },
  {
    id: 'asme',
    name: 'KROSS Cyber Core 🌐',
    url: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260328_115001_bcdaa3b4-03de-47e7-ad63-ae3e392c32d4.mp4',
    hue: 0,
    brightness: 'brightness-105',
    isIframe: false
  },
  {
    id: 'study',
    name: 'Study Focus 📚',
    url: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260405_171521_25968ba2-b594-4b32-aab7-f6b69398a6fa.mp4',
    hue: 0,
    brightness: 'brightness-100',
    isIframe: false
  },
  {
    id: 'spline',
    name: 'Spline Aura 🌌',
    url: 'https://my.spline.design/3dgradient-AcpgG6LxFkpnJSoowRHPfcbO',
    hue: 0,
    brightness: 'brightness-100',
    isIframe: true
  },
  {
    id: 'cosmic',
    name: 'Cosmic Flow 🌠',
    url: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260611_183632_c311af08-e4b7-458f-81e7-79847a49b3d3.mp4',
    hue: 0,
    brightness: 'brightness-105',
    isIframe: false
  }
];

/* ==========================================
   ADVANCED VISUAL EFFECTS LAYER COMPONENTS 
   ========================================== */

// 1. Glowing Twinkling Stars
export const TwinklingStars: React.FC = () => {
  const [stars, setStars] = useState<{ id: number; top: number; left: number; size: number; delay: number }[]>([]);
  useEffect(() => {
    const generated = Array.from({ length: 50 }).map((_, i) => ({
      id: i,
      top: Math.random() * 85,
      left: Math.random() * 100,
      size: Math.random() * 1.5 + 0.8,
      delay: Math.random() * 6
    }));
    setStars(generated);
  }, []);
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-[1] opacity-70">
      {stars.map((star) => (
        <span
          key={star.id}
          className="absolute rounded-full bg-white animate-pulse"
          style={{
            top: `${star.top}%`,
            left: `${star.left}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animationDelay: `${star.delay}s`,
            animationDuration: `${3 + Math.random() * 5}s`,
            boxShadow: '0 0 3px rgba(255, 255, 255, 0.8)'
          }}
        />
      ))}
    </div>
  );
};

// 2. Shooting Stars
export const ShootingStars: React.FC = () => {
  const [shootingStars, setShootingStars] = useState<{ id: number; top: number; left: number; delay: number; duration: number }[]>([]);
  useEffect(() => {
    const generated = Array.from({ length: 3 }).map((_, i) => ({
      id: i,
      top: Math.random() * 30,
      left: Math.random() * 70 + 15,
      delay: Math.random() * 12,
      duration: Math.random() * 2 + 1.5
    }));
    setShootingStars(generated);
  }, []);
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-[1]">
      {shootingStars.map((star) => (
        <div
          key={star.id}
          className="absolute h-[1px] bg-gradient-to-r from-transparent via-cyan-300 to-white opacity-0 animate-shooting-star"
          style={{
            top: `${star.top}%`,
            left: `${star.left}%`,
            width: `${Math.random() * 60 + 80}px`,
            transform: 'rotate(-25deg)',
            animationDelay: `${star.delay}s`,
            animationDuration: `${star.duration}s`
          }}
        />
      ))}
    </div>
  );
};

// 3. Meteors
export const Meteors: React.FC = () => {
  const [meteors, setMeteors] = useState<{ id: number; left: number; delay: number; duration: number }[]>([]);
  useEffect(() => {
    const generated = Array.from({ length: 5 }).map((_, i) => ({
      id: i,
      left: Math.random() * 95,
      delay: Math.random() * 10,
      duration: Math.random() * 3 + 4
    }));
    setMeteors(generated);
  }, []);
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-[1]">
      {meteors.map((m) => (
        <span
          key={m.id}
          className="absolute h-0.5 w-0.5 rotate-[215deg] animate-meteor bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.5)]"
          style={{
            top: "-20px",
            left: `${m.left}%`,
            animationDelay: `${m.delay}s`,
            animationDuration: `${m.duration}s`
          }}
        />
      ))}
    </div>
  );
};

// 4. Aurora Background
export const AuroraBackground: React.FC = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-[1] opacity-35 mix-blend-screen">
      <div className="absolute -top-[30%] -left-[20%] w-[75%] h-[75%] rounded-full bg-cyan-500/15 blur-[120px] animate-aurora-blob-1" />
      <div className="absolute -bottom-[20%] -right-[15%] w-[65%] h-[65%] rounded-full bg-purple-500/12 blur-[120px] animate-aurora-blob-2" />
      <div className="absolute top-[25%] left-[35%] w-[55%] h-[55%] rounded-full bg-amber-500/8 blur-[100px] animate-aurora-blob-3" />
    </div>
  );
};

// 5. Lamp / Spotlight Effect
export const LampSpotlight: React.FC = () => {
  return (
    <div className="absolute inset-x-0 top-0 h-[450px] overflow-hidden pointer-events-none z-[2] opacity-50">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[120px] bg-cyan-400/8 rounded-full blur-[60px] -translate-y-10" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[260px] h-[260px] bg-gradient-to-b from-cyan-400/15 to-transparent [clip-path:polygon(20%_0%,80%_0%,100%_100%,0%_100%)] blur-[35px] opacity-35 origin-top animate-lamp-sweep" />
    </div>
  );
};

// 6. Grid & Dot Background
export const GridDotsBackground: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none opacity-[0.08] bg-[radial-gradient(rgba(255,255,255,0.12)_1.5px,transparent_1.5px)] [background-size:20px_20px] [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_100%)] z-[1]" />
  );
};

/* ==========================================
   MAIN COMPONENT 
   ========================================== */

export const LivingBackground: React.FC<LivingBackgroundProps> = ({ 
  state,
  selectedDesignId: propSelectedDesignId,
  onDesignChange: propOnDesignChange
}) => {
  const [internalSelectedDesignId, setInternalSelectedDesignId] = useState<string>(() => {
    return safeLocalStorage.getItem('study_bg_design') || 'velorah';
  });
  const [showPicker, setShowPicker] = useState(false);
  const [pickerTab, setPickerTab] = useState<'scenes' | 'fx'>('scenes');
  const [videoElement, setVideoElement] = useState<HTMLVideoElement | null>(null);

  // FX state loaded dynamically from localStorage
  const [fxAurora, setFxAurora] = useState<boolean>(() => safeLocalStorage.getItem('study_fx_aurora') !== 'false');
  const [fxMeteors, setFxMeteors] = useState<boolean>(() => safeLocalStorage.getItem('study_fx_meteors') === 'true');
  const [fxStars, setFxStars] = useState<boolean>(() => safeLocalStorage.getItem('study_fx_stars') !== 'false');
  const [fxShootingStars, setFxShootingStars] = useState<boolean>(() => safeLocalStorage.getItem('study_fx_shooting') === 'true');
  const [fxLamp, setFxLamp] = useState<boolean>(() => safeLocalStorage.getItem('study_fx_lamp') === 'true');
  const [fxGrid, setFxGrid] = useState<boolean>(() => safeLocalStorage.getItem('study_fx_grid') !== 'false');

  const selectedDesignId = propSelectedDesignId !== undefined ? propSelectedDesignId : internalSelectedDesignId;
  const setSelectedDesignId = propOnDesignChange !== undefined ? propOnDesignChange : setInternalSelectedDesignId;

  const activeDesign = BACKGROUND_DESIGNS.find(d => d.id === selectedDesignId) || BACKGROUND_DESIGNS[0];

  useEffect(() => {
    if (propSelectedDesignId === undefined) {
      safeLocalStorage.setItem('study_bg_design', selectedDesignId);
    }
  }, [selectedDesignId, propSelectedDesignId]);

  // Persist FX states
  useEffect(() => {
    safeLocalStorage.setItem('study_fx_aurora', fxAurora ? 'true' : 'false');
  }, [fxAurora]);
  useEffect(() => {
    safeLocalStorage.setItem('study_fx_meteors', fxMeteors ? 'true' : 'false');
  }, [fxMeteors]);
  useEffect(() => {
    safeLocalStorage.setItem('study_fx_stars', fxStars ? 'true' : 'false');
  }, [fxStars]);
  useEffect(() => {
    safeLocalStorage.setItem('study_fx_shooting', fxShootingStars ? 'true' : 'false');
  }, [fxShootingStars]);
  useEffect(() => {
    safeLocalStorage.setItem('study_fx_lamp', fxLamp ? 'true' : 'false');
  }, [fxLamp]);
  useEffect(() => {
    safeLocalStorage.setItem('study_fx_grid', fxGrid ? 'true' : 'false');
  }, [fxGrid]);

  useEffect(() => {
    if (activeDesign.isIframe) return;
    if (!videoElement) return;

    let hlsInstance: Hls | null = null;
    const url = activeDesign.url;

    if (url.includes('.m3u8') || url.includes('manifest')) {
      if (Hls.isSupported()) {
        hlsInstance = new Hls({
          maxMaxBufferLength: 10,
          enableWorker: false
        });
        hlsInstance.loadSource(url);
        hlsInstance.attachMedia(videoElement);
        hlsInstance.on(Hls.Events.MANIFEST_PARSED, () => {
          videoElement.play().catch((err) => {
            console.log("HLS play failed:", err);
          });
        });
        hlsInstance.on(Hls.Events.ERROR, (event, data) => {
          if (data.fatal) {
            switch (data.type) {
              case Hls.ErrorTypes.NETWORK_ERROR:
                hlsInstance?.startLoad();
                break;
              case Hls.ErrorTypes.MEDIA_ERROR:
                hlsInstance?.recoverMediaError();
                break;
              default:
                break;
            }
          }
        });
      } else if (videoElement.canPlayType('application/vnd.apple.mpegurl')) {
        videoElement.src = url;
        videoElement.play().catch(() => {});
      }
    } else {
      videoElement.src = url;
      videoElement.play().catch(() => {});
    }

    return () => {
      if (hlsInstance) {
        hlsInstance.destroy();
      }
    };
  }, [videoElement, activeDesign.url]);

  // Determine state-based color filter overlays to make it incredibly responsive
  let overlayColor = 'rgba(3, 3, 7, 0.82)';
  let statusGlow = '';

  switch (state) {
    case 'white':
      overlayColor = 'rgba(3, 3, 7, 0.85)';
      statusGlow = 'from-transparent via-white/2 to-transparent';
      break;
    case 'cyan':
      overlayColor = 'rgba(3, 3, 7, 0.78)';
      statusGlow = 'from-cyan-500/5 via-transparent to-cyan-500/2';
      break;
    case 'blue':
      overlayColor = 'rgba(3, 3, 7, 0.8)';
      statusGlow = 'from-blue-600/5 via-transparent to-cyan-500/2';
      break;
    case 'violet':
      overlayColor = 'rgba(3, 3, 7, 0.8)';
      statusGlow = 'from-purple-500/5 via-transparent to-pink-500/2';
      break;
    case 'emerald':
      overlayColor = 'rgba(3, 3, 7, 0.75)';
      statusGlow = 'from-emerald-500/5 via-transparent to-teal-500/2';
      break;
    case 'red':
      overlayColor = 'rgba(3, 3, 7, 0.85)';
      statusGlow = 'from-red-600/10 via-transparent to-orange-500/4';
      break;
  }

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-auto z-[0] select-none">
      
      {/* 1. Loopable High-Definition Master Video Layer */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeDesign.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.1, ease: 'easeInOut' }}
          className="absolute inset-0 w-full h-full"
        >
          {activeDesign.isIframe ? (
            <iframe
              src={activeDesign.url}
              width="100%"
              height="100%"
              className="w-full h-full border-none pointer-events-auto"
              id="aura-spline"
            />
          ) : (
            <video
              ref={setVideoElement}
              loop
              muted
              playsInline
              preload="auto"
              className={`w-full h-full object-cover select-none pointer-events-none ${activeDesign.brightness} transition-all duration-1000`}
              style={{
                filter: `contrast(1.05) saturate(1.15) hue-rotate(${activeDesign.hue}deg)`,
              }}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* ==========================================
         RENDER ENABLED VISUAL FX LAYERS 
         ========================================== */}
      {fxAurora && <AuroraBackground />}
      {fxStars && <TwinklingStars />}
      {fxShootingStars && <ShootingStars />}
      {fxMeteors && <Meteors />}
      {fxGrid && <GridDotsBackground />}
      {fxLamp && <LampSpotlight />}

      {/* 2. State-Based Smart Ambient Color Overlay Tint */}
      <div 
        className="absolute inset-0 transition-all duration-1000 mix-blend-multiply pointer-events-none z-[1]"
        style={{ backgroundColor: overlayColor }}
      />

      {/* 3. Subtle Animated Border & Vignette Lighting */}
      <div className={`absolute inset-0 bg-gradient-to-tr ${statusGlow} transition-all duration-1000 pointer-events-none z-[2]`} />

      {/* 4. Soft Bottom Vignette for Legibility */}
      <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-t from-[#030307] via-[#030307]/50 to-transparent pointer-events-none z-[2]" />

      {/* 5. Elegant Floating Background Selector Widget */}
      <div className="absolute bottom-24 right-6 z-40 flex flex-col items-end gap-2.5">
        
        {/* Expandable Picker Tray */}
        <AnimatePresence>
          {showPicker && (
            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="bg-slate-950/95 backdrop-blur-2xl border-2 border-amber-300/35 p-3.5 rounded-2xl flex flex-col gap-2 shadow-[0_25px_60px_rgba(0,0,0,0.85)] min-w-[240px]"
            >
              {/* Tab Switcher */}
              <div className="flex border-b border-white/10 pb-2 mb-1 gap-1">
                <button
                  onClick={() => {
                    sound.playGlass();
                    setPickerTab('scenes');
                  }}
                  className={`flex-1 text-center py-1 text-[10px] font-bold tracking-wider rounded-lg transition-all ${
                    pickerTab === 'scenes'
                      ? 'bg-white/10 text-amber-300 border border-amber-400/20'
                      : 'text-white/40 hover:text-white/80'
                  }`}
                >
                  SCENES
                </button>
                <button
                  onClick={() => {
                    sound.playGlass();
                    setPickerTab('fx');
                  }}
                  className={`flex-1 text-center py-1 text-[10px] font-bold tracking-wider rounded-lg transition-all ${
                    pickerTab === 'fx'
                      ? 'bg-white/10 text-amber-300 border border-amber-400/20'
                      : 'text-white/40 hover:text-white/80'
                  }`}
                >
                  VISUAL FX
                </button>
              </div>

              {pickerTab === 'scenes' ? (
                <div className="flex flex-col gap-1">
                  {BACKGROUND_DESIGNS.map(design => {
                    const isSelected = design.id === selectedDesignId;
                    return (
                      <button
                        key={design.id}
                        onClick={() => {
                          sound.playGlass();
                          setSelectedDesignId(design.id);
                        }}
                        className={`text-left text-xs font-bold py-2.5 px-3.5 rounded-xl transition-all cursor-pointer flex items-center justify-between ${
                          isSelected 
                            ? 'bg-gradient-to-r from-cyan-500/80 to-amber-500/80 text-white border border-white/20 scale-[1.02] font-black shadow-lg' 
                            : 'text-white/85 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        <span>{design.name}</span>
                        {isSelected && <span className="text-[8px] uppercase tracking-widest font-mono font-bold bg-white/20 px-1.5 py-0.5 rounded">LIVE</span>}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col gap-1">
                  {/* Aurora Toggle */}
                  <button
                    onClick={() => {
                      sound.playGlass();
                      setFxAurora(!fxAurora);
                    }}
                    className={`text-xs font-bold py-2 px-3 rounded-xl transition-all cursor-pointer flex items-center justify-between ${
                      fxAurora 
                        ? 'bg-cyan-950/50 text-cyan-300 border border-cyan-500/20' 
                        : 'text-white/50 border border-transparent hover:bg-white/5'
                    }`}
                  >
                    <span className="flex items-center gap-2">🌌 Aurora Background</span>
                    <span className={`h-1.5 w-1.5 rounded-full ${fxAurora ? 'bg-cyan-400 animate-ping' : 'bg-white/20'}`} />
                  </button>

                  {/* Stars Toggle */}
                  <button
                    onClick={() => {
                      sound.playGlass();
                      setFxStars(!fxStars);
                    }}
                    className={`text-xs font-bold py-2 px-3 rounded-xl transition-all cursor-pointer flex items-center justify-between ${
                      fxStars 
                        ? 'bg-amber-950/50 text-amber-300 border border-amber-500/20' 
                        : 'text-white/50 border border-transparent hover:bg-white/5'
                    }`}
                  >
                    <span className="flex items-center gap-2">✨ Twinkling Stars</span>
                    <span className={`h-1.5 w-1.5 rounded-full ${fxStars ? 'bg-amber-400 animate-ping' : 'bg-white/20'}`} />
                  </button>

                  {/* Shooting Stars Toggle */}
                  <button
                    onClick={() => {
                      sound.playGlass();
                      setFxShootingStars(!fxShootingStars);
                    }}
                    className={`text-xs font-bold py-2 px-3 rounded-xl transition-all cursor-pointer flex items-center justify-between ${
                      fxShootingStars 
                        ? 'bg-purple-950/50 text-purple-300 border border-purple-500/20' 
                        : 'text-white/50 border border-transparent hover:bg-white/5'
                    }`}
                  >
                    <span className="flex items-center gap-2">💫 Shooting Stars</span>
                    <span className={`h-1.5 w-1.5 rounded-full ${fxShootingStars ? 'bg-purple-400 animate-ping' : 'bg-white/20'}`} />
                  </button>

                  {/* Meteors Toggle */}
                  <button
                    onClick={() => {
                      sound.playGlass();
                      setFxMeteors(!fxMeteors);
                    }}
                    className={`text-xs font-bold py-2 px-3 rounded-xl transition-all cursor-pointer flex items-center justify-between ${
                      fxMeteors 
                        ? 'bg-indigo-950/50 text-indigo-300 border border-indigo-500/20' 
                        : 'text-white/50 border border-transparent hover:bg-white/5'
                    }`}
                  >
                    <span className="flex items-center gap-2">🌠 Meteor Shower</span>
                    <span className={`h-1.5 w-1.5 rounded-full ${fxMeteors ? 'bg-indigo-400 animate-ping' : 'bg-white/20'}`} />
                  </button>

                  {/* Lamp Spotlight Toggle */}
                  <button
                    onClick={() => {
                      sound.playGlass();
                      setFxLamp(!fxLamp);
                    }}
                    className={`text-xs font-bold py-2 px-3 rounded-xl transition-all cursor-pointer flex items-center justify-between ${
                      fxLamp 
                        ? 'bg-orange-950/50 text-orange-300 border border-orange-500/20' 
                        : 'text-white/50 border border-transparent hover:bg-white/5'
                    }`}
                  >
                    <span className="flex items-center gap-2">🔦 Spotlight Lamp</span>
                    <span className={`h-1.5 w-1.5 rounded-full ${fxLamp ? 'bg-orange-400 animate-ping' : 'bg-white/20'}`} />
                  </button>

                  {/* Grid Toggle */}
                  <button
                    onClick={() => {
                      sound.playGlass();
                      setFxGrid(!fxGrid);
                    }}
                    className={`text-xs font-bold py-2 px-3 rounded-xl transition-all cursor-pointer flex items-center justify-between ${
                      fxGrid 
                        ? 'bg-emerald-950/50 text-emerald-300 border border-emerald-500/20' 
                        : 'text-white/50 border border-transparent hover:bg-white/5'
                    }`}
                  >
                    <span className="flex items-center gap-2">🌐 Grid & Dot Matrix</span>
                    <span className={`h-1.5 w-1.5 rounded-full ${fxGrid ? 'bg-emerald-400 animate-ping' : 'bg-white/20'}`} />
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Trigger button */}
        <button
          onClick={() => {
            sound.playWood();
            setShowPicker(!showPicker);
          }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-full border shadow-xl hover:scale-105 active:scale-95 transition-all text-xs font-bold cursor-pointer select-none ${
            showPicker 
              ? 'bg-amber-300 text-slate-900 border-amber-400' 
              : 'bg-slate-900/95 text-white border-white/10 hover:border-white/20'
          }`}
        >
          <Video className="h-4 w-4 animate-pulse" />
          <span>Background Art & Effects 🎨</span>
        </button>

      </div>

    </div>
  );
};
