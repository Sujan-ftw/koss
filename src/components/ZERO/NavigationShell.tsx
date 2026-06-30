import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Flag, 
  Settings, 
  Volume2, 
  VolumeX, 
  ShieldAlert,
  Sparkles,
  BarChart3,
  LayoutDashboard,
  FolderOpen,
  CalendarDays,
  Moon,
  BookOpen,
  Globe,
  Waves,
  History,
  Mic,
  MicOff,
  AlertCircle
} from 'lucide-react';
import { CognitiveState } from './LivingBackground';
import { GlassSurface } from './GlassSurface';
import { sound } from './SoundEngine';

interface NavigationShellProps {
  currentSpace: 'dashboard' | 'mission' | 'study' | 'planner' | 'workspace' | 'ai' | 'memory' | 'insights' | 'settings';
  onSpaceChange: (space: 'dashboard' | 'mission' | 'study' | 'planner' | 'workspace' | 'ai' | 'memory' | 'insights' | 'settings') => void;
  cognitiveState: CognitiveState;
  onStateChange: (state: CognitiveState) => void;
  isMuted: boolean;
  onMuteToggle: (mute: boolean) => void;
  isRescueMode: boolean;
  onRescueToggle: () => void;
  selectedDesignId?: string;
  onDesignChange?: (id: string) => void;
  onGoHome?: () => void;
  activeUser?: { email: string; username: string } | null;
  children: React.ReactNode;
}

export const NavigationShell: React.FC<NavigationShellProps> = ({
  currentSpace,
  onSpaceChange,
  cognitiveState,
  onStateChange,
  isMuted,
  onMuteToggle,
  isRescueMode,
  onRescueToggle,
  selectedDesignId = 'moonlight',
  onDesignChange,
  onGoHome,
  activeUser = null,
  children
}) => {
  const [lensFocusEffect, setLensFocusEffect] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [voiceTranscript, setVoiceTranscript] = useState<string>('');
  const [showVoiceToast, setShowVoiceToast] = useState(false);

  const startVoiceListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechError('Speech Recognition API is not supported in this browser.');
      sound.playWarning();
      return;
    }

    sound.playSuccess();
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      setSpeechError(null);
      setVoiceTranscript('');
      setShowVoiceToast(true);
    };

    recognition.onerror = (event: any) => {
      console.warn('Speech recognition error:', event.error);
      setSpeechError(`Voice Error: ${event.error}`);
      setIsListening(false);
      sound.playWarning();
      setTimeout(() => setShowVoiceToast(false), 3000);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript.toLowerCase();
      setVoiceTranscript(transcript);
      setIsListening(false);
      
      // Flash the voice commands toast to celebrate success
      setTimeout(() => {
        setShowVoiceToast(false);
      }, 3500);

      // Analyze voice commands
      if (transcript.includes('rescue') || transcript.includes('emergency') || transcript.includes('red') || transcript.includes('activate rescue')) {
        if (!isRescueMode) {
          onRescueToggle();
          sound.playStateChange('red');
        }
      } else if (transcript.includes('stable') || transcript.includes('normal') || transcript.includes('clear') || transcript.includes('system stable') || transcript.includes('stable mode') || transcript.includes('cyan')) {
        if (isRescueMode) {
          onRescueToggle();
          sound.playStateChange('cyan');
        } else {
          onStateChange('cyan');
          sound.playStateChange('cyan');
        }
      } else if (transcript.includes('home') || transcript.includes('dashboard')) {
        handleSpaceChange('dashboard');
      } else if (transcript.includes('mission') || transcript.includes('cockpit')) {
        handleSpaceChange('mission');
      } else if (transcript.includes('study') || transcript.includes('notes')) {
        handleSpaceChange('study');
      } else if (transcript.includes('planner') || transcript.includes('schedule')) {
        handleSpaceChange('planner');
      } else if (transcript.includes('workspace') || transcript.includes('drive')) {
        handleSpaceChange('workspace');
      } else if (transcript.includes('ai') || transcript.includes('brain')) {
        handleSpaceChange('ai');
      } else if (transcript.includes('memory')) {
        handleSpaceChange('memory');
      } else if (transcript.includes('insights') || transcript.includes('stats')) {
        handleSpaceChange('insights');
      } else if (transcript.includes('settings')) {
        handleSpaceChange('settings');
      } else if (transcript.includes('mute')) {
        handleMuteToggle();
      } else if (transcript.includes('horizon')) {
        if (onDesignChange) onDesignChange('velorah');
      } else if (transcript.includes('cyber')) {
        if (onDesignChange) onDesignChange('asme');
      } else if (transcript.includes('cosmic')) {
        if (onDesignChange) onDesignChange('cosmic');
      } else {
        sound.playAir();
      }
    };

    recognition.start();
  };

  // Define unified layout styles shared across all ambient background modes
  const getThemeStyles = () => {
    return {
      fontClass: 'font-sans text-[15px] tracking-normal font-normal text-white/90',
      paddingClass: 'px-5 sm:px-6 pb-6 md:pb-8',
      textClass: 'text-zinc-100/95',
      headingClass: 'font-display text-white font-bold tracking-tight',
      headerBg: 'bg-zinc-950/25 backdrop-blur-lg border-b border-white/10'
    };
  };

  const theme = getThemeStyles();

  const handleSpaceChange = (space: 'dashboard' | 'mission' | 'study' | 'planner' | 'workspace' | 'ai' | 'memory' | 'insights' | 'settings') => {
    if (space === currentSpace) return;
    
    // Play cinematic space switch tone
    sound.playAir();
    
    // Trigger lens zoom/focus simulation
    setLensFocusEffect(true);
    setTimeout(() => {
      onSpaceChange(space);
    }, 200);

    setTimeout(() => {
      setLensFocusEffect(false);
    }, 600);
  };

  const handleMuteToggle = () => {
    const nextMute = !isMuted;
    onMuteToggle(nextMute);
    sound.setMute(nextMute);
    if (!nextMute) {
      sound.playGlass();
    }
  };

  // Label configuration based on active cognitive state
  const getStateMeta = () => {
    switch (cognitiveState) {
      case 'white':
        return { label: 'Listening', color: 'text-white border-white/20 bg-white/5' };
      case 'cyan':
        return { label: 'Ready', color: 'text-cyan-300 border-cyan-500/20 bg-cyan-950/20 shadow-[0_0_8px_rgba(224,247,250,0.15)]' };
      case 'blue':
        return { label: 'Thinking', color: 'text-cyan-400 border-cyan-500/30 bg-cyan-950/30 shadow-[0_0_10px_rgba(0,210,255,0.2)]' };
      case 'violet':
        return { label: 'Planning', color: 'text-purple-400 border-purple-500/20 bg-purple-950/20 shadow-[0_0_10px_rgba(139,92,246,0.2)]' };
      case 'emerald':
        return { label: 'Completed', color: 'text-emerald-400 border-emerald-500/20 bg-emerald-950/20 shadow-[0_0_10px_rgba(16,185,129,0.2)]' };
      case 'red':
        return { label: 'Rescue Active', color: 'text-red-400 border-red-500/30 bg-red-950/30 shadow-[0_0_12px_rgba(239,68,68,0.35)] animate-pulse' };
    }
  };

  const stateMeta = getStateMeta();

  const tabs = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'mission', label: 'Mission', icon: Flag },
    { id: 'study', label: 'Study', icon: BookOpen },
    { id: 'planner', label: 'Planner', icon: CalendarDays },
    { id: 'workspace', label: 'Workspace', icon: FolderOpen },
    { id: 'insights', label: 'Analytics', icon: BarChart3 },
    { id: 'ai', label: 'AI', icon: Sparkles },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <div className={`h-screen max-h-screen flex flex-col relative overflow-hidden transition-all duration-1000 select-none antialiased subpixel-antialiased ${theme.fontClass} ${theme.textClass} ${
      isRescueMode ? 'bg-[#150202]/90' : 'bg-transparent'
    }`}>
      
      {/* Floating Liquid-Glass Header Dock */}
      <header className="fixed top-2.5 left-2.5 right-2.5 sm:top-4 sm:left-4 sm:right-4 z-40 max-w-7xl mx-auto w-[calc(100%-1.25rem)] sm:w-[calc(100%-2rem)] transition-all duration-500">
        <div className={`liquid-glass rounded-full px-4 py-2 flex flex-row items-center justify-between gap-4 shadow-[0_16px_50px_rgba(0,0,0,0.75)] border border-white/10 ${
          selectedDesignId === 'velorah' ? 'bg-amber-950/45' :
          selectedDesignId === 'asme' ? 'bg-indigo-950/55' :
          selectedDesignId === 'study' ? 'bg-amber-950/65' :
          selectedDesignId === 'spline' ? 'bg-teal-950/65' :
          selectedDesignId === 'cosmic' ? 'bg-purple-950/65' : 'bg-black/75'
        }`}>
          
          {/* Left Side: Brand Logo */}
          <div className="flex items-center gap-3 shrink-0">
            <div 
              onClick={() => handleSpaceChange('dashboard')}
              className="flex items-baseline gap-1 cursor-pointer hover:opacity-80 active:scale-95 transition-all select-none"
            >
              <span className="text-base sm:text-lg font-sans font-medium tracking-[0.08em] text-white">KROSS<sup className="text-[7.5px] font-mono font-normal">®</sup></span>
            </div>
          </div>

          {/* Center: Main Space Navigation Tabs */}
          <div className="flex-1 max-w-full overflow-x-auto scrollbar-none px-2">
            <motion.div 
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: {
                    staggerChildren: isRescueMode || cognitiveState === 'red' ? 0.03 : 0.06,
                  }
                }
              }}
              initial="hidden"
              animate="visible"
              className="relative rounded-full p-1 flex flex-row items-center gap-2 bg-black/40 backdrop-blur-2xl border border-white/5 mx-auto w-max max-w-full"
            >
              {tabs.map((tab, idx) => {
                const TabIcon = tab.icon;
                const isActive = currentSpace === tab.id;

                let activeColorClass = 'text-white font-medium';
                let iconColorClass = 'text-white/50';
                let hoverColorClass = 'hover:text-white/90';
                
                if (isActive) {
                  activeColorClass = 'text-cyan-300 font-medium scale-[1.01]';
                  iconColorClass = 'text-cyan-400';
                } else {
                  iconColorClass = 'text-zinc-500';
                  activeColorClass = 'text-zinc-500';
                  hoverColorClass = 'hover:text-zinc-200 transition-colors duration-300';
                }

                // Dynamic physics variables based on cognitiveState
                const stiffnessVal = isRescueMode || cognitiveState === 'red' ? 950 : (cognitiveState === 'cyan' ? 120 : 250);
                const dampingVal = isRescueMode || cognitiveState === 'red' ? 9 : (cognitiveState === 'cyan' ? 26 : 22);
                const massVal = isRescueMode || cognitiveState === 'red' ? 1.6 : 1.0;

                return (
                  <motion.button
                    key={tab.id}
                    variants={{
                      hidden: { 
                        opacity: 0, 
                        scale: isRescueMode || cognitiveState === 'red' ? 0.75 : 0.95, 
                        x: isRescueMode || cognitiveState === 'red' ? (idx % 2 === 0 ? -10 : 10) : 0,
                        y: isRescueMode || cognitiveState === 'red' ? 4 : 2 
                      },
                      visible: { 
                        opacity: 1, 
                        scale: 1, 
                        x: 0,
                        y: 0,
                        transition: {
                          type: 'spring',
                          stiffness: stiffnessVal,
                          damping: dampingVal,
                          mass: massVal
                        }
                      }
                    }}
                    onClick={() => handleSpaceChange(tab.id as any)}
                    className={`relative flex items-center justify-center gap-[10px] py-1.5 px-5 rounded-full text-[15px] font-sans font-medium tracking-wide transition-all duration-300 cursor-pointer select-none whitespace-nowrap ${activeColorClass} ${hoverColorClass}`}
                  >
                    {/* Sliding active capsule background with adaptive physics */}
                    {isActive && (
                      <motion.div
                        layoutId="activeSpacePill"
                        className="absolute inset-0 rounded-full bg-white/[0.06] border border-white/10"
                        transition={{
                          type: 'spring',
                          stiffness: stiffnessVal,
                          damping: dampingVal,
                          mass: massVal
                        }}
                      />
                    )}
                    
                    <span className="relative z-10 flex items-center gap-[10px]">
                      <TabIcon className={`h-[18px] w-[18px] transition-colors ${iconColorClass}`} />
                      <span>{tab.label}</span>
                    </span>
                  </motion.button>
                );
              })}
            </motion.div>
          </div>

          {/* Right Side Operations */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Ambient Theme Cycle Switcher */}
            {onDesignChange && (
              <button
                onClick={() => {
                  const designs = ['velorah', 'asme', 'study', 'spline', 'cosmic'];
                  const currentIndex = designs.indexOf(selectedDesignId || 'velorah');
                  const nextIndex = (currentIndex + 1) % designs.length;
                  const nextDesign = designs[nextIndex];
                  sound.playGlass();
                  onDesignChange(nextDesign);
                }}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-white/10 bg-white/5 text-zinc-300 hover:border-white/20 hover:text-white transition-all duration-300 text-xs font-sans font-medium cursor-pointer"
                title="Cycle Background Design Mode"
              >
                <Waves className="h-3.5 w-3.5 text-cyan-400" />
                <span className="hidden lg:inline">
                  {selectedDesignId === 'velorah' ? 'Horizon' :
                   selectedDesignId === 'asme' ? 'Cyber Core' :
                   selectedDesignId === 'study' ? 'Study' :
                   selectedDesignId === 'spline' ? 'Spline' :
                   selectedDesignId === 'cosmic' ? 'Cosmic' : 'Theme'}
                </span>
              </button>
            )}

            {/* Rescue Mode Indicator Toggle Switch */}
            <button
              onClick={() => {
                sound.playGlass();
                onRescueToggle();
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border transition-all duration-300 text-[10px] font-mono font-bold tracking-wider cursor-pointer ${
                isRescueMode 
                  ? 'border-red-500/40 bg-red-500/15 text-red-400 shadow-[0_0_8px_rgba(239,68,68,0.25)]' 
                  : 'border-white/10 bg-white/5 text-zinc-400 hover:border-white/20 hover:text-white'
              }`}
              title="Toggle System Rescue Mode"
            >
              <ShieldAlert className={`h-3.5 w-3.5 ${isRescueMode ? 'text-red-400 animate-pulse' : 'text-zinc-500'}`} />
              <span className="hidden md:inline">{isRescueMode ? "RESCUE ON" : "RESCUE"}</span>
            </button>

            {/* Voice Control Speech API button */}
            <button
              onClick={startVoiceListening}
              className={`flex items-center justify-center p-1.5 rounded-full border transition-all duration-300 cursor-pointer ${
                isListening 
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.4)] animate-pulse' 
                  : 'border-white/10 bg-white/5 text-zinc-400 hover:border-white/20 hover:text-white'
              }`}
              title="Speak voice command (e.g. 'activate rescue', 'system stable')"
            >
              <Mic className={`h-3.5 w-3.5 ${isListening ? 'animate-bounce text-cyan-300' : ''}`} />
            </button>

            {/* Mute/Unmute Toggle */}
            <button
              onClick={handleMuteToggle}
              className="p-1.5 rounded-full border border-white/10 bg-white/5 text-zinc-400 hover:border-white/20 hover:text-white transition-all duration-300 cursor-pointer flex items-center justify-center"
              title={isMuted ? "Unmute Sound" : "Mute Sound"}
            >
              {isMuted ? <VolumeX className="h-3.5 w-3.5 text-zinc-500" /> : <Volume2 className="h-3.5 w-3.5 text-cyan-400 animate-pulse" />}
            </button>

            {onGoHome && (
              <button
                onClick={() => {
                  sound.playGlass();
                  onGoHome();
                }}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/10 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white transition-all duration-300 text-xs font-sans font-medium cursor-pointer"
                title="Exit to Welcome Screen"
              >
                <span>Exit</span>
              </button>
            )}
          </div>

        </div>
      </header>

      {/* Floating Voice Recognition HUD Toast */}
      <AnimatePresence>
        {showVoiceToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.9 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-black/85 border border-cyan-500/30 shadow-[0_0_20px_rgba(6,182,212,0.25)] backdrop-blur-xl flex items-center gap-3 text-xs font-mono"
          >
            {isListening ? (
              <>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
                </span>
                <span className="text-zinc-300">Listening to OS Speech Stream...</span>
              </>
            ) : voiceTranscript ? (
              <>
                <Sparkles className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span className="text-zinc-400">
                  Decompressed: <span className="text-cyan-300 font-bold">"{voiceTranscript}"</span>
                </span>
              </>
            ) : speechError ? (
              <>
                <AlertCircle className="h-3.5 w-3.5 text-red-400 shrink-0" />
                <span className="text-red-300 font-semibold">{speechError}</span>
              </>
            ) : null}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Body with Clean Fluid Padding */}
      <div className={`flex-1 flex flex-col max-w-7xl w-full mx-auto relative z-10 transition-all duration-500 overflow-hidden pt-28 sm:pt-32 pb-8 ${theme.paddingClass}`}>

        {/* Space Screen Content with Cinematic Lens Zoom / Focus transitions */}
        <main className="flex-1 flex flex-col relative overflow-y-auto min-h-0 pr-1.5 scrollbar-thin">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSpace}
              initial={{ opacity: 0, y: 15, scale: 0.985, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'none' }}
              exit={{ opacity: 0, y: -15, scale: 0.985, filter: 'blur(8px)' }}
              transition={{ duration: 0.4, ease: [0.25, 1, 0.5, 1] }}
              className={`flex-1 flex flex-col antialiased ${
                lensFocusEffect 
                  ? 'blur-md scale-[0.97] opacity-60' 
                  : ''
              }`}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>

      </div>

    </div>
  );
};
