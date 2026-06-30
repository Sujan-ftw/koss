import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Settings, 
  Volume2, 
  VolumeX, 
  Radio, 
  Compass, 
  Activity, 
  Sparkle,
  Sliders,
  Flame,
  ShieldAlert,
  Clock,
  Gauge
} from 'lucide-react';
import { GlassSurface } from '../components/ZERO/GlassSurface';
import { sound } from '../components/ZERO/SoundEngine';
import { PremiumSwitch } from '../components/ZERO/PremiumSwitch';
import { WheelSelector } from '../components/ZERO/WheelSelector';
import { AnalogClock } from '../components/ZERO/AnalogClock';

interface SystemSpaceProps {
  cognitiveState: 'white' | 'cyan' | 'blue' | 'violet' | 'emerald' | 'red';
  onStateChange: (state: 'white' | 'cyan' | 'blue' | 'violet' | 'emerald' | 'red') => void;
  isMuted: boolean;
  onMuteToggle: (mute: boolean) => void;
  isRescueMode: boolean;
  onRescueToggle: () => void;
}

export const SystemSpace: React.FC<SystemSpaceProps> = ({
  cognitiveState,
  onStateChange,
  isMuted,
  onMuteToggle,
  isRescueMode,
  onRescueToggle
}) => {
  const [synthDetune, setSynthDetune] = useState(0);
  const [priorityWheel, setPriorityWheel] = useState<'value-1' | 'value-2' | 'value-3'>('value-2');

  const handleStateClick = (state: 'white' | 'cyan' | 'blue' | 'violet' | 'emerald' | 'red') => {
    onStateChange(state);
    sound.playStateChange(state);
  };

  const handleMuteChange = () => {
    const nextMute = !isMuted;
    onMuteToggle(nextMute);
    sound.setMute(nextMute);
    if (!nextMute) {
      sound.playGlass();
    }
  };

  const playCustomTone = (type: 'wood' | 'glass' | 'air' | 'success' | 'warning') => {
    switch (type) {
      case 'wood':
        sound.playWood();
        break;
      case 'glass':
        sound.playGlass();
        break;
      case 'air':
        sound.playAir();
        break;
      case 'success':
        sound.playSuccess();
        break;
      case 'warning':
        sound.playWarning();
        break;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="w-full text-white font-sans select-none pb-12"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <span className="text-xs font-sans font-medium tracking-wider text-zinc-400">Central System Console</span>
          <h2 className="text-2xl sm:text-3xl font-normal mt-1">System Space</h2>
        </div>
        
        <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 bg-white/5 px-3 py-1.5 rounded-full border border-white/5">
          <Settings className="h-4 w-4 text-cyan-400" />
          <span className="text-[10px] tracking-wide">Firmware v1.0.4 — Calibrated</span>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* PANEL 1: Sensory Sound System (8-cols on lg) */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          <GlassSurface 
            intensity={isRescueMode ? 'red' : 'dark'}
            className="p-6 rounded-2xl bg-black"
          >
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-white/5">
              <div>
                <h3 className="text-lg font-medium text-white flex items-center gap-2">
                  <Sliders className="h-4 w-4 text-cyan-400" />
                  Tactile Sound Synthesizer
                </h3>
                <p className="text-xs text-white/50 mt-1">
                  Configure real-time physical oscillators, filters, and audio triggers.
                </p>
              </div>

              {/* Premium Switch for Sound Mutability */}
              <div className="flex items-center gap-3">
                <PremiumSwitch
                  checked={!isMuted}
                  onChange={(active) => {
                    onMuteToggle(!active);
                    sound.setMute(!active);
                  }}
                  id="muteSwitch"
                  label={isMuted ? "MUTE ACTIVE" : "SOUND LIVE"}
                />
              </div>
            </div>

            {/* Test Triggers */}
            <div className="mb-8">
              <span className="text-xs font-mono text-white/40 uppercase tracking-widest block mb-3">Synthesizer Oscillators</span>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                
                <button
                  onClick={() => playCustomTone('wood')}
                  className="p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/20 text-center font-mono text-xs flex flex-col items-center gap-2 group transition-all cursor-pointer"
                >
                  <span className="h-7 w-7 rounded-lg bg-[#8B5CF6]/10 text-[#8B5CF6] flex items-center justify-center font-bold text-xs group-hover:scale-110 transition-transform">W</span>
                  <span>Wood Block</span>
                </button>

                <button
                  onClick={() => playCustomTone('glass')}
                  className="p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/20 text-center font-mono text-xs flex flex-col items-center gap-2 group transition-all cursor-pointer"
                >
                  <span className="h-7 w-7 rounded-lg bg-cyan-400/10 text-cyan-400 flex items-center justify-center font-bold text-xs group-hover:scale-110 transition-transform">G</span>
                  <span>Glass Shimmer</span>
                </button>

                <button
                  onClick={() => playCustomTone('air')}
                  className="p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/20 text-center font-mono text-xs flex flex-col items-center gap-2 group transition-all cursor-pointer"
                >
                  <span className="h-7 w-7 rounded-lg bg-indigo-400/10 text-indigo-400 flex items-center justify-center font-bold text-xs group-hover:scale-110 transition-transform">A</span>
                  <span>Air Breath</span>
                </button>

                <button
                  onClick={() => playCustomTone('success')}
                  className="p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/20 text-center font-mono text-xs flex flex-col items-center gap-2 group transition-all cursor-pointer"
                >
                  <span className="h-7 w-7 rounded-lg bg-emerald-400/10 text-emerald-400 flex items-center justify-center font-bold text-xs group-hover:scale-110 transition-transform">S</span>
                  <span>Success Chord</span>
                </button>

                <button
                  onClick={() => playCustomTone('warning')}
                  className="p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/20 text-center font-mono text-xs flex flex-col items-center gap-2 group transition-all cursor-pointer col-span-2 sm:col-span-1"
                >
                  <span className="h-7 w-7 rounded-lg bg-red-400/10 text-red-400 flex items-center justify-center font-bold text-xs group-hover:scale-110 transition-transform">W</span>
                  <span>Warning Klaxon</span>
                </button>

              </div>
            </div>

            {/* Simulated Tuner Slider */}
            <div>
              <div className="flex justify-between items-center text-xs font-mono text-white/40 mb-2">
                <span>OSCILLATOR HARMONIC COUPLING</span>
                <span>{synthDetune} HZ</span>
              </div>
              <input
                type="range"
                min="-100"
                max="100"
                value={synthDetune}
                onChange={(e) => {
                  setSynthDetune(Number(e.target.value));
                  if (Math.abs(Number(e.target.value)) % 10 === 0) {
                    sound.playWood();
                  }
                }}
                className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-400 focus:outline-none"
              />
            </div>

          </GlassSurface>
        </div>

        {/* PANEL 2: Cognitive State Controllers & Rescue Trigger (4-cols on lg) */}
        <div className="lg:col-span-4 flex flex-col gap-5">
          <GlassSurface 
            intensity={isRescueMode ? 'red' : 'dark'}
            className="p-6 rounded-2xl bg-black flex-1 flex flex-col justify-between"
          >
            <div>
              <h3 className="text-lg font-medium text-white mb-2">Cognitive States</h3>
              <p className="text-xs text-white/50">
                Manually shift KROSS's core operating modes or toggle emergency Rescue Mode protocols.
              </p>
            </div>

            {/* Core States Column */}
            <div className="flex flex-col gap-2 my-5">
              
              <button
                onClick={() => handleStateClick('white')}
                className={`p-2.5 rounded-xl text-left text-xs font-mono border transition-all flex items-center justify-between cursor-pointer ${
                  cognitiveState === 'white' 
                    ? 'bg-white text-black border-transparent font-semibold shadow-lg' 
                    : 'bg-white/[0.01] border-white/5 text-white/70 hover:border-white/20'
                }`}
              >
                <span>WHITE: Listening / Idle</span>
                <span className={`h-2 w-2 rounded-full ${cognitiveState === 'white' ? 'bg-black' : 'bg-white'}`} />
              </button>

              <button
                onClick={() => handleStateClick('cyan')}
                className={`p-2.5 rounded-xl text-left text-xs font-mono border transition-all flex items-center justify-between cursor-pointer ${
                  cognitiveState === 'cyan' 
                    ? 'bg-cyan-400 text-black border-transparent font-semibold shadow-lg' 
                    : 'bg-white/[0.01] border-white/5 text-cyan-300/80 hover:border-cyan-400/20'
                }`}
              >
                <span>CYAN: Ready</span>
                <span className={`h-2 w-2 rounded-full ${cognitiveState === 'cyan' ? 'bg-black animate-pulse' : 'bg-cyan-400'}`} />
              </button>

              <button
                onClick={() => handleStateClick('blue')}
                className={`p-2.5 rounded-xl text-left text-xs font-mono border transition-all flex items-center justify-between cursor-pointer ${
                  cognitiveState === 'blue' 
                    ? 'bg-cyan-500 text-black border-transparent font-semibold shadow-lg' 
                    : 'bg-white/[0.01] border-white/5 text-cyan-400 hover:border-cyan-500/20'
                }`}
              >
                <span>BLUE: Thinking</span>
                <span className={`h-2 w-2 rounded-full ${cognitiveState === 'blue' ? 'bg-black animate-spin' : 'bg-cyan-500'}`} />
              </button>

              <button
                onClick={() => handleStateClick('violet')}
                className={`p-2.5 rounded-xl text-left text-xs font-mono border transition-all flex items-center justify-between cursor-pointer ${
                  cognitiveState === 'violet' 
                    ? 'bg-purple-500 text-black border-transparent font-semibold shadow-lg' 
                    : 'bg-white/[0.01] border-white/5 text-purple-400 hover:border-purple-500/20'
                }`}
              >
                <span>VIOLET: Planning</span>
                <span className={`h-2 w-2 rounded-full ${cognitiveState === 'violet' ? 'bg-black' : 'bg-purple-500'}`} />
              </button>

              <button
                onClick={() => handleStateClick('emerald')}
                className={`p-2.5 rounded-xl text-left text-xs font-mono border transition-all flex items-center justify-between cursor-pointer ${
                  cognitiveState === 'emerald' 
                    ? 'bg-emerald-400 text-black border-transparent font-semibold shadow-lg' 
                    : 'bg-white/[0.01] border-white/5 text-emerald-400 hover:border-emerald-400/20'
                }`}
              >
                <span>EMERALD: Completed</span>
                <span className={`h-2 w-2 rounded-full ${cognitiveState === 'emerald' ? 'bg-black' : 'bg-emerald-400'}`} />
              </button>

            </div>

            {/* Rescue Mode Manual Toggle */}
            <button
              onClick={() => {
                onRescueToggle();
                sound.playStateChange('red');
              }}
              className={`w-full p-4 rounded-xl font-mono text-xs font-bold border transition-all flex items-center justify-center gap-2 cursor-pointer select-none ${
                isRescueMode 
                  ? 'bg-red-500 text-white border-transparent animate-pulse shadow-lg shadow-red-500/20' 
                  : 'bg-red-950/20 hover:bg-red-950/40 border-red-500/30 text-red-400'
              }`}
            >
              <ShieldAlert className="h-4.5 w-4.5" />
              {isRescueMode ? 'DISABLE RESCUE MODE' : 'ENGAGE RESCUE MODE'}
            </button>

          </GlassSurface>
        </div>

      </div>

      {/* NEW BENTO ROW: Wheel Selector and Chronos Watch Face */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
        
        {/* Wheel Selector Bento */}
        <GlassSurface intensity="dark" className="p-6 rounded-2xl bg-black flex flex-col md:flex-row items-center gap-6 justify-between border border-white/5">
          <div className="flex-1 flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Gauge className="h-4.5 w-4.5 text-cyan-400 animate-pulse" />
                <h3 className="text-lg font-medium text-white">Neural Priority Wheel</h3>
              </div>
              <p className="text-xs text-white/50 leading-relaxed">
                Spin KROSS's analog priority wheel selector to lock in your desired algorithmic model intensity constraints.
              </p>
            </div>

            <div className="mt-6 p-4 rounded-xl bg-white/[0.02] border border-white/5 text-xs font-mono">
              <span className="text-cyan-400 font-bold uppercase tracking-widest block mb-1">
                {priorityWheel === 'value-1' ? '01 // PRIME PRIORITY' : priorityWheel === 'value-2' ? '02 // SELECT PRIORITY' : '03 // ULTRA PRIORITY'}
              </span>
              <p className="text-white/60 leading-relaxed font-sans">
                {priorityWheel === 'value-1' 
                  ? 'Optimized for instant high-compute autonomous agents and immediate reactive scheduling sweeps.' 
                  : priorityWheel === 'value-2' 
                    ? 'Standard adaptive planning. Maintains balanced calendar limits, cognitive breathing space, and active limits.' 
                    : 'Deep neural calendar de-fragmentation mode. Boosts urgent tasks with extreme continuous priorities.'}
              </p>
            </div>
          </div>

          <div className="shrink-0">
            <WheelSelector value={priorityWheel} onChange={setPriorityWheel} />
          </div>
        </GlassSurface>

        {/* Live Analog Clock Bento */}
        <GlassSurface intensity="dark" className="p-6 rounded-2xl bg-black flex flex-col sm:flex-row items-center gap-6 justify-between border border-white/5">
          <div className="flex-1 flex flex-col justify-between h-full">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Clock className="h-4.5 w-4.5 text-emerald-400" />
                <h3 className="text-lg font-medium text-white">Analog Chronos</h3>
              </div>
              <p className="text-xs text-white/50 leading-relaxed">
                Continuous physical time anchor synchronized in real-time with your operator system latency clocks.
              </p>
            </div>

            <div className="mt-6 p-4 rounded-xl bg-white/[0.02] border border-white/5 text-[10px] font-mono text-white/40 space-y-1">
              <div className="flex justify-between">
                <span>TIME CONTEXT:</span>
                <span className="text-white">LOCAL OPERATING TIME</span>
              </div>
              <div className="flex justify-between">
                <span>LATENCY GAP:</span>
                <span className="text-emerald-400">0.02MS - LOCKED</span>
              </div>
              <div className="flex justify-between">
                <span>INDEX SCALE:</span>
                <span className="text-white">II ROMAN MARKS</span>
              </div>
            </div>
          </div>

          <div className="shrink-0 flex items-center justify-center p-2 rounded-full bg-black/40 border border-white/5 shadow-2xl">
            <AnalogClock />
          </div>
        </GlassSurface>

      </div>
    </motion.div>
  );
};
