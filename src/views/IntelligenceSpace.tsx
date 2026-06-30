import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cpu, 
  Sparkle, 
  GitMerge, 
  Eye, 
  Compass, 
  ShieldAlert, 
  Settings, 
  Play, 
  Database, 
  Calendar, 
  Mail, 
  FileText,
  Activity,
  Clock,
  ArrowRight,
  Globe,
  Shield,
  Check,
  CheckCircle2,
  History
} from 'lucide-react';
import { GlassSurface } from '../components/ZERO/GlassSurface';
import { sound } from '../components/ZERO/SoundEngine';
import { CylinderCarousel } from '../components/ZERO/CylinderCarousel';

interface IntelligenceSpaceProps {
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
  { id: 'verify', label: 'Verify', desc: 'Test legal terminology alignment and completeness', icon: GitMerge, state: 'emerald' },
  { id: 'learn', label: 'Learn', desc: 'Incorporate user adjustments to refine future predictions', icon: Sparkle, state: 'emerald' },
];

export const IntelligenceSpace: React.FC<IntelligenceSpaceProps> = ({
  isRescueMode,
  onStateChange,
  addLog,
  cognitiveState
}) => {
  const [activeStepIndex, setActiveStepIndex] = useState<number | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [simulatedLogs, setSimulatedLogs] = useState<string[]>([]);
  const [selectedCoreState, setSelectedCoreState] = useState('Workspace Balanced');
  const [viewMode, setViewMode] = useState<'loop' | 'tree' | 'prime' | 'carousel'>('loop');

  // Decision Tree Simulator State
  const [activeScenario, setActiveScenario] = useState<'habit' | 'contract'>('habit');
  const [treeStep, setTreeStep] = useState<number>(0);
  const [treeLogs, setTreeLogs] = useState<string[]>([]);
  const [treeIsActive, setTreeIsActive] = useState<boolean>(false);

  // Prime Minister Scheduling Engine State
  const [pmRunning, setPmRunning] = useState(false);
  const [pmProgress, setPmProgress] = useState(0);
  const [pmLogs, setPmLogs] = useState<string[]>([]);
  const [pmConflictsCount, setPmConflictsCount] = useState(14);
  const [pmCognitiveLoad, setPmCognitiveLoad] = useState(98);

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

    // Formulate a beautiful status log
    let stepLog = '';
    switch (step.id) {
      case 'observe':
        stepLog = 'Observe: Synthesizing Gmail context with Elena Brooks contract specifications...';
        break;
      case 'understand':
        stepLog = 'Understand: Mapped urgency. Standard terms (Net-30) conflicting with Elena\'s requested Net-15.';
        break;
      case 'predict':
        stepLog = 'Predict: Bottleneck risk 85% — delay likely for milestone deliverables if unsigned.';
        break;
      case 'plan':
        stepLog = 'Plan: Formulating custom recovery route. Preparing Net-20 concession compromise draft.';
        break;
      case 'execute':
        stepLog = 'Execute: Staged a premium compromise draft email in Gmail drafts. Created warning flag in Action Space.';
        break;
      case 'verify':
        stepLog = 'Verify: Scanned legal draft with custom compliance checker. Format is 100% verified.';
        break;
      case 'learn':
        stepLog = 'Learn: Workspace calibrated. User preference mapped for rapid contract reconciliations.';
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
        addLog('KROSS Agent Loop successfully completed with zero anomalies detected', 'success');
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [activeStepIndex, isRunning]);

  // Decision Tree Simulation Loop
  useEffect(() => {
    if (!treeIsActive) return;

    let timer: any;
    if (activeScenario === 'habit') {
      const steps = [
        "Predicting bottleneck: System detected user has deferred 08:00 AM 'Code Audit' 3 times this week.",
        "Synthesizing biometrics: Cognitive output peaks recorded between 10:00 AM and 12:00 PM.",
        "Formulating calendar shift: Moving focus block to 10:30 AM to maximize alignment with high energy.",
        "Deploying change autonomously: Recalculated commitments, shifted secondary morning sync to afternoon.",
        "Workspace updated: Learnt pattern 'High Peak Morning Focus'. User notified via silent calendar push."
      ];

      if (treeStep < steps.length) {
        timer = setTimeout(() => {
          setTreeLogs(prev => [...prev, steps[treeStep]]);
          sound.playGlass();
          setTreeStep(prev => prev + 1);
        }, 1200);
      } else {
        setTreeIsActive(false);
        sound.playSuccess();
        addLog("Learned user habit pattern: Shifted Focus block to 10:30 AM optimal peak.", "success");
      }
    } else {
      const steps = [
        "Predicting contract deadlock: Elena Brooks requested Net-15; legal compliance requires Net-30 minimum.",
        "Conflict anticipated: Stalling will push contract execution past Wednesday milestone deadline.",
        "Drafting concession autonomously: Calculated Net-20 concession clause, pre-verifying format compliance.",
        "Staging Workspace actions: Staged draft response in Gmail, moved secondary team alignment block 2 hours later.",
        "Execution complete: Dispatched notification to User. Decision card prepared in Action Space."
      ];

      if (treeStep < steps.length) {
        timer = setTimeout(() => {
          setTreeLogs(prev => [...prev, steps[treeStep]]);
          sound.playGlass();
          setTreeStep(prev => prev + 1);
        }, 1200);
      } else {
        setTreeIsActive(false);
        sound.playSuccess();
        addLog("Autonomous deadlock prevention completed: Gmail draft queued.", "success");
      }
    }

    return () => clearTimeout(timer);
  }, [treeStep, treeIsActive, activeScenario]);

  const startTreeSimulation = (scenario: 'habit' | 'contract') => {
    setActiveScenario(scenario);
    setTreeStep(0);
    setTreeLogs([]);
    setTreeIsActive(true);
    sound.playAir();
  };

  // Prime Minister Scheduling Engine Simulation Loop
  useEffect(() => {
    if (!pmRunning) return;

    const pmSteps = [
      { progress: 15, conflicts: 11, load: 88, log: "Analyzing flight airspace: Transit from London (LHR) to Berlin (BER). Calculated 45-min delay buffer." },
      { progress: 35, conflicts: 7, load: 72, log: "Resolving summit overlap: Chancellor bilateral moved 45 mins later to guarantee security clearance buffer." },
      { progress: 55, conflicts: 3, load: 55, log: "Predictive routing: Factored motorcade travel speeds. Shifted press conference by 15 mins." },
      { progress: 75, conflicts: 1, load: 46, log: "Autonomously generating briefings: Attached G7 briefing dossier B4 to 13:00 PM helicopter leg." },
      { progress: 100, conflicts: 0, load: 38, log: "Rebuild complete: 42 meetings across 12 borders resolved with zero overlapping conflicts." }
    ];

    const currentStep = Math.floor(pmProgress / 20);
    if (currentStep < pmSteps.length) {
      const timer = setTimeout(() => {
        const stepData = pmSteps[currentStep];
        setPmProgress(prev => prev + 20);
        setPmConflictsCount(stepData.conflicts);
        setPmCognitiveLoad(stepData.load);
        setPmLogs(prev => [...prev, stepData.log]);
        sound.playGlass();
      }, 1500);
      return () => clearTimeout(timer);
    } else {
      setPmRunning(false);
      sound.playSuccess();
      addLog("Prime Minister scheduling solver completed: Clean travel & security sequence mapped.", "success");
    }
  }, [pmProgress, pmRunning]);

  const startPmSimulation = () => {
    setPmRunning(true);
    setPmProgress(0);
    setPmLogs([]);
    setPmConflictsCount(14);
    setPmCognitiveLoad(98);
    sound.playAir();
    addLog("Initiated Prime Minister global agenda re-optimization algorithm.", "neural");
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="w-full text-white font-sans select-none pb-12"
    >
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <span className="text-xs uppercase tracking-widest text-cyan-400 font-mono">Cognitive Brain</span>
          <h2 className="text-2xl sm:text-3xl font-normal mt-1">Intelligence Space</h2>
        </div>

        {/* View Mode Pill Switcher */}
        <div className="flex flex-wrap items-center gap-1.5 bg-white/5 p-1 rounded-xl border border-white/10 self-stretch md:self-auto justify-between md:justify-start">
          <button
            onClick={() => { setViewMode('loop'); sound.playWood(); }}
            className={`px-3.5 py-1.5 rounded-lg text-[9px] font-mono tracking-wider transition-all cursor-pointer ${
              viewMode === 'loop'
                ? 'bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 font-bold'
                : 'text-white/60 hover:text-white'
            }`}
          >
            COGNITIVE LOOP
          </button>
          <button
            onClick={() => { setViewMode('tree'); sound.playWood(); }}
            className={`px-3.5 py-1.5 rounded-lg text-[9px] font-mono tracking-wider transition-all cursor-pointer ${
              viewMode === 'tree'
                ? 'bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 font-bold'
                : 'text-white/60 hover:text-white'
            }`}
          >
            AUTONOMOUS ADAPTABILITY ENGINE
          </button>
          <button
            onClick={() => { setViewMode('prime'); sound.playWood(); }}
            className={`px-3.5 py-1.5 rounded-lg text-[9px] font-mono tracking-wider transition-all cursor-pointer ${
              viewMode === 'prime'
                ? 'bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 font-bold'
                : 'text-white/60 hover:text-white'
            }`}
          >
            HIGH-DENSITY SCHEDULING ENGINE
          </button>
          <button
            onClick={() => { setViewMode('carousel'); sound.playWood(); }}
            className={`px-3.5 py-1.5 rounded-lg text-[9px] font-mono tracking-wider transition-all cursor-pointer ${
              viewMode === 'carousel'
                ? 'bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 font-bold'
                : 'text-white/60 hover:text-white'
            }`}
          >
            3D NODES
          </button>
        </div>
        
        <div className="flex flex-row items-center gap-2">
          <Activity className="h-4 w-4 text-cyan-400 animate-pulse" />
          <span className="text-xs font-mono text-white/50">COGNITIVE INDEX: 98.4% STABLE</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {viewMode === 'loop' && (
          <motion.div
            key="loop-view"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-6 w-full"
          >
            {/* Top Grid: Loop Controller and Workspace Nodes */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full">
              {/* PANEL A: Interactive Agent Loop Controller */}
              <div className="lg:col-span-8 flex flex-col gap-5">
                <GlassSurface 
                  intensity={isRescueMode ? 'red' : 'dark'}
                  className="p-6 rounded-2xl bg-black"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b border-white/5">
                    <div>
                      <h3 className="text-lg font-medium text-white">The Autonomous Agent Loop</h3>
                      <p className="text-xs text-white/50 mt-1">
                        Watch KROSS observe, predict, and execute across the unified Google Workspace layer.
                      </p>
                    </div>

                    <button
                      disabled={isRunning}
                      onClick={runAgentLoop}
                      className={`flex flex-row items-center gap-2 px-5 py-2.5 rounded-full font-mono text-xs cursor-pointer select-none transition-all duration-300 ${
                        isRunning 
                          ? 'bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 cursor-not-allowed animate-pulse'
                          : isRescueMode 
                            ? 'bg-red-500/20 hover:bg-red-500/35 border border-red-500/50 text-red-100'
                            : 'bg-white text-black hover:scale-105 active:scale-95 shadow-lg shadow-white/5'
                      }`}
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      {isRunning ? 'AGENT ACTIVE...' : 'INITIATE AGENT CYCLE'}
                    </button>
                  </div>

                  {/* Loop Steps Visualizer */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 mb-8">
                    {LOOP_STEPS.map((step, idx) => {
                      const StepIcon = step.icon;
                      const isActive = activeStepIndex === idx;
                      const isPassed = activeStepIndex !== null && idx < activeStepIndex;

                      return (
                        <GlassSurface
                          key={step.id}
                          intensity={isActive ? 'light' : 'dark'}
                          hoverSound="wood"
                          className={`p-3.5 rounded-xl border transition-all duration-500 flex flex-col justify-between items-center text-center gap-3 relative overflow-hidden ${
                            isActive 
                              ? 'border-cyan-400/40 bg-cyan-950/20 shadow-[0_0_15px_rgba(0,210,255,0.15)] scale-[1.03]' 
                              : isPassed
                                ? 'border-emerald-500/20 bg-emerald-950/5 opacity-70'
                                : 'border-white/5 bg-white/[0.01]'
                          }`}
                        >
                          {/* Tiny index indicator */}
                          <span className="absolute top-2 left-2 text-[8px] font-mono text-white/30">0{idx + 1}</span>

                          <div className={`p-2.5 rounded-full transition-colors ${
                            isActive 
                              ? 'bg-cyan-400/20 text-cyan-300' 
                              : isPassed
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : 'bg-white/5 text-white/50'
                          }`}>
                            <StepIcon className={`h-4.5 w-4.5 ${isActive ? 'animate-spin' : ''}`} style={{ animationDuration: isActive ? '3s' : '0s' }} />
                          </div>

                          <div className="flex flex-col gap-1">
                            <span className="text-xs font-semibold">{step.label}</span>
                            <span className="text-[9px] text-white/40 leading-normal line-clamp-2">{step.desc}</span>
                          </div>

                          {idx < LOOP_STEPS.length - 1 && (
                            <div className="hidden lg:block absolute top-[40%] -right-1.5 w-3 h-[1px] bg-white/10 z-20" />
                          )}
                        </GlassSurface>
                      );
                    })}
                  </div>

                  {/* Console Screen Log */}
                  <div className="bg-black/60 border border-white/5 rounded-xl p-4 font-mono text-[11px] h-48 overflow-y-auto flex flex-col gap-2 shadow-inner">
                    <div className="flex flex-row justify-between text-white/30 border-b border-white/5 pb-2 mb-2">
                      <span>KROSS NEURAL CORE AGENT TERMINAL</span>
                      <span className="animate-pulse">● LIVE STREAM</span>
                    </div>
                    
                    {simulatedLogs.length === 0 ? (
                      <div className="text-white/30 italic my-auto text-center">
                        Terminal active. Click 'INITIATE AGENT CYCLE' above to trigger observation pipelines.
                      </div>
                    ) : (
                      simulatedLogs.map((log, i) => (
                        <motion.div 
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          key={i} 
                          className="flex items-start gap-2 text-cyan-300/90 leading-relaxed"
                        >
                          <span className="text-cyan-500/50 select-none">&gt;</span>
                          <span>{log}</span>
                        </motion.div>
                      ))
                    )}
                  </div>
                </GlassSurface>
              </div>

              {/* PANEL B: Client Integrations and Live Channels */}
              <div className="lg:col-span-4 flex flex-col gap-5">
                <GlassSurface 
                  intensity={isRescueMode ? 'red' : 'dark'}
                  className="p-6 rounded-2xl bg-black flex-1 flex flex-col justify-between"
                >
                  <div>
                    <h3 className="text-lg font-medium text-white mb-2">Workspace Nodes</h3>
                    <p className="text-xs text-white/50">
                      ACTIVE continuous memory synchronizations with connected workspace elements.
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 my-6">
                    <div className="flex flex-row justify-between items-center p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-red-500/10 text-red-400">
                          <Mail className="h-4 w-4" />
                        </div>
                        <div>
                          <span className="text-xs font-semibold block">Gmail Buffer</span>
                          <span className="text-[10px] text-white/40">Elena Brooks compromise concession</span>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/30 px-2 py-0.5 rounded border border-cyan-500/20">STAGED</span>
                    </div>

                    <div className="flex flex-row justify-between items-center p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
                          <Calendar className="h-4 w-4" />
                        </div>
                        <div>
                          <span className="text-xs font-semibold block">Calendar Map</span>
                          <span className="text-[10px] text-white/40">Temporal risk scanning daily</span>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/30 px-2 py-0.5 rounded border border-emerald-500/20">ACTIVE</span>
                    </div>

                    <div className="flex flex-row justify-between items-center p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div>
                          <span className="text-xs font-semibold block">Google Docs Store</span>
                          <span className="text-[10px] text-white/40">System Architecture specifications</span>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-indigo-400 bg-indigo-950/30 px-2 py-0.5 rounded border border-indigo-500/20">SYNCED</span>
                    </div>
                  </div>

                  <div className="text-center">
                    <span className="text-[10px] text-white/40 font-mono">ALL CHANNELS SECURED VIA TLS 1.3</span>
                  </div>
                </GlassSurface>
              </div>
            </div>

            {/* Bottom Grid: Collaborative Multi-Agent Orchestra & Google Integration Layer */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full">
              {/* Collaborative Multi-Agent Orchestra */}
              <div className="lg:col-span-8 flex flex-col gap-5">
                <GlassSurface intensity="dark" className="p-6 rounded-2xl bg-black">
                  <div className="flex justify-between items-center mb-6 pb-4 border-b border-white/5">
                    <div>
                      <h3 className="text-lg font-medium text-white">Collaborative Multi-Agent Orchestra</h3>
                      <p className="text-xs text-white/50 mt-1">
                        Six specialized sub-agents working together with context-passing and parallel execution.
                      </p>
                    </div>
                    <span className="font-mono text-[9px] px-2 py-0.5 rounded bg-cyan-950/30 border border-cyan-500/30 text-cyan-300 font-bold uppercase animate-pulse">
                      6 Agents Online
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* Agent 1 */}
                    <div className="p-4 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] transition-all flex flex-col gap-3 relative">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400">
                            <FileText className="w-4 h-4" />
                          </div>
                          <span className="text-xs font-bold text-white">Planner Agent</span>
                        </div>
                        <span className="text-[8px] font-mono font-bold text-emerald-400 px-1.5 py-0.5 rounded bg-emerald-950/20 border border-emerald-500/20">STANDBY</span>
                      </div>
                      <p className="text-[10px] text-white/40 leading-normal">
                        Decomposes PDF files, identifies milestones, and drafts hierarchical project checklists.
                      </p>
                      <div className="text-[8px] font-mono text-white/20 pt-1.5 border-t border-white/5 flex justify-between">
                        <span>Payload: checklists</span>
                        <span>Channel: Workspace</span>
                      </div>
                    </div>

                    {/* Agent 2 */}
                    <div className="p-4 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] transition-all flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                            <History className="w-4 h-4" />
                          </div>
                          <span className="text-xs font-bold text-white">Research Agent</span>
                        </div>
                        <span className="text-[8px] font-mono font-bold text-emerald-400 px-1.5 py-0.5 rounded bg-emerald-950/20 border border-emerald-500/20">STABLE</span>
                      </div>
                      <p className="text-[10px] text-white/40 leading-normal">
                        Cross-checks previous mission logs and reference guidelines for strict compliance validation.
                      </p>
                      <div className="text-[8px] font-mono text-white/20 pt-1.5 border-t border-white/5 flex justify-between">
                        <span>Payload: context</span>
                        <span>Channel: Filesystem</span>
                      </div>
                    </div>

                    {/* Agent 3 */}
                    <div className="p-4 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] transition-all flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
                            <Calendar className="w-4 h-4" />
                          </div>
                          <span className="text-xs font-bold text-white">Scheduler Agent</span>
                        </div>
                        <span className="text-[8px] font-mono font-bold text-cyan-400 px-1.5 py-0.5 rounded bg-cyan-950/20 border border-cyan-500/20 animate-pulse">OPTIMIZING</span>
                      </div>
                      <p className="text-[10px] text-white/40 leading-normal">
                        Calculates high-density calendar timelines factoring in user fatigue and biometrics.
                      </p>
                      <div className="text-[8px] font-mono text-white/20 pt-1.5 border-t border-white/5 flex justify-between">
                        <span>Payload: timeline</span>
                        <span>Channel: Calendar</span>
                      </div>
                    </div>

                    {/* Agent 4 */}
                    <div className="p-4 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] transition-all flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400">
                            <Mail className="w-4 h-4" />
                          </div>
                          <span className="text-xs font-bold text-white">Comm. Agent</span>
                        </div>
                        <span className="text-[8px] font-mono font-bold text-emerald-400 px-1.5 py-0.5 rounded bg-emerald-950/20 border border-emerald-500/20">STANDBY</span>
                      </div>
                      <p className="text-[10px] text-white/40 leading-normal">
                        Pre-authors apology responses, client concession drafts, and context sync templates.
                      </p>
                      <div className="text-[8px] font-mono text-white/20 pt-1.5 border-t border-white/5 flex justify-between">
                        <span>Payload: email_draft</span>
                        <span>Channel: Gmail</span>
                      </div>
                    </div>

                    {/* Agent 5 */}
                    <div className="p-4 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] transition-all flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                            <Shield className="w-4 h-4" />
                          </div>
                          <span className="text-xs font-bold text-white">Verification Agent</span>
                        </div>
                        <span className="text-[8px] font-mono font-bold text-emerald-400 px-1.5 py-0.5 rounded bg-emerald-950/20 border border-emerald-500/20">READY</span>
                      </div>
                      <p className="text-[10px] text-white/40 leading-normal">
                        Verifies legal specifications, deadline gaps, compliance, and formatting correctness.
                      </p>
                      <div className="text-[8px] font-mono text-white/20 pt-1.5 border-t border-white/5 flex justify-between">
                        <span>Payload: validation</span>
                        <span>Channel: Compiler</span>
                      </div>
                    </div>

                    {/* Agent 6 */}
                    <div className="p-4 rounded-xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.03] transition-all flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-lg bg-violet-500/10 text-violet-400">
                            <Sparkle className="w-4 h-4" />
                          </div>
                          <span className="text-xs font-bold text-white">Learning Agent</span>
                        </div>
                        <span className="text-[8px] font-mono font-bold text-violet-400 px-1.5 py-0.5 rounded bg-violet-950/20 border border-violet-500/20 animate-pulse">LOGGING</span>
                      </div>
                      <p className="text-[10px] text-white/40 leading-normal">
                        Continuously updates task completion rates, fatigue logs, and 10-factor priority weights.
                      </p>
                      <div className="text-[8px] font-mono text-white/20 pt-1.5 border-t border-white/5 flex justify-between">
                        <span>Payload: model_weights</span>
                        <span>Channel: Firestore</span>
                      </div>
                    </div>
                  </div>
                </GlassSurface>
              </div>

              {/* Google Workspace Integration & Closed-Loop Verification */}
              <div className="lg:col-span-4 flex flex-col gap-5">
                <GlassSurface intensity="dark" className="p-6 rounded-2xl bg-black flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-medium text-white mb-2">Google Ecosystem Layer</h3>
                    <p className="text-xs text-white/50">
                      Live authenticated Workspace scopes & strict execution verification indicators.
                    </p>
                  </div>

                  <div className="flex flex-col gap-2.5 my-4">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-white/[0.02] border border-white/5 text-[10px]">
                      <div className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="font-semibold text-white/80">Google Calendar API</span>
                      </div>
                      <span className="text-[8px] font-mono text-emerald-400 bg-emerald-950/20 px-1.5 py-0.5 rounded">CONNECTED</span>
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-lg bg-white/[0.02] border border-white/5 text-[10px]">
                      <div className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="font-semibold text-white/80">Gmail API (Drafts scope)</span>
                      </div>
                      <span className="text-[8px] font-mono text-emerald-400 bg-emerald-950/20 px-1.5 py-0.5 rounded">CONNECTED</span>
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-lg bg-white/[0.02] border border-white/5 text-[10px]">
                      <div className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="font-semibold text-white/80">Google Docs & Drive API</span>
                      </div>
                      <span className="text-[8px] font-mono text-emerald-400 bg-emerald-950/20 px-1.5 py-0.5 rounded">CONNECTED</span>
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-lg bg-white/[0.02] border border-white/5 text-[10px]">
                      <div className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="font-semibold text-white/80">Gemini LLM Router (Flash/Pro)</span>
                      </div>
                      <span className="text-[8px] font-mono text-emerald-400 bg-emerald-950/20 px-1.5 py-0.5 rounded">KEY VERIFIED</span>
                    </div>

                    <div className="flex items-center justify-between p-2 rounded-lg bg-white/[0.02] border border-white/5 text-[10px]">
                      <div className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="font-semibold text-white/80">Firebase Firestore DB</span>
                      </div>
                      <span className="text-[8px] font-mono text-emerald-400 bg-emerald-950/20 px-1.5 py-0.5 rounded">ONLINE</span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-cyan-950/20 border border-cyan-500/20">
                    <span className="text-[9px] font-mono uppercase text-cyan-400 font-bold block mb-1">Closed-Loop Verification</span>
                    <div className="flex flex-col gap-1 text-[9px] text-white/60 font-mono">
                      <div className="flex justify-between items-center">
                        <span>1. Gmail Draft Creation</span>
                        <span className="text-emerald-400 font-bold">VERIFIED ✓</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>2. Calendar Push Confirmation</span>
                        <span className="text-emerald-400 font-bold">VERIFIED ✓</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>3. Specs Outline Ingested</span>
                        <span className="text-emerald-400 font-bold">VERIFIED ✓</span>
                      </div>
                    </div>
                  </div>
                </GlassSurface>
              </div>
            </div>
          </motion.div>
        )}

        {viewMode === 'tree' && (
          <motion.div
            key="tree-view"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5"
          >
            {/* Scenarios Selection Column */}
            <div className="lg:col-span-4 flex flex-col gap-4">
              <GlassSurface intensity="dark" className="p-5 rounded-2xl bg-black flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400">Deep Reasoning</span>
                  <h3 className="text-lg font-medium text-white mt-1 mb-2">Predictive Intervention Engine</h3>
                  <p className="text-xs text-white/50 leading-relaxed">
                    Unlike standard reactive schedulers, KROSS acts pre-emptively in the background. Trigger an intervention pipeline below to watch the autonomous coordination sequence.
                  </p>

                  <div className="flex flex-col gap-3 mt-6">
                    <button
                      onClick={() => startTreeSimulation('habit')}
                      disabled={treeIsActive}
                      className={`w-full p-4 rounded-xl border text-left cursor-pointer transition-all ${
                        activeScenario === 'habit' && treeIsActive
                          ? 'border-violet-500/40 bg-violet-950/20 shadow-md'
                          : activeScenario === 'habit'
                            ? 'border-cyan-500/30 bg-cyan-950/10'
                            : 'border-white/5 bg-white/[0.01] hover:bg-white/[0.03]'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1.5">
                        <History className="h-4 w-4 text-violet-400" />
                        <span className="text-xs font-semibold text-white">Temporal Habit Realignment</span>
                      </div>
                      <p className="text-[10px] text-white/40 leading-normal">
                        Monitors user energy profile. Automatically shifts deferred morning tasks to high cognitive peaks, rescheduling secondary events.
                      </p>
                    </button>

                    <button
                      onClick={() => startTreeSimulation('contract')}
                      disabled={treeIsActive}
                      className={`w-full p-4 rounded-xl border text-left cursor-pointer transition-all ${
                        activeScenario === 'contract' && treeIsActive
                          ? 'border-violet-500/40 bg-violet-950/20 shadow-md'
                          : activeScenario === 'contract'
                            ? 'border-cyan-500/30 bg-cyan-950/10'
                            : 'border-white/5 bg-white/[0.01] hover:bg-white/[0.03]'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1.5">
                        <Shield className="h-4 w-4 text-emerald-400" />
                        <span className="text-xs font-semibold text-white">Pre-emptive Compromise Execution</span>
                      </div>
                      <p className="text-[10px] text-white/40 leading-normal">
                        Foreshows deadlocks in contracts, auto-drafts optimized Gmail concessions, and moves team alignment slots.
                      </p>
                    </button>
                  </div>
                </div>

                <div className="mt-8 border-t border-white/5 pt-4">
                  <span className="text-[10px] font-mono text-white/30">REASONING STABILITY INDEX: 99.1% NOMINAL</span>
                </div>
              </GlassSurface>
            </div>

            {/* Tree Nodes Execution Render Column */}
            <div className="lg:col-span-8">
              <GlassSurface intensity="dark" className="p-6 rounded-2xl bg-black h-full flex flex-col justify-between min-h-[420px]">
                <div>
                  <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6">
                    <div>
                      <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Autonomous Flow Canvas</h4>
                      <p className="text-[10px] text-white/40 mt-0.5">Step-by-step neural progression path</p>
                    </div>
                    {treeIsActive && (
                      <span className="text-[10px] font-mono text-violet-400 animate-pulse uppercase bg-violet-950/30 px-2 py-0.5 rounded border border-violet-500/20">
                        Thinking...
                      </span>
                    )}
                  </div>

                  {treeLogs.length === 0 ? (
                    <div className="h-64 flex flex-col items-center justify-center text-center">
                      <div className="p-4 rounded-full bg-white/[0.02] border border-white/5 mb-3 text-white/25">
                        <Cpu className="h-8 w-8 animate-pulse" />
                      </div>
                      <p className="text-xs text-white/30 italic max-w-sm">
                        No active reasoning session. Select an autonomous scenario on the left panel to execute.
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4 relative pl-8">
                      {/* Vertical connector line */}
                      <div className="absolute left-[13px] top-4 bottom-4 w-[1px] bg-white/10" />

                      {treeLogs.map((log, index) => {
                        const isLast = index === treeLogs.length - 1;
                        return (
                          <motion.div
                            initial={{ opacity: 0, x: -15 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.5 }}
                            key={index}
                            className="flex items-start gap-4 relative"
                          >
                            {/* Dot indicator */}
                            <div className={`absolute -left-[23px] top-1.5 w-2 h-2 rounded-full border transition-all duration-300 ${
                              isLast 
                                ? 'bg-cyan-400 border-cyan-400 scale-125 shadow-[0_0_8px_rgba(0,210,255,0.8)]' 
                                : 'bg-slate-800 border-white/20'
                            }`} />

                            <div className={`p-3.5 rounded-xl border w-full text-xs font-mono transition-all duration-300 ${
                              isLast 
                                ? 'bg-cyan-500/5 border-cyan-500/20 text-cyan-100 shadow-[0_0_15px_rgba(0,210,255,0.03)]' 
                                : 'bg-white/[0.01] border-white/5 text-white/60'
                            }`}>
                              <span className="text-[9px] text-white/30 uppercase block mb-1">NODE DETECTED / STEP 0{index + 1}</span>
                              <p className="leading-relaxed">{log}</p>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {treeLogs.length > 0 && !treeIsActive && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-950/20 p-3 rounded-xl border border-emerald-500/20 mt-6"
                  >
                    <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />
                    <span>Learning Loop committed. Neural weights aligned. Workspace synchronized.</span>
                  </motion.div>
                )}
              </GlassSurface>
            </div>
          </motion.div>
        )}

        {viewMode === 'prime' && (
          <motion.div
            key="prime-view"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5"
          >
            {/* Left Panel: High Density Scheduling Solver */}
            <div className="lg:col-span-4 flex flex-col gap-4">
              <GlassSurface intensity="dark" className="p-6 rounded-2xl bg-black flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold">Ultra-Density Scheduling</span>
                  <h3 className="text-xl font-normal text-white mt-1 mb-2">High-Density Scheduling Engine</h3>
                  <p className="text-xs text-white/50 leading-relaxed mb-6">
                    A demonstration of hyper-density agenda routing. Simulates processing 42 commitments across 12 country transits, security details, flight clearances, and media briefing windows.
                  </p>

                  <div className="grid grid-cols-2 gap-3.5 border-t border-white/5 pt-4 mb-6">
                    <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                      <span className="text-[10px] font-mono text-white/40 block">TOTAL MEETINGS</span>
                      <span className="text-sm font-bold text-white">42 Commitments</span>
                    </div>
                    <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                      <span className="text-[10px] font-mono text-white/40 block">TRANS-BORDER LEGS</span>
                      <span className="text-sm font-bold text-white">12 Countries</span>
                    </div>
                    <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                      <span className="text-[10px] font-mono text-white/40 block">SCHEDULING OVERLAPS</span>
                      <span className={`text-sm font-bold transition-all duration-500 ${pmConflictsCount === 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {pmConflictsCount} Detected
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                      <span className="text-[10px] font-mono text-white/40 block">COGNITIVE LOAD</span>
                      <span className="text-sm font-bold text-white transition-all duration-500">{pmCognitiveLoad}%</span>
                    </div>
                  </div>

                  <button
                    disabled={pmRunning}
                    onClick={startPmSimulation}
                    className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-mono text-xs font-semibold cursor-pointer select-none transition-all duration-300 ${
                      pmRunning
                        ? 'bg-amber-400/10 border border-amber-400/20 text-amber-300 cursor-not-allowed animate-pulse'
                        : 'bg-amber-400 hover:bg-amber-300 text-black shadow-lg hover:scale-[1.01] active:scale-[0.98]'
                    }`}
                  >
                    <Cpu className="h-4 w-4" />
                    {pmRunning ? `RE-STRUCTURING TIMELINE (${pmProgress}%)` : 'EXECUTE HIGH-DENSITY SOLVER'}
                  </button>
                </div>

                <div className="border-t border-white/5 pt-4 text-center">
                  <span className="text-[10px] font-mono text-white/30 uppercase tracking-wider">H-60 AIRSPACE CUSHIONS ENGAGED</span>
                </div>
              </GlassSurface>
            </div>

            {/* Center Panel: AI Twin Multi-Plan Strategist */}
            <div className="lg:col-span-4 flex flex-col gap-4">
              <GlassSurface intensity="dark" className="p-6 rounded-2xl bg-black flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 font-bold">Unforgettable Feature</span>
                  <h3 className="text-xl font-normal text-white mt-1 mb-2">AI Twin Multi-Plan Strategist</h3>
                  <p className="text-xs text-white/50 leading-relaxed mb-6">
                    Runs real-time twin projections across multiple pathways to find the absolute mathematically optimal route.
                  </p>

                  <div className="flex flex-col gap-4">
                    {/* Plan A */}
                    <div className="p-3.5 rounded-xl border border-cyan-500/20 bg-cyan-950/10 flex flex-col gap-2 relative overflow-hidden">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-white flex items-center gap-1.5">
                          Plan Alpha <span className="text-[8px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-normal">RECOMMENDED</span>
                        </span>
                        <span className="font-mono text-xs text-cyan-300 font-bold">94%</span>
                      </div>
                      <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-cyan-400 h-full rounded-full transition-all duration-1000" style={{ width: '94%' }} />
                      </div>
                      <p className="text-[9px] text-white/40 leading-normal">
                        Strict temporal cushions, proactive meeting deferrals, low systemic burn rate.
                      </p>
                    </div>

                    {/* Plan B */}
                    <div className="p-3.5 rounded-xl border border-white/5 bg-white/[0.01] flex flex-col gap-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                          Plan Beta <span className="text-[8px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 font-normal">MID-RISK</span>
                        </span>
                        <span className="font-mono text-xs text-amber-300 font-bold">87%</span>
                      </div>
                      <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-amber-400 h-full rounded-full transition-all duration-1000" style={{ width: '87%' }} />
                      </div>
                      <p className="text-[9px] text-white/40 leading-normal">
                        Zero delays allowed, high cognitive velocity, compressed travel buffers.
                      </p>
                    </div>

                    {/* Plan C */}
                    <div className="p-3.5 rounded-xl border border-white/5 bg-white/[0.01] flex flex-col gap-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-semibold text-white flex items-center gap-1.5">
                          Plan Gamma <span className="text-[8px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-400 font-normal">HIGH BURN</span>
                        </span>
                        <span className="font-mono text-xs text-rose-300 font-bold">72%</span>
                      </div>
                      <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-rose-400 h-full rounded-full transition-all duration-1000" style={{ width: '72%' }} />
                      </div>
                      <p className="text-[9px] text-white/40 leading-normal">
                        Severe travel overlaps, unmitigated air security bottlenecks, high burn threat.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-white/5 pt-4 text-center">
                  <span className="text-[10px] font-mono text-white/30 uppercase tracking-wider">TWIN ANALYSIS SYNCHRONIZED</span>
                </div>
              </GlassSurface>
            </div>

            {/* Right Panel: PM Live Execution Logs */}
            <div className="lg:col-span-4">
              <GlassSurface intensity="dark" className="p-6 rounded-2xl bg-black h-full flex flex-col justify-between min-h-[420px]">
                <div>
                  <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
                    <div>
                      <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Algorithmic Router Terminal</h4>
                      <p className="text-[10px] text-white/40 mt-0.5">Solving airspace slots and bilateral alignment parameters</p>
                    </div>
                    {pmRunning && (
                      <div className="flex items-center gap-1.5 font-mono text-[9px] text-amber-400 animate-pulse">
                        <Globe className="h-3.5 w-3.5 animate-spin" />
                        <span>RE-CALIBRATING TRANSIT LEGS</span>
                      </div>
                    )}
                  </div>

                  <div className="bg-black/40 border border-white/5 rounded-xl p-4 font-mono text-[11px] h-72 overflow-y-auto flex flex-col gap-3.5 shadow-inner">
                    {pmLogs.length === 0 ? (
                      <div className="text-white/30 italic my-auto text-center flex flex-col items-center gap-2">
                        <Globe className="h-8 w-8 text-white/10" />
                        <span>Agenda solver awaiting execution commands. Aligns multilateral slots cleanly.</span>
                      </div>
                    ) : (
                      pmLogs.map((log, index) => (
                        <motion.div
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          key={index}
                          className="flex items-start gap-2 text-amber-100"
                        >
                          <span className="text-amber-500 font-bold select-none">[SOLVE_{index + 1}]</span>
                          <span>{log}</span>
                        </motion.div>
                      ))
                    )}
                  </div>
                </div>

                {pmProgress === 100 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col gap-2 p-3.5 rounded-xl border border-emerald-500/20 bg-emerald-950/10 text-xs font-mono text-emerald-400 mt-4"
                  >
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 stroke-[2.5]" />
                      <strong>GLOBAL AGENDA OPTIMIZED</strong>
                    </div>
                    <p className="text-[10px] text-emerald-400/80 leading-normal pl-6">
                      Successfully cleared 14 timeline deadlocks, introduced travel cushions, and mapped bilateral security criteria autonomously.
                    </p>
                  </motion.div>
                )}
              </GlassSurface>
            </div>
          </motion.div>
        )}

        {viewMode === 'carousel' && (
          <motion.div
            key="carousel-view"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="w-full"
          >
            <GlassSurface 
              intensity={isRescueMode ? 'red' : 'dark'}
              className="p-6 rounded-2xl bg-black"
            >
              <div className="mb-6 pb-4 border-b border-white/5">
                <h3 className="text-lg font-medium text-white">Active Systemic Nodes</h3>
                <p className="text-xs text-white/50 mt-1">
                  Volumetric 3D interactive ledger cards managing real-time memory vaults, systemic triggers, and layout models.
                </p>
              </div>

              {/* 3D Volumetric Cylinder Carousel */}
              <CylinderCarousel />
            </GlassSurface>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

