import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cpu, 
  Sparkle, 
  Eye, 
  Compass, 
  ShieldAlert, 
  Play, 
  Activity, 
  Send, 
  CheckCircle2, 
  BrainCircuit, 
  Terminal, 
  Zap,
  Globe,
  Loader2
} from 'lucide-react';
import { GlassSurface } from '../components/ZERO/GlassSurface';
import { sound } from '../components/ZERO/SoundEngine';

interface AISpaceProps {
  isRescueMode: boolean;
  onStateChange: (state: 'white' | 'cyan' | 'blue' | 'violet' | 'emerald' | 'red') => void;
  addLog: (text: string, type: 'info' | 'success' | 'warning' | 'neural') => void;
  cognitiveState: string;
}

const LOOP_STEPS = [
  { id: 'observe', label: 'Observe', desc: 'Scan workspace files, Gmail, and Google Calendar updates', icon: Eye, state: 'white' },
  { id: 'understand', label: 'Understand', desc: 'Synthesize context, mapping temporal dependencies and urgency', icon: Cpu, state: 'cyan' },
  { id: 'predict', label: 'Predict', desc: 'Forecast bottlenecks, timeline slips, and missing assets', icon: ShieldAlert, state: 'blue' },
  { id: 'plan', label: 'Plan', desc: 'Generate multi-step recovery routes and craft asset drafts', icon: Compass, state: 'violet' },
  { id: 'execute', label: 'Execute', desc: 'Coordinate Google Workspace APIs to draft responses', icon: Play, state: 'violet' },
  { id: 'verify', label: 'Verify', desc: 'Test legal terminology alignment and completeness', icon: Play, state: 'emerald' },
  { id: 'learn', label: 'Learn', desc: 'Incorporate user adjustments to refine future predictions', icon: Sparkle, state: 'emerald' },
];

export const AISpace: React.FC<AISpaceProps> = ({
  isRescueMode,
  onStateChange,
  addLog,
  cognitiveState
}) => {
  const [activeStepIndex, setActiveStepIndex] = useState<number | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [simulatedLogs, setSimulatedLogs] = useState<string[]>([]);
  const [promptInput, setPromptInput] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [researchResults, setResearchResults] = useState<string | null>(null);

  const runAgentLoop = () => {
    if (isRunning) return;
    setIsRunning(true);
    setActiveStepIndex(0);
    setSimulatedLogs([]);
    sound.playStateChange('blue');
    addLog('Initiated KROSS Agent Loop execution protocol', 'neural');
  };

  useEffect(() => {
    if (activeStepIndex === null || !isRunning) return;

    const step = LOOP_STEPS[activeStepIndex];
    onStateChange(step.state as any);
    sound.playStateChange(step.state as any);

    let stepLog = '';
    switch (step.id) {
      case 'observe':
        stepLog = 'Observe: Scanning active Workspace files, email buffers, and calendar overlaps...';
        break;
      case 'understand':
        stepLog = 'Understand: Map generated. Identified target deadlines and dependencies.';
        break;
      case 'predict':
        stepLog = 'Predict: Found high bottleneck risk on Q2 Core System Audit due to late drafts.';
        break;
      case 'plan':
        stepLog = 'Plan: Formulating custom trajectory. Staging compromise Net-20 clause draft.';
        break;
      case 'execute':
        stepLog = 'Execute: Syncing document drafts with Workspace directory and email drafts.';
        break;
      case 'verify':
        stepLog = 'Verify: Completed format audit. Verified alignment with compliance standard.';
        break;
      case 'learn':
        stepLog = 'Learn: Trajectory stabilized. High peak evening focus pattern saved.';
        break;
    }

    setSimulatedLogs(prev => [...prev, stepLog]);
    addLog(stepLog, step.id === 'predict' ? 'warning' : step.id === 'verify' ? 'success' : 'info');

    const timer = setTimeout(() => {
      if (activeStepIndex < LOOP_STEPS.length - 1) {
        setActiveStepIndex(activeStepIndex + 1);
      } else {
        setIsRunning(false);
        setActiveStepIndex(null);
        onStateChange('cyan');
        sound.playStateChange('emerald');
        addLog('KROSS Agent Loop successfully completed with zero anomalies', 'success');
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [activeStepIndex, isRunning]);

  const handleResearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptInput.trim()) return;

    sound.playGlass();
    setIsSearching(true);
    setResearchResults(null);
    addLog(`AI Research Agent: Deploying web-search crawling thread for "${promptInput}"...`, 'neural');

    setTimeout(() => {
      setIsSearching(false);
      setResearchResults(`Compiled Search Grounding: Spacing guidelines recommend a 1:1.6 Golden Ratio for margins on compact desktop headers, utilizing a maximum width of 1280px with centered fluid layouts to support fluid resize-observers without reflow glitches.`);
      sound.playSuccess();
      addLog(`AI Research Agent: Compiled grounding data successfully.`, 'success');
    }, 2000);
  };

  return (
    <div className="w-full text-white flex flex-col font-sans select-none pb-12">
      {/* Title */}
      <div className="mb-8 mt-2">
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-instrument font-light text-white leading-[0.95] tracking-tight">
          AI Intelligence
        </h1>
        <p className="text-xs font-medium text-zinc-500 font-sans uppercase tracking-[0.08em] mt-3">Deploy autonomous loops, ground queries, and view reasoning</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
        {/* Core Agent Loop (Reasoning Engine with Premium Animated Border & Particle Fields) */}
        <div className={`lg:col-span-8 p-[1.5px] rounded-2xl relative overflow-hidden transition-all duration-500 shadow-2xl ${
          isRunning ? 'bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500' : 'bg-white/5'
        }`}>
          {/* Rotating border gradient (active only when loop is running) */}
          {isRunning && (
            <motion.div
              className="absolute inset-0 bg-[conic-gradient(from_0deg,#22d3ee,#6366f1,#a855f7,#22d3ee)] rounded-2xl"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
            />
          )}

          <GlassSurface intensity="dark" className="relative h-full p-5 rounded-[15px] flex flex-col justify-between min-h-[420px] overflow-hidden z-10 border-0 bg-zinc-950/98">
            {/* Background Floating Particles field */}
            {isRunning && (
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                {[...Array(6)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-1.5 h-1.5 rounded-full bg-cyan-400/20 shadow-[0_0_8px_rgba(34,211,238,0.5)]"
                    style={{
                      left: `${15 + i * 16}%`,
                      top: `${30 + (i % 3) * 20}%`
                    }}
                    animate={{
                      y: [0, -35, 0],
                      opacity: [0.2, 0.9, 0.2],
                      scale: [1, 1.4, 1]
                    }}
                    transition={{
                      duration: 3 + (i % 2) * 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: i * 0.4
                    }}
                  />
                ))}
              </div>
            )}

            <div className="relative z-10">
              <div className="flex justify-between items-center border-b border-white/5 pb-2.5 mb-4">
                <div className="flex flex-col">
                  <span className="text-xs font-semibold tracking-[0.02em] text-white/95 font-display">Autonomous Reasoning Loop (OODA)</span>
                  <span className="text-[8px] font-mono text-zinc-500 uppercase mt-0.5">Real-time KROSS Cognitive Orchestrator</span>
                </div>
                <button
                  onClick={runAgentLoop}
                  disabled={isRunning}
                  className="relative overflow-hidden group px-4 py-1.5 bg-white text-black font-medium text-xs rounded-full transition-all cursor-pointer shadow-md disabled:bg-zinc-800 disabled:text-zinc-500 border border-white/10"
                >
                  <span className="relative z-10">{isRunning ? 'Synthesizing...' : 'Deploy Agent Loop'}</span>
                  {!isRunning && (
                    <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-0" />
                  )}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-7 gap-2.5 mb-5 relative z-10">
                {LOOP_STEPS.map((step, idx) => {
                  const StepIcon = step.icon;
                  const isActive = activeStepIndex === idx;
                  const isCompleted = activeStepIndex !== null && idx < activeStepIndex;

                  return (
                    <motion.div
                      key={step.id}
                      className={`p-3 rounded-xl border flex flex-col items-center justify-between min-h-[120px] text-center transition-all relative overflow-hidden group/node ${
                        isActive 
                          ? 'border-cyan-400 bg-cyan-950/30 text-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.25)]' 
                          : isCompleted 
                          ? 'bg-emerald-500/[0.02] border-emerald-500/20 text-emerald-400'
                          : 'bg-white/[0.01] border-white/5 text-white/40 hover:border-white/10'
                      }`}
                      whileHover={{ y: isRunning ? 0 : -2, scale: isRunning ? 1 : 1.02 }}
                    >
                      {/* Active Node Intensity Radial Glow */}
                      {isActive && (
                        <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/10 to-transparent pointer-events-none animate-pulse" />
                      )}

                      <span className={`text-[8.5px] font-mono font-bold uppercase tracking-wider block ${
                        isActive ? 'text-cyan-400' : isCompleted ? 'text-emerald-400' : 'text-zinc-500'
                      }`}>
                        {idx + 1}. {step.label}
                      </span>
                      
                      <div className="relative my-2">
                        {isActive && (
                          <span className="absolute inset-0 rounded-full bg-cyan-400/20 blur-md scale-150 animate-ping" />
                        )}
                        <StepIcon className={`h-5 w-5 transition-colors relative z-10 ${
                          isActive ? 'text-cyan-400' : isCompleted ? 'text-emerald-400' : 'text-zinc-600 group-hover/node:text-zinc-400'
                        }`} />
                      </div>

                      <span className="text-[7px] font-mono leading-tight block uppercase tracking-widest opacity-40">
                        {step.id}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Reasoning Agent Logs */}
            <div className="p-4 rounded-xl bg-black/40 border border-white/5 flex-1 min-h-[120px] max-h-[160px] overflow-y-auto font-mono text-[10px] leading-relaxed text-zinc-400 relative z-10">
              <span className="text-[8px] text-white/30 block uppercase tracking-widest mb-2 font-bold">REASONING DISPATCH CHANNELS</span>
              <div className="space-y-1.5">
                {simulatedLogs.map((log, index) => (
                  <div key={index} className="flex gap-2 items-start">
                    <Zap className="h-3 w-3 text-cyan-400 mt-0.5 shrink-0" />
                    <p>{log}</p>
                  </div>
                ))}
                {simulatedLogs.length === 0 && (
                  <p className="text-zinc-600 italic text-center py-4">Click "Deploy Agent Loop" to run autonomous diagnostics.</p>
                )}
              </div>
            </div>
          </GlassSurface>
        </div>

        {/* AI Research Grounding */}
        <GlassSurface intensity="dark" className="lg:col-span-4 p-5 rounded-2xl border border-white/5 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center border-b border-white/5 pb-2.5 mb-3.5">
              <div className="flex items-center gap-1.5">
                <Globe className="h-4 w-4 text-cyan-400" />
                <span className="text-xs font-semibold tracking-[0.02em] text-white/90 font-display">Deep Research & Grounding</span>
              </div>
              <span className="text-[8px] font-mono text-cyan-300">WEB SCAN</span>
            </div>
            <p className="text-xs text-white/60 leading-relaxed mb-4">
              Search the web and academic journals securely. Retrieve verified citations for syllabus terms automatically.
            </p>

            <form onSubmit={handleResearchSubmit} className="relative mb-4">
              <input
                type="text"
                placeholder="Search spacing ratios or compliance criteria..."
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                disabled={isSearching}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-white/30 focus:outline-none pr-10"
              />
              <button 
                type="submit" 
                disabled={isSearching}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-cyan-400 hover:text-cyan-300 transition-colors"
              >
                {isSearching ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              </button>
            </form>
          </div>

          <div className="p-3.5 rounded-xl bg-black/40 border border-white/5 text-xs text-left">
            <span className="text-[8px] font-mono text-white/30 block uppercase tracking-widest mb-2 font-bold">GROUNDING EVIDENCE</span>
            {researchResults ? (
              <p className="text-white/80 leading-relaxed text-[10.5px] font-sans">
                {researchResults}
              </p>
            ) : (
              <p className="text-zinc-600 italic text-center py-4 font-mono text-[10px]">
                Search for a query to compile grounded evidence.
              </p>
            )}
          </div>
        </GlassSurface>
      </div>

    </div>
  );
};
