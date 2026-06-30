import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Clock,
  Zap,
  Activity,
  ShieldAlert,
  Sliders,
  Play,
  Pause,
  RotateCcw,
  Check,
  Plus,
  AlertTriangle,
  Flame,
  Award,
  Sparkles,
  RefreshCw,
  Heart,
  EyeOff,
  User,
  Coffee,
  Battery,
  Layers,
  ArrowRight,
  TrendingUp,
  X,
  Calendar,
  BrainCircuit,
  TrendingDown,
  Info,
  CheckCircle,
  Sparkle,
  Lock
} from 'lucide-react';
import { GlassSurface } from '../components/ZERO/GlassSurface';
import { sound } from '../components/ZERO/SoundEngine';

interface DeadlineCockpitProps {
  tasks: any[];
  setTasks: React.Dispatch<React.SetStateAction<any[]>>;
  isRescueMode: boolean;
  onRescueToggle?: (active: boolean) => void;
  addLog: (text: string, type: 'info' | 'success' | 'warning' | 'neural') => void;
  completionProbability: number;
}

interface FocusSessionReport {
  id: string;
  durationMinutes: number;
  interruptions: number;
  completed: boolean;
  timestamp: string;
}

export const DeadlineCockpit: React.FC<DeadlineCockpitProps> = ({
  tasks,
  setTasks,
  isRescueMode,
  onRescueToggle,
  addLog,
  completionProbability
}) => {
  // Navigation Tabs for Cockpit
  const [activeSubTab, setActiveSubTab] = useState<'cockpit' | 'weekly' | 'ai_hub'>('cockpit');

  // 1. Energy Meter state (😴, 😐, 😀, 🔥)
  const [energyLevel, setEnergyLevel] = useState<'sleep' | 'normal' | 'high' | 'unstoppable'>('high');

  // 2. Decision Comparison state ('balanced' | 'fast' | 'low_stress')
  const [activePlan, setActivePlan] = useState<'balanced' | 'fast' | 'low_stress'>('balanced');

  // Dynamic adjustments based on plan
  const planModifiers = {
    balanced: { timeSaved: 5.7, riskReduction: 31, completionInc: 24, hoursNeeded: 5.5, rate: 84 },
    fast: { timeSaved: 7.2, riskReduction: 45, completionInc: 32, hoursNeeded: 4.0, rate: 91 },
    low_stress: { timeSaved: 3.5, riskReduction: 18, completionInc: 15, hoursNeeded: 7.0, rate: 79 }
  }[activePlan];

  // Time Budget state
  const [availableHours, setAvailableHours] = useState<number>(6);
  const neededHours = planModifiers.hoursNeeded;
  const timeDeficit = Math.max(0, neededHours - availableHours);

  // 3. Focus Lock Timer state (25, 50, 90 mins)
  const [focusDuration, setFocusDuration] = useState<number>(25); // in minutes
  const [focusTimeLeft, setFocusTimeLeft] = useState<number>(25 * 60); // in seconds
  const [isFocusRunning, setIsFocusRunning] = useState<boolean>(false);
  const [interruptionCount, setInterruptionCount] = useState<number>(0);
  const [sessionReports, setSessionReports] = useState<FocusSessionReport[]>([
    { id: '1', durationMinutes: 25, interruptions: 1, completed: true, timestamp: '10:30 AM' },
    { id: '2', durationMinutes: 50, interruptions: 3, completed: true, timestamp: '2:15 PM' }
  ]);
  const [activeReport, setActiveReport] = useState<FocusSessionReport | null>(null);

  // Focus Lock timer tick
  useEffect(() => {
    let timerId: NodeJS.Timeout;
    if (isFocusRunning && focusTimeLeft > 0) {
      timerId = setInterval(() => {
        setFocusTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (isFocusRunning && focusTimeLeft === 0) {
      setIsFocusRunning(false);
      // Auto complete focus session
      const newReport: FocusSessionReport = {
        id: `session-${Date.now()}`,
        durationMinutes: focusDuration,
        interruptions: interruptionCount,
        completed: true,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setSessionReports(prev => [newReport, ...prev]);
      setActiveReport(newReport);
      sound.playSuccess();
      addLog(`Focus Lock: Completed ${focusDuration}m session with ${interruptionCount} interruptions. Session report compiled.`, 'success');
      unlockBadge('flow_master');
    }
    return () => clearInterval(timerId);
  }, [isFocusRunning, focusTimeLeft]);

  const startFocusSession = (mins: number) => {
    sound.playGlass();
    setFocusDuration(mins);
    setFocusTimeLeft(mins * 60);
    setInterruptionCount(0);
    setIsFocusRunning(true);
    addLog(`Focus Lock: Locked session initiated for ${mins} minutes. Notifications restricted.`, 'neural');
  };

  const logInterruption = () => {
    sound.playWarning();
    setInterruptionCount(prev => prev + 1);
    addLog(`Focus Lock: Interruption logged. Focus cohesion index recalculated.`, 'warning');
  };

  const resetFocusSession = () => {
    sound.playAir();
    setIsFocusRunning(false);
    setFocusTimeLeft(focusDuration * 60);
    setInterruptionCount(0);
  };

  // 4. Emergency Panel State
  const [showEmergency, setShowEmergency] = useState<boolean>(false);
  const [emergencyBreathing, setEmergencyBreathing] = useState<'inhale' | 'exhale' | 'hold'>('inhale');
  const [emergencySeconds, setEmergencySeconds] = useState<number>(0);

  // Breathing simulation for emergency panel
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (showEmergency) {
      interval = setInterval(() => {
        setEmergencySeconds(prev => prev + 1);
        setEmergencyBreathing(curr => {
          if (curr === 'inhale') return 'hold';
          if (curr === 'hold') return 'exhale';
          return 'inhale';
        });
      }, 4000);
    }
    return () => clearInterval(interval);
  }, [showEmergency]);

  // 5. Quick Capture state
  const [quickCaptureText, setQuickCaptureText] = useState<string>('');
  const [quickCaptureType, setQuickCaptureType] = useState<'idea' | 'task' | 'meeting' | 'reminder' | 'deadline'>('task');

  const handleQuickCapture = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickCaptureText.trim()) return;

    sound.playSuccess();
    const cleanText = quickCaptureText.trim();
    
    // Dynamically insert into task queue
    const id = `captured-${Date.now()}`;
    const newTask = {
      id,
      category: quickCaptureType === 'deadline' ? 'regulatory' : quickCaptureType === 'meeting' ? 'calendar' : 'email',
      title: `${quickCaptureType.toUpperCase()}: ${cleanText}`,
      source: 'Quick Capture Node',
      urgency: quickCaptureType === 'deadline' ? 'critical' : 'normal',
      previewText: `Captured via fast response terminal. Categorized as ${quickCaptureType}.`,
      status: 'pending',
      cvv: '124',
      deadlineMinutes: quickCaptureType === 'deadline' ? 45 : 120,
      importance: quickCaptureType === 'deadline' ? 9 : 5,
      dependenciesCount: 0,
      durationMinutes: 30,
      riskFactor: 3,
      conflictDetected: false,
      taskContext: 'Fast Response Thread',
      why: 'Added directly via the Zero-AI Quick Capture terminal widget.',
      aiConfidence: 100
    };

    setTasks(prev => [newTask, ...prev]);
    addLog(`Quick Capture: Ingested pending ${quickCaptureType}: "${cleanText}"`, 'success');
    setQuickCaptureText('');
  };

  // 6. Dependency Tracker State
  const [dependencySteps, setDependencySteps] = useState([
    { id: '1', label: 'Brief Research', status: 'completed' },
    { id: '2', label: 'Architecture & Schema', status: 'active' },
    { id: '3', label: 'Core Implementation', status: 'locked' },
    { id: '4', label: 'Testing & Validation', status: 'locked' },
    { id: '5', label: 'Production Launch', status: 'locked' }
  ]);

  const advanceDependency = (idx: number) => {
    sound.playGlass();
    const updated = [...dependencySteps];
    if (updated[idx].status === 'active') {
      updated[idx].status = 'completed';
      if (idx + 1 < updated.length) {
        updated[idx + 1].status = 'active';
      }
      setDependencySteps(updated);
      addLog(`Dependency Flow: Completed "${updated[idx].label}". Unlocked next stage.`, 'success');
      
      // Auto-check achievement on final launch
      if (idx === updated.length - 1) {
        unlockBadge('deadline_defender');
      }
    }
  };

  // 7. Achievement Badges state
  const [badges, setBadges] = useState([
    { id: 'deadline_defender', label: 'Deadline Defender', desc: 'Secure 5 consecutive mission deadlines', unlocked: true, icon: '🛡️' },
    { id: 'flow_master', label: 'Flow Master', desc: 'Complete a full 50-minute Focus Lock session', unlocked: false, icon: '⚡' },
    { id: 'crisis_manager', label: 'Crisis Manager', desc: 'Activate and reconcile Emergency protocol', unlocked: false, icon: '🚨' }
  ]);

  const unlockBadge = (id: string) => {
    setBadges(prev => prev.map(b => {
      if (b.id === id && !b.unlocked) {
        addLog(`Achievement Unlocked: "${b.label}" unlocked!`, 'success');
        return { ...b, unlocked: true };
      }
      return b;
    }));
  };

  // 8. Rescue Calculator: Compression tool
  const applyRescueCompression = () => {
    sound.playSuccess();
    setAvailableHours(prev => prev + 2); // Extends focus capacity
    addLog('Rescue Calculator: Non-essential events deferred. +2.0 hours added to focus budget.', 'success');
    unlockBadge('crisis_manager');
  };

  // Helper formatting for Focus Lock timer
  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Live countdown for next critical task
  const nextCriticalTask = tasks.find(t => t.status === 'pending' && (t.urgency === 'critical' || t.urgency === 'high'));
  
  // Active status level for Deadline Radar
  const getRadarStatus = (task: any) => {
    const duration = task.durationMinutes || 30;
    const isCritical = task.urgency === 'critical';
    if (isCritical) return { label: 'CRITICAL', color: 'text-red-400 bg-red-500/10 border-red-500/30', indicator: '🔴' };
    if (task.urgency === 'high' || timeDeficit > 1.5) return { label: 'HIGH RISK', color: 'text-amber-500 bg-amber-500/10 border-amber-500/30', indicator: '🟠' };
    if (duration > 45) return { label: 'NEEDS ATTENTION', color: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30', indicator: '🟡' };
    return { label: 'SAFE', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30', indicator: '🟢' };
  };

  // Quick action: Complete task
  const completeTask = (id: string) => {
    sound.playSuccess();
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: 'approved' } : t));
    addLog(`Deadline Radar: Dispatched task successfully resolved.`, 'success');
  };

  // Adaptive Learning - Biorhythm auto-scheduler shifting
  const [adaptiveLearningActive, setAdaptiveLearningActive] = useState<boolean>(true);
  const [battlePlan, setBattlePlan] = useState([
    { id: 'b1', time: '09:00', originalTime: '06:00', label: 'Brief Ingest & Dynamic Scaling', done: true, shifted: true },
    { id: 'b2', time: '11:00', originalTime: '08:00', label: 'Semantic Knowledge Graph Extraction', done: true, shifted: true },
    { id: 'b3', time: '14:00', originalTime: '14:00', label: 'Deep Study recall exercises', done: false, active: true, shifted: false },
    { id: 'b4', time: '16:00', originalTime: '16:00', label: 'Workspace Google Docs Synthesis', done: false, shifted: false },
    { id: 'b5', time: '20:00', originalTime: '10:00', label: 'Final Syllabus exam simulator', done: false, shifted: true }
  ]);

  const toggleAdaptiveLearning = () => {
    sound.playGlass();
    const active = !adaptiveLearningActive;
    setAdaptiveLearningActive(active);
    if (active) {
      addLog('Adaptive Learning: Shifting deferred morning tasks to high cognitive evening peaks (+18% retention).', 'neural');
      setBattlePlan(prev => prev.map(p => {
        if (p.id === 'b1') return { ...p, time: '09:00', shifted: true };
        if (p.id === 'b2') return { ...p, time: '11:00', shifted: true };
        if (p.id === 'b5') return { ...p, time: '20:00', shifted: true };
        return p;
      }));
    } else {
      addLog('Adaptive Learning: Restoring standard calendar allocations.', 'info');
      setBattlePlan(prev => prev.map(p => {
        if (p.id === 'b1') return { ...p, time: '06:00', shifted: false };
        if (p.id === 'b2') return { ...p, time: '08:00', shifted: false };
        if (p.id === 'b5') return { ...p, time: '10:00', shifted: false };
        return p;
      }));
    }
  };

  // What-If Simulator state
  const [selectedWhatIfTask, setSelectedWhatIfTask] = useState<string>(tasks[0]?.id || 'custom-1');
  const [skipSimulated, setSkipSimulated] = useState<boolean>(false);

  // Weekly Planner - 7-Day Heatmap workload aggregations
  const [selectedDay, setSelectedDay] = useState<string>('Tue');
  const calendarDays = [
    { day: 'Mon', load: 3.5, active: false, tasksCount: 2, energyReq: 'Normal' },
    { day: 'Tue', load: 7.2, active: true, tasksCount: 5, energyReq: 'Peak' }, // Overload
    { day: 'Wed', load: 2.1, active: false, tasksCount: 1, energyReq: 'Rest' },
    { day: 'Thu', load: 8.5, active: true, tasksCount: 6, energyReq: 'Critical' }, // Overload
    { day: 'Fri', load: 4.0, active: false, tasksCount: 3, energyReq: 'Flow' },
    { day: 'Sat', load: 1.5, active: false, tasksCount: 1, energyReq: 'Rest' },
    { day: 'Sun', load: 0.5, active: false, tasksCount: 0, energyReq: 'Rest' }
  ];

  // Map day to mock aggregated tasks
  const getDayAggregatedTasks = (day: string) => {
    switch (day) {
      case 'Mon':
        return [
          { time: '10:00 AM', title: 'Calibrate Workspace Firestore Rules', duration: '60m', intensity: 'Medium' },
          { time: '02:00 PM', title: 'System Security Audit & Logging', duration: '120m', intensity: 'Low' }
        ];
      case 'Tue':
        return [
          { time: '09:00 AM', title: 'Brief Ingest & Plan Compilation', duration: '45m', intensity: 'High' },
          { time: '11:00 AM', title: 'Net-20 concession agreement draft', duration: '60m', intensity: 'High' },
          { time: '02:00 PM', title: 'Study Core Layout Spacing Specs', duration: '90m', intensity: 'High' },
          { time: '04:00 PM', title: 'Active Recall Practice Flashcards', duration: '30m', intensity: 'Medium' },
          { time: '07:00 PM', title: 'Practice Examination Sandbox Session', duration: '120m', intensity: 'High' }
        ];
      case 'Wed':
        return [
          { time: '03:00 PM', title: 'Clarification Call with Prof. Marks', duration: '45m', intensity: 'Low' }
        ];
      case 'Thu':
        return [
          { time: '08:00 AM', title: 'Verify Golden Layout aspect models', duration: '60m', intensity: 'High' },
          { time: '10:00 AM', title: 'Write Core Implementation scripts', duration: '180m', intensity: 'Critical' },
          { time: '02:00 PM', title: 'Interactive Quiz Assessment', duration: '45m', intensity: 'High' },
          { time: '04:00 PM', title: 'Run Full-Stack Compiler Tests', duration: '90m', intensity: 'High' }
        ];
      case 'Fri':
        return [
          { time: '10:00 AM', title: 'Review Feedback on Halcyon Spec', duration: '60m', intensity: 'Medium' },
          { time: '01:00 PM', title: 'Clean Sandboxed DB Seeds', duration: '45m', intensity: 'Medium' },
          { time: '04:00 PM', title: 'Launch Production Checkpoint', duration: '90m', intensity: 'High' }
        ];
      default:
        return [{ time: 'Flexible', title: 'General System Recalibration Focus Block', duration: '60m', intensity: 'Low' }];
    }
  };

  const activeWhatIfTaskObj = tasks.find(t => t.id === selectedWhatIfTask) || {
    title: 'Study Core Layout Spacing & Margin ratios',
    durationMinutes: 45,
    urgency: 'critical'
  };

  return (
    <div className="flex flex-col gap-5 w-full select-none text-white font-sans mt-2 relative">
      
      {/* 2-Tier Space SubTab Selector */}
      <div className="flex bg-white/5 p-1 rounded-2xl border border-white/5 max-w-lg relative z-20 self-start">
        <button 
          onClick={() => { sound.playGlass(); setActiveSubTab('cockpit'); }}
          className={`px-4 py-2 text-xs font-mono font-bold uppercase rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${activeSubTab === 'cockpit' ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/20' : 'text-white/40 hover:text-white/70 hover:bg-white/[0.02]'}`}
        >
          <span>Realtime Cockpit</span>
        </button>
        <button 
          onClick={() => { sound.playGlass(); setActiveSubTab('weekly'); }}
          className={`px-4 py-2 text-xs font-mono font-bold uppercase rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${activeSubTab === 'weekly' ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/20' : 'text-white/40 hover:text-white/70 hover:bg-white/[0.02]'}`}
        >
          <span>Weekly Planner Heatmap</span>
        </button>
        <button 
          onClick={() => { sound.playGlass(); setActiveSubTab('ai_hub'); }}
          className={`px-4 py-2 text-xs font-mono font-bold uppercase rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${activeSubTab === 'ai_hub' ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/20 animate-pulse' : 'text-white/40 hover:text-white/70 hover:bg-white/[0.02]'}`}
        >
          <span>Agentic Intelligence Hub</span>
        </button>
      </div>

      {/* Dynamic Emergency Panel Overlay */}
      <AnimatePresence>
        {showEmergency && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-red-950/90 backdrop-blur-xl z-50 flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="max-w-2xl w-full bg-black/80 border-2 border-red-500/40 rounded-3xl p-6 sm:p-8 relative shadow-2xl overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 via-pink-600 to-red-500 animate-pulse" />
              
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="h-7 w-7 text-red-500 animate-pulse shrink-0" />
                  <div>
                    <span className="text-[10px] font-mono tracking-[0.2em] text-red-400 uppercase font-black block">CRITICAL EMERGENCY RECONCILIATION</span>
                    <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">Active Overload Mode</h3>
                  </div>
                </div>
                <button 
                  onClick={() => { sound.playAir(); setShowEmergency(false); }}
                  className="p-1.5 rounded-full hover:bg-white/10 text-white/60 hover:text-white cursor-pointer transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="space-y-4 text-left">
                  <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20">
                    <h4 className="text-xs font-mono font-bold text-red-400 uppercase tracking-wider mb-2">1. Highest Priority Action</h4>
                    <p className="text-sm font-semibold text-white">
                      {nextCriticalTask ? nextCriticalTask.title : 'Study Core Layout Spacing & Margin ratios'}
                    </p>
                    <p className="text-xs text-white/50 mt-1">Focus exclusively on this thread. Disregard secondary operations.</p>
                  </div>

                  <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5">
                    <h4 className="text-xs font-mono font-bold text-white/50 uppercase tracking-wider mb-2">2. Ignore These Safely</h4>
                    <ul className="text-xs text-white/60 space-y-1.5 list-disc pl-4">
                      <li>Drafting secondary documentation outlines</li>
                      <li>General Gmail client-comms follow-up scripts</li>
                      <li>Minor database schema indexing audits</li>
                    </ul>
                  </div>
                </div>

                <div className="flex flex-col justify-between items-center p-6 rounded-2xl bg-black/40 border border-white/5 relative overflow-hidden">
                  <div className="absolute inset-0 bg-red-500/[0.02] pointer-events-none" />
                  
                  <div className="text-center">
                    <span className="text-[9px] font-mono tracking-widest text-red-400 block uppercase mb-1">Recovery Decompression Clock</span>
                    <div className="text-3xl font-light font-mono tracking-wider">04:52</div>
                  </div>

                  <motion.div 
                    animate={{
                      scale: emergencyBreathing === 'inhale' ? 1.3 : emergencyBreathing === 'hold' ? 1.3 : 1.0,
                      opacity: emergencyBreathing === 'hold' ? 0.9 : 0.6
                    }}
                    transition={{ duration: 3.5, ease: "easeInOut" }}
                    className="w-20 h-20 rounded-full bg-gradient-to-tr from-red-500 to-pink-600 flex items-center justify-center shadow-lg shadow-red-500/20 my-4"
                  >
                    <span className="text-[10px] font-bold font-mono tracking-widest uppercase text-white animate-pulse">
                      {emergencyBreathing}
                    </span>
                  </motion.div>

                  <p className="text-[10px] text-white/40 text-center leading-normal">
                    Inhale as circle expands, hold, and slowly exhale. Lower cognitive stress index to clear cognitive blocks.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={applyRescueCompression}
                  className="flex-1 py-3 bg-red-500 hover:bg-red-400 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-red-500/20"
                >
                  <Zap className="h-4 w-4" />
                  Apply 2h Rescue Compression
                </button>
                <button
                  onClick={() => { sound.playAir(); setShowEmergency(false); }}
                  className="flex-1 py-3 bg-white/5 hover:bg-white/10 text-white/80 border border-white/5 font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer"
                >
                  Return to Dashboard
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ======================================= */}
      {/* TAB 1: COCKPIT REALTIME DASHBOARD       */}
      {/* ======================================= */}
      {activeSubTab === 'cockpit' && (
        <div className="flex flex-col gap-5">
          {/* Top Info Banner - Quick Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4">
            {/* widget 1: Mission Health */}
            <GlassSurface intensity="dark" className="lg:col-span-4 p-5 rounded-2xl border border-white/5 flex flex-col justify-between relative overflow-hidden group min-h-[190px]">
              <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-emerald-500/[0.02] filter blur-xl pointer-events-none" />
              
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold tracking-[0.02em] text-white/90 font-display">Mission Health</span>
                <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                  ● HEALTHY
                </span>
              </div>

              <div className="my-auto flex flex-col gap-1 text-left">
                <span className="text-[11px] font-mono text-white/40">COMPLETION CHANCE</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl sm:text-5xl font-light tracking-tight text-white">{Math.round(completionProbability)}%</span>
                  <span className="text-xs text-emerald-400 font-mono flex items-center gap-0.5">
                    <TrendingUp className="h-3 w-3" />
                    +2.4%
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-3 border-t border-white/5 text-xs text-white/60">
                <div className="text-left">
                  <span className="text-[10px] font-mono text-white/30 block uppercase">Time Buffer</span>
                  <span className="text-white font-bold font-mono">{(availableHours - neededHours).toFixed(1)} hrs</span>
                </div>
                <div className="text-left">
                  <span className="text-[10px] font-mono text-white/30 block uppercase">Remaining Work</span>
                  <span className="text-white font-bold font-mono">{neededHours.toFixed(1)} hrs</span>
                </div>
              </div>
            </GlassSurface>

            {/* widget 2: Energy Profile & Workload Index */}
            <GlassSurface intensity="dark" className="lg:col-span-4 p-5 rounded-2xl border border-white/5 flex flex-col justify-between min-h-[190px]">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold tracking-[0.02em] text-white/90 font-display">Energy Profile</span>
                <span className="text-[9px] font-mono text-cyan-400 uppercase font-black tracking-wider">BIORHYTHM COMPILER</span>
              </div>

              <div className="flex flex-col gap-2 my-2 text-left">
                <span className="text-[10px] text-white/40 font-mono uppercase">Current Core Vitality State</span>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['sleep', 'normal', 'high', 'unstoppable'] as const).map(level => {
                    const isSelected = energyLevel === level;
                    const config = {
                      sleep: { icon: Coffee, label: 'Rest', color: 'border-blue-500/30 text-blue-400 bg-blue-500/5' },
                      normal: { icon: Activity, label: 'Flow', color: 'border-white/10 text-white/60 bg-white/5' },
                      high: { icon: Battery, label: 'Peak', color: 'border-cyan-500/30 text-cyan-300 bg-cyan-500/5' },
                      unstoppable: { icon: Flame, label: 'Over', color: 'border-orange-500/30 text-orange-400 bg-orange-500/5' }
                    }[level];

                    const IconComponent = config.icon;

                    return (
                      <button
                        key={level}
                        onClick={() => { sound.playGlass(); setEnergyLevel(level); }}
                        className={`p-2 rounded-xl border flex flex-col items-center justify-center cursor-pointer transition-all ${
                          isSelected 
                            ? 'bg-white text-black border-white scale-[1.04] shadow-md' 
                            : `${config.color} hover:bg-white/[0.02]`
                        }`}
                      >
                        <IconComponent className="h-5 w-5 mt-0.5" />
                        <span className="text-[8px] font-bold font-mono uppercase mt-1.5">{config.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Workload Gauge */}
              <div className="flex flex-col gap-1 text-left border-t border-white/5 pt-2">
                <div className="flex justify-between text-[10px] font-mono text-white/40">
                  <span>WORKLOAD GAUGE:</span>
                  <span className={energyLevel === 'unstoppable' ? 'text-orange-400 font-bold' : energyLevel === 'sleep' ? 'text-blue-400' : 'text-cyan-400'}>
                    {energyLevel === 'sleep' ? 'LIGHT' : energyLevel === 'normal' ? 'BALANCED' : 'HEAVY'}
                  </span>
                </div>
                <div className="flex gap-1.5 mt-1.5">
                  {[1, 2, 3, 4, 5, 6].map((bar) => {
                    const isLit = energyLevel === 'sleep' ? bar <= 2 : energyLevel === 'normal' ? bar <= 4 : bar <= 5;
                    return (
                      <div 
                        key={bar} 
                        className={`flex-1 h-2.5 rounded-sm transition-all duration-300 ${
                          isLit 
                            ? energyLevel === 'unstoppable' 
                              ? 'bg-orange-500 shadow-sm shadow-orange-500/10' 
                              : 'bg-cyan-400' 
                            : 'bg-white/10'
                        }`} 
                      />
                    );
                  })}
                </div>
              </div>
            </GlassSurface>

            {/* widget 3: Time Budget & Deficit */}
            <GlassSurface intensity="dark" className="lg:col-span-4 p-5 rounded-2xl border border-white/5 flex flex-col justify-between min-h-[190px]">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold tracking-[0.02em] text-white/90 font-display">Time Budget</span>
                <button 
                  onClick={applyRescueCompression}
                  className="text-[9px] font-mono bg-amber-400 hover:bg-amber-300 text-black px-2 py-0.5 rounded-full font-bold transition-colors cursor-pointer"
                >
                  COMPRESS ROADMAP
                </button>
              </div>

              <div className="flex flex-col gap-1 my-2 text-left">
                <div className="flex justify-between text-xs font-mono text-white/80">
                  <span>Available Focus</span>
                  <span className="text-white font-bold">{availableHours.toFixed(1)} hrs</span>
                </div>
                <input 
                  type="range" 
                  min="2" 
                  max="16" 
                  step="0.5"
                  value={availableHours} 
                  onChange={(e) => setAvailableHours(parseFloat(e.target.value))}
                  className="w-full bg-white/10 accent-cyan-400 h-1.5 rounded-lg cursor-pointer my-2"
                />
                <div className="flex justify-between text-[10px] font-mono text-white/40">
                  <span>Needed Focus: {neededHours.toFixed(1)}h</span>
                  <span className={`font-bold ${timeDeficit > 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                    {timeDeficit > 0 ? `Deficit: -${timeDeficit.toFixed(1)}h` : 'Balanced'}
                  </span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-amber-500/5 border border-amber-500/20 text-left">
                <div className="flex gap-1.5 items-start">
                  <span className="text-xs">🩹</span>
                  <div>
                    <span className="text-[9px] font-bold font-mono text-amber-400 uppercase tracking-wider block">RESCUE FORMULA STATUS</span>
                    <p className="text-[9.5px] text-white/70 leading-normal mt-0.5">
                      {timeDeficit > 0 
                        ? `Deficit detected. Click compress to defer minor slots, reclaiming up to 2.0 hrs.` 
                        : `Optimal buffer allocated. Focus capacity matches remaining commitments perfectly.`
                      }
                    </p>
                  </div>
                </div>
              </div>
            </GlassSurface>
          </div>

          {/* Grid Row 2: Focus lock and Deadline threat Radar */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            
            {/* widget 4: Focus Lock Timer */}
            <GlassSurface intensity="dark" className="lg:col-span-5 p-5 rounded-2xl border border-white/5 flex flex-col justify-between min-h-[350px]">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-cyan-400 animate-pulse" />
                  <span className="text-xs font-semibold tracking-[0.02em] text-white/90 font-display">Focus Lock Timer</span>
                </div>
                {isFocusRunning && (
                  <span className="text-[8px] font-mono font-bold bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded-full border border-cyan-500/30 animate-pulse">
                    DO NOT DISTURB ACTIVE
                  </span>
                )}
              </div>

              <div className="flex flex-col items-center justify-center my-auto py-4">
                <div className="text-6xl sm:text-7xl font-mono tracking-widest text-white/95 drop-shadow-md select-none font-bold">
                  {formatTimer(focusTimeLeft)}
                </div>

                <div className="flex gap-2.5 mt-5">
                  {(isFocusRunning ? [25, 50, 90] : [25, 50, 90]).map((mins) => {
                    const isActive = focusDuration === mins;
                    return (
                      <button
                        key={mins}
                        disabled={isFocusRunning}
                        onClick={() => { sound.playGlass(); setFocusDuration(mins); setFocusTimeLeft(mins * 60); }}
                        className={`px-4 py-1.5 rounded-xl border font-mono text-xs font-bold transition-all ${
                          isFocusRunning && isActive
                            ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30'
                            : isFocusRunning
                            ? 'opacity-30 border-white/5 text-white/20'
                            : isActive
                            ? 'bg-white text-black border-white'
                            : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10 cursor-pointer'
                        }`}
                      >
                        {mins}M
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex gap-2 w-full">
                  {isFocusRunning ? (
                    <>
                      <button
                        onClick={() => { sound.playAir(); setIsFocusRunning(false); }}
                        className="flex-1 py-3 bg-white/10 hover:bg-white/15 text-white border border-white/5 font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Pause className="h-4 w-4" /> Pause
                      </button>
                      <button
                        onClick={logInterruption}
                        className="py-3 px-4 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-300 font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        ⚠️ Interruption
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => startFocusSession(focusDuration)}
                      className="flex-1 py-3.5 bg-cyan-400 hover:bg-cyan-300 text-black font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-cyan-500/10"
                    >
                      <Play className="h-4 w-4 stroke-[2.5]" /> Lock Screen Focus
                    </button>
                  )}
                  <button
                    onClick={resetFocusSession}
                    className="p-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-white/60 hover:text-white transition-all cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex justify-between items-center text-[10px] font-mono text-white/40 pt-2 border-t border-white/5">
                  <span>Session Interruption Index:</span>
                  <span className={interruptionCount > 2 ? 'text-amber-400 font-bold' : 'text-white/60'}>
                    {interruptionCount} logged
                  </span>
                </div>
              </div>
            </GlassSurface>

            {/* widget 5: Deadline Radar with AI Confidence and Explanations */}
            <GlassSurface intensity="dark" className="lg:col-span-7 p-5 rounded-2xl border border-white/5 flex flex-col justify-between min-h-[350px]">
              <div>
                <div className="flex justify-between items-center border-b border-white/5 pb-2.5 mb-3">
                  <div className="flex items-center gap-1.5">
                    <AlertTriangle className="h-4.5 w-4.5 text-orange-400 animate-pulse" />
                    <span className="text-xs font-semibold tracking-[0.02em] text-white/90 font-display">Deadline Radar</span>
                  </div>
                  <span className="text-[9px] font-mono text-cyan-400 font-bold">PREDICTIVE THREAT SCAN</span>
                </div>

                {/* Threat list showing AI confidence and reasoning directly on the cards! */}
                <div className="space-y-2 max-h-[225px] overflow-y-auto pr-1">
                  {tasks.filter(t => t.status === 'pending').slice(0, 3).map((task) => {
                    const radarConfig = getRadarStatus(task);
                    const taskConfidence = task.aiConfidence || 94;
                    const reasoning = task.why || "Calibrated dynamically based on active timeline constraints.";
                    
                    return (
                      <div 
                        key={task.id} 
                        className="p-3 rounded-xl bg-white/[0.01] hover:bg-white/[0.03] border border-white/5 hover:border-white/10 flex flex-col gap-2 transition-all text-left"
                      >
                        <div className="flex justify-between items-center gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm">{radarConfig.indicator}</span>
                              <span className="text-xs font-semibold text-white/95 truncate block">{task.title}</span>
                            </div>
                            <div className="flex gap-2.5 mt-1 font-mono text-[9px] text-white/40">
                              <span>⌛ {task.durationMinutes || 30}m needed</span>
                              <span className="text-cyan-400">Due in 22h 17m</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className={`text-[8px] font-mono font-bold uppercase px-2 py-0.5 rounded ${radarConfig.color}`}>
                              {radarConfig.label}
                            </span>
                            <button
                              onClick={() => completeTask(task.id)}
                              className="w-7 h-7 rounded-lg bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-black flex items-center justify-center border border-emerald-500/20 cursor-pointer transition-all"
                            >
                              <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                            </button>
                          </div>
                        </div>

                        {/* Interactive Reasoning & Confidence */}
                        <div className="p-2 rounded bg-black/30 border border-white/5 text-[9.5px] leading-normal text-white/60 flex flex-col gap-1">
                          <div className="flex justify-between font-mono text-[8.5px] text-cyan-400 font-bold border-b border-white/5 pb-0.5">
                            <span>AI DECISION EXPLAINER</span>
                            <span>Confidence: {taskConfidence}%</span>
                          </div>
                          <p>{reasoning}</p>
                        </div>
                      </div>
                    );
                  })}
                  {tasks.filter(t => t.status === 'pending').length === 0 && (
                    <div className="p-8 text-center text-white/40 font-mono text-xs border border-dashed border-white/5 rounded-2xl">
                      No dangerous deadlines detected. Command core satisfied.
                    </div>
                  )}
                </div>
              </div>

              <div className="text-[10px] text-white/40 font-mono flex items-center justify-between border-t border-white/5 pt-2 mt-2">
                <span>Threat status compiled at: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                <span className="text-cyan-300">Predictive Buffer Active</span>
              </div>
            </GlassSurface>

          </div>

          {/* Grid Row 3: Daily battle plan, dependency graph and quick capture */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            
            {/* widget 6: Daily Battle Plan with Adaptive learning shifts */}
            <GlassSurface intensity="dark" className="lg:col-span-4 p-5 rounded-2xl border border-white/5 flex flex-col justify-between min-h-[350px]">
              <div>
                <div className="flex justify-between items-center border-b border-white/5 pb-2.5 mb-3">
                  <span className="text-xs font-semibold tracking-[0.02em] text-white/90 font-display">Daily Battle Plan</span>
                  <span className="text-[9px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">TODAY</span>
                </div>

                {/* Adaptive toggle banner */}
                <div className="mb-3 p-2 rounded-xl bg-cyan-500/5 border border-cyan-500/10 flex justify-between items-center text-left">
                  <div>
                    <span className="text-[8.5px] font-mono font-bold text-cyan-300 uppercase block">Adaptive Biorhythm Mode</span>
                    <span className="text-[9px] text-white/50">Auto-shift deferred tasks</span>
                  </div>
                  <button
                    onClick={toggleAdaptiveLearning}
                    className={`px-2.5 py-1 rounded-lg text-[9px] font-mono font-bold uppercase transition-all cursor-pointer ${adaptiveLearningActive ? 'bg-cyan-400 text-black shadow-sm' : 'bg-white/5 text-white/50 border border-white/10'}`}
                  >
                    {adaptiveLearningActive ? 'ON' : 'OFF'}
                  </button>
                </div>

                {/* Battle Plan slots */}
                <div className="space-y-3 font-mono text-[10px] text-left">
                  {battlePlan.map((slot, idx) => (
                    <div key={slot.id} className="flex gap-3 items-start relative pl-1.5">
                      {idx < battlePlan.length - 1 && (
                        <div className="absolute left-[33px] top-4 bottom-[-16px] w-[1px] bg-white/10" />
                      )}
                      
                      <span className="text-[9px] text-cyan-400 font-bold w-9 shrink-0 pt-0.5">
                        {slot.time}
                      </span>
                      
                      <div className="flex items-center justify-center mt-1 shrink-0 z-10">
                        {slot.done ? (
                          <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
                        ) : slot.active ? (
                          <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
                        ) : (
                          <div className="w-2 h-2 rounded-full bg-white/20" />
                        )}
                      </div>

                      <div className={`flex-1 p-2 rounded-xl border flex flex-col gap-0.5 ${
                        slot.active 
                          ? 'bg-cyan-500/10 border-cyan-500/30 font-bold text-white' 
                          : slot.done 
                          ? 'bg-emerald-500/5 border-emerald-500/10 opacity-50 line-through text-white/60'
                          : 'bg-white/[0.01] border-white/5 text-white/70'
                      }`}>
                        <span>{slot.label}</span>
                        {slot.shifted && adaptiveLearningActive && (
                          <span className="text-[7.5px] font-bold text-amber-400 uppercase tracking-widest leading-none">
                            🔄 Shifted (was {slot.originalTime})
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-[9px] text-white/40 font-mono text-center pt-2 border-t border-white/5">
                Recalibrates study blocks based on physiological productivity records.
              </div>
            </GlassSurface>

            {/* widget 7: Dependency Graph Flow */}
            <GlassSurface intensity="dark" className="lg:col-span-4 p-5 rounded-2xl border border-white/5 flex flex-col justify-between min-h-[350px]">
              <div>
                <div className="flex justify-between items-center border-b border-white/5 pb-2.5 mb-3">
                  <span className="text-xs font-semibold tracking-[0.02em] text-white/90 font-display">Dependency Graph Flow</span>
                  <span className="text-[8px] font-mono text-purple-300 font-bold">100% EXCLUSIVE</span>
                </div>

                <div className="space-y-3 font-sans text-xs text-left">
                  {dependencySteps.map((step, idx) => (
                    <div 
                      key={step.id} 
                      className={`p-3 rounded-xl border flex justify-between items-center transition-all ${
                        step.status === 'completed'
                          ? 'bg-emerald-500/5 border-emerald-500/20 opacity-60'
                          : step.status === 'active'
                          ? 'bg-purple-500/10 border-purple-500/40 shadow-md shadow-purple-500/5'
                          : 'bg-white/[0.01] border-white/5 opacity-30'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-mono text-white/30">0{idx+1}</span>
                        <span className="font-semibold text-white">{step.label}</span>
                      </div>

                      {step.status === 'completed' ? (
                        <span className="text-[8px] font-mono bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded font-bold">DONE</span>
                      ) : step.status === 'active' ? (
                        <button 
                          onClick={() => advanceDependency(idx)}
                          className="px-2.5 py-1 bg-purple-500 hover:bg-purple-400 text-white rounded font-mono text-[9px] font-bold cursor-pointer transition-all flex items-center gap-1"
                        >
                          <span>RESOLVE</span>
                          <ArrowRight className="w-2.5 h-2.5" />
                        </button>
                      ) : (
                        <span className="text-[8px] font-mono bg-white/5 text-white/40 px-1.5 py-0.5 rounded font-bold">LOCKED</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between items-center text-[10px] font-mono text-white/40 border-t border-white/5 pt-2.5">
                <span>Progress Phase:</span>
                <span className="text-purple-300">Started ➡️ Draft ➡️ Ingress</span>
              </div>
            </GlassSurface>

            {/* widget 8: Quick Capture terminal & achievements */}
            <GlassSurface intensity="dark" className="lg:col-span-4 p-5 rounded-2xl border border-white/5 flex flex-col justify-between min-h-[350px]">
              <div>
                <div className="flex justify-between items-center border-b border-white/5 pb-2.5 mb-3">
                  <span className="text-xs font-semibold tracking-[0.02em] text-white/90 font-display">Quick Capture Terminal</span>
                  <span className="text-[9px] font-mono text-emerald-400 font-bold">AI TIME SAVED: 5h 42m</span>
                </div>

                <form onSubmit={handleQuickCapture} className="flex flex-col gap-2.5 text-left">
                  <div className="flex bg-white/5 p-1 rounded-lg border border-white/5">
                    {(['task', 'idea', 'meeting', 'deadline'] as const).map(type => (
                      <button
                        type="button"
                        key={type}
                        onClick={() => { sound.playGlass(); setQuickCaptureType(type); }}
                        className={`flex-1 py-1 text-[9px] font-mono font-bold uppercase rounded-md transition-all cursor-pointer ${
                          quickCaptureType === type 
                            ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/20' 
                            : 'text-white/40 hover:text-white/70'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={quickCaptureText}
                      onChange={(e) => setQuickCaptureText(e.target.value)}
                      placeholder={`Capture new ${quickCaptureType} instantly...`}
                      className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder:text-white/20 focus:outline-none focus:border-cyan-500/40"
                    />
                    <button
                      type="submit"
                      className="px-3 bg-cyan-400 hover:bg-cyan-300 text-black font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center justify-center shadow-lg shadow-cyan-500/10"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                    </button>
                  </div>
                </form>

                {/* Achievement system */}
                <div className="mt-4 pt-3 border-t border-white/5 text-left">
                  <span className="text-[9px] font-mono tracking-[0.15em] text-white/40 uppercase block mb-2">ACHIEVEMENT BADGES</span>
                  <div className="space-y-2">
                    {badges.map(b => (
                      <div 
                        key={b.id} 
                        className={`p-2 rounded-xl border flex items-center gap-2.5 transition-all ${
                          b.unlocked 
                            ? 'bg-emerald-500/5 border-emerald-500/20 text-white' 
                            : 'bg-white/[0.01] border-white/5 text-white/35'
                        }`}
                      >
                        <span className="text-zinc-400">
                          {b.unlocked ? (
                            b.id === 'deadline_defender' ? <ShieldAlert className="h-4 w-4 text-emerald-400" /> :
                            b.id === 'flow_master' ? <Zap className="h-4 w-4 text-emerald-400 animate-pulse" /> :
                            <AlertTriangle className="h-4 w-4 text-emerald-400" />
                          ) : (
                            <Lock className="h-4 w-4 text-white/20" />
                          )}
                        </span>
                        <div className="flex-1 min-w-0">
                          <span className="text-[10px] font-bold block leading-tight">{b.label}</span>
                          <span className="text-[8.5px] block leading-tight text-white/50">{b.desc}</span>
                        </div>
                        {b.unlocked && (
                          <span className="text-[8px] font-mono bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded uppercase font-bold leading-none">UNLOCKED</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <button
                onClick={() => { sound.playWarning(); setShowEmergency(true); }}
                className="py-2.5 mt-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 font-bold font-mono text-[10px] uppercase tracking-wider cursor-pointer transition-all flex items-center justify-center gap-1.5"
              >
                🚨 I'm Overwhelmed
              </button>
            </GlassSurface>

          </div>
        </div>
      )}

      {/* ======================================= */}
      {/* TAB 2: WEEKLY PLANNER & HEATMAP         */}
      {/* ======================================= */}
      {activeSubTab === 'weekly' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          
          {/* Left: 7-Day Calendar Heatmap Grid (8 cols on lg) */}
          <GlassSurface intensity="dark" className="lg:col-span-8 p-5 rounded-2xl border border-white/5 flex flex-col gap-4 text-left min-h-[450px]">
            <div>
              <div className="flex justify-between items-center border-b border-white/5 pb-2.5 mb-3">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-cyan-400" />
                  <span className="text-xs font-semibold tracking-[0.02em] text-white/90 font-display">7-Day Workload Heatmap</span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-cyan-300">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                  <span>AGGREGATED FROM LOCAL CALENDARS</span>
                </div>
              </div>
              <p className="text-xs text-white/60 leading-relaxed mb-4">
                This heatmap maps your daily hour obligations, scheduled review sessions, and task milestones to compute workload stress indices. Click on any day block to inspect and optimize hourly plans.
              </p>
            </div>

            {/* Heatmap Layout with Detailed metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-7 gap-2.5">
              {calendarDays.map((d) => {
                const isSelected = selectedDay === d.day;
                const isHeavy = d.load >= 6.0;
                const isModerate = d.load > 3.0 && d.load < 6.0;
                
                // Stress Colors
                let blockColor = 'bg-white/5 border-white/5 text-white/50';
                if (isHeavy) blockColor = 'bg-red-500/10 border-red-500/30 text-red-300 shadow-sm shadow-red-500/5';
                else if (isModerate) blockColor = 'bg-cyan-500/10 border-cyan-500/20 text-cyan-300';

                return (
                  <button
                    key={d.day}
                    onClick={() => { sound.playGlass(); setSelectedDay(d.day); }}
                    className={`p-3.5 rounded-2xl border flex flex-col items-center justify-between min-h-[140px] transition-all cursor-pointer ${
                      isSelected 
                        ? 'bg-white text-black border-white scale-[1.03] shadow-lg' 
                        : `${blockColor} hover:bg-white/[0.02] hover:scale-[1.01]`
                    }`}
                  >
                    <span className="text-xs font-mono font-bold uppercase">{d.day}</span>
                    
                    {/* Visual Stress bar inside the block */}
                    <div className="w-full flex flex-col items-center gap-1.5 my-2">
                      <span className="text-lg font-mono font-bold tracking-tight">
                        {d.load.toFixed(1)}h
                      </span>
                      <div className="w-full h-1 bg-black/10 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${isSelected ? 'bg-black' : isHeavy ? 'bg-red-500' : 'bg-cyan-400'}`} 
                          style={{ width: `${Math.min(100, (d.load / 10) * 100)}%` }} 
                        />
                      </div>
                    </div>

                    <div className="text-center font-mono text-[8px] leading-tight">
                      <span className="block uppercase font-bold">{d.energyReq}</span>
                      <span className={`block opacity-60 ${isSelected ? 'text-black/60' : ''}`}>{d.tasksCount} slots</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 1-Tap Roadmap Optimizer */}
            <div className="p-4 rounded-2xl bg-cyan-500/5 border border-cyan-500/15 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mt-3">
              <div>
                <span className="text-[9.5px] font-mono font-bold text-cyan-300 uppercase tracking-widest block mb-0.5">DYNAMIC COGNITIVE HEURISTICS CALIBRATOR</span>
                <p className="text-[11px] text-white/70 leading-normal">
                  KROSS automatically identified Tuesday (7.2h) and Thursday (8.5h) as overload thresholds. Click to spread these blocks evenly.
                </p>
              </div>
              <button
                onClick={() => {
                  sound.playSuccess();
                  addLog('Workload Optimizer: Redistributed 3 overload hours to Wednesday and Friday rest windows.', 'success');
                }}
                className="px-4 py-2 bg-cyan-400 hover:bg-cyan-300 text-black font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer shrink-0 shadow-lg shadow-cyan-500/10"
              >
                Rebalance Workload
              </button>
            </div>
          </GlassSurface>

          {/* Right: Selected Day Inspection (4 cols on lg) */}
          <GlassSurface intensity="dark" className="lg:col-span-4 p-5 rounded-2xl border border-white/5 flex flex-col justify-between text-left min-h-[450px]">
            <div>
              <div className="flex justify-between items-center border-b border-white/5 pb-2.5 mb-3">
                <span className="text-xs font-semibold tracking-[0.02em] text-white/90 font-display">
                  {selectedDay}'s Hourly Allocations
                </span>
                <span className="text-[9px] font-mono text-cyan-300 bg-cyan-500/10 px-1.5 py-0.5 rounded border border-cyan-500/20">
                  INSPECT MODE
                </span>
              </div>

              {/* Day's tasks stack */}
              <div className="space-y-2.5">
                {getDayAggregatedTasks(selectedDay).map((item, idx) => (
                  <div 
                    key={idx} 
                    className="p-3 rounded-xl bg-white/[0.01] border border-white/5 hover:border-white/10 transition-all flex gap-3 relative"
                  >
                    <div className="text-[9px] font-mono text-cyan-400 font-bold shrink-0 pt-0.5 w-14">
                      {item.time}
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-semibold block text-white/90 leading-snug">{item.title}</span>
                      <div className="flex gap-2 items-center mt-1 text-[8px] font-mono uppercase tracking-wider">
                        <span className="text-white/40">⏳ {item.duration}</span>
                        <span className={item.intensity === 'Critical' ? 'text-red-400 font-bold' : item.intensity === 'High' ? 'text-amber-400' : 'text-emerald-400'}>
                          ● {item.intensity} Load
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 text-xs text-white/50 flex items-center gap-2 mt-4 font-mono">
              <Info className="h-4.5 w-4.5 text-cyan-300 shrink-0" />
              <span>Double-click a slot block in visual desktop calendar views to re-schedule.</span>
            </div>
          </GlassSurface>

        </div>
      )}

      {/* ======================================= */}
      {/* TAB 3: AGENTIC INTELLIGENCE HUB         */}
      {/* ======================================= */}
      {activeSubTab === 'ai_hub' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-left">
          
          {/* Top Panel: Agentic Decision Comparison (7 cols) */}
          <GlassSurface intensity="dark" className="lg:col-span-7 p-5 rounded-2xl border border-white/5 flex flex-col justify-between min-h-[380px]">
            <div>
              <div className="flex justify-between items-center border-b border-white/5 pb-2.5 mb-3.5">
                <div className="flex items-center gap-1.5">
                  <BrainCircuit className="h-4.5 w-4.5 text-cyan-400" />
                  <span className="text-xs font-semibold tracking-[0.02em] text-white/90 font-display">Agentic Decision Comparison</span>
                </div>
                <span className="text-[8px] font-mono text-purple-300 font-bold bg-purple-500/10 px-2 py-0.5 rounded-full border border-purple-500/20">PRE-COMPUTED</span>
              </div>
              <p className="text-xs text-white/60 leading-relaxed mb-4">
                Instead of proposing a rigid schedule, KROSS drafts three distinct temporal trajectories. Click to inspect their corresponding risk reductions and expected time saves, and apply them.
              </p>

              {/* Three Plan Selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                {[
                  {
                    id: 'balanced',
                    title: 'Balanced Plan',
                    desc: 'Default optimized trajectory with standard work buffer slots.',
                    accent: 'border-cyan-500/30 text-cyan-300 bg-cyan-500/5'
                  },
                  {
                    id: 'fast',
                    title: 'Fast Finish',
                    desc: 'Max focus locks, compressed timeline, high intensity retention.',
                    accent: 'border-purple-500/30 text-purple-300 bg-purple-500/5'
                  },
                  {
                    id: 'low_stress',
                    title: 'Low Stress',
                    desc: 'Spread milestones, frequent rest windows, gentle intervals.',
                    accent: 'border-emerald-500/30 text-emerald-300 bg-emerald-500/5'
                  }
                ].map((plan) => {
                  const isSelected = activePlan === plan.id;
                  return (
                    <button
                      key={plan.id}
                      onClick={() => { sound.playGlass(); setActivePlan(plan.id as any); }}
                      className={`p-3 rounded-xl border flex flex-col justify-between text-left transition-all cursor-pointer h-[130px] ${
                        isSelected 
                          ? 'bg-white text-black border-white scale-[1.02] shadow-md' 
                          : `${plan.accent} hover:bg-white/[0.02]`
                      }`}
                    >
                      <span className="text-xs font-bold font-mono tracking-tight">{plan.title}</span>
                      <p className={`text-[10px] mt-1.5 leading-normal ${isSelected ? 'text-black/70' : 'text-white/50'}`}>
                        {plan.desc}
                      </p>
                      <span className={`text-[8.5px] font-mono font-bold mt-2 uppercase ${isSelected ? 'text-black/60' : 'text-white/40'}`}>
                        TRAJECTORY CHANCE: {plan.id === 'fast' ? '91%' : plan.id === 'balanced' ? '84%' : '79%'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* AI IMPACT STATS - expected saved hours, risk reduction */}
            <div className="grid grid-cols-3 gap-3 border-t border-white/5 pt-3.5 mt-2 bg-black/20 p-3 rounded-2xl">
              <div className="text-left font-sans">
                <span className="text-[8.5px] font-mono text-white/30 block uppercase leading-none mb-1">Expected Saved Hours</span>
                <span className="text-lg font-bold text-cyan-400 font-mono">+{planModifiers.timeSaved}h saved</span>
              </div>
              <div className="text-left font-sans">
                <span className="text-[8.5px] font-mono text-white/30 block uppercase leading-none mb-1">Risk Reduction Ratio</span>
                <span className="text-lg font-bold text-purple-400 font-mono">-{planModifiers.riskReduction}% risk</span>
              </div>
              <div className="text-left font-sans">
                <span className="text-[8.5px] font-mono text-white/30 block uppercase leading-none mb-1">Completion Increase</span>
                <span className="text-lg font-bold text-emerald-400 font-mono">+{planModifiers.completionInc}%</span>
              </div>
            </div>
          </GlassSurface>

          {/* Right Panel: Interactive What-If Simulator (5 cols) */}
          <GlassSurface intensity="dark" className="lg:col-span-5 p-5 rounded-2xl border border-white/5 flex flex-col justify-between min-h-[380px]">
            <div>
              <div className="flex justify-between items-center border-b border-white/5 pb-2.5 mb-3.5">
                <div className="flex items-center gap-1.5">
                  <Sliders className="h-4 w-4 text-purple-400" />
                  <span className="text-xs font-semibold tracking-[0.02em] text-white/90 font-display">Interactive What-If Simulator</span>
                </div>
                <span className="text-[8.5px] font-mono text-amber-400 font-bold">REALTIME MODEL</span>
              </div>
              <p className="text-xs text-white/60 leading-relaxed mb-4">
                Curious what happens if you skip a milestone? Select a pending task below to preview the downstream impact before committing to an alternate plan.
              </p>

              {/* Task select dropdown */}
              <div className="flex flex-col gap-1.5 mb-4 text-left">
                <span className="text-[9px] font-mono text-white/40 uppercase">SELECT COMMITMENT SLOT:</span>
                <div className="relative">
                  <select
                    value={selectedWhatIfTask}
                    onChange={(e) => { sound.playGlass(); setSelectedWhatIfTask(e.target.value); setSkipSimulated(false); }}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-cyan-500/40 cursor-pointer appearance-none"
                  >
                    {tasks.filter(t => t.status === 'pending').map(t => (
                      <option key={t.id} value={t.id}>{t.title}</option>
                    ))}
                    {tasks.filter(t => t.status === 'pending').length === 0 && (
                      <option value="custom-1">Study Core Layout Spacing & Margin ratios</option>
                    )}
                  </select>
                </div>
              </div>

              {/* Simulation triggers */}
              <div className="flex gap-2">
                <button
                  onClick={() => { sound.playWarning(); setSkipSimulated(true); }}
                  className={`flex-1 py-2.5 rounded-xl font-mono text-xs font-bold uppercase transition-all cursor-pointer ${skipSimulated ? 'bg-red-500 text-white shadow-lg' : 'bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-300'}`}
                >
                  ⚠️ Simulate Skip
                </button>
                <button
                  onClick={() => { sound.playSuccess(); setSkipSimulated(false); }}
                  className="px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl font-mono text-xs font-bold uppercase transition-all cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Simulated Outcomes display */}
            <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5 text-xs text-left">
              <span className="text-[8.5px] font-mono text-white/30 block uppercase tracking-widest mb-2">SIMULATED CONSEQUENCES REPORT</span>
              {skipSimulated ? (
                <div className="space-y-2">
                  <div className="flex justify-between font-mono text-[11px] text-red-400 font-bold">
                    <span>Timeline Risk Increase:</span>
                    <span>+18%</span>
                  </div>
                  <div className="flex justify-between font-mono text-[11px] text-red-400 font-bold">
                    <span>Extra Effort Tomorrow:</span>
                    <span>+{Math.round((activeWhatIfTaskObj.durationMinutes || 45) / 10) / 6}h needed</span>
                  </div>
                  <div className="flex justify-between font-mono text-[11px] text-red-400 font-bold">
                    <span>Syllabus Comprehension Index:</span>
                    <span>-12% reduced</span>
                  </div>
                  <p className="text-[9.5px] text-white/40 italic mt-2.5 leading-normal border-t border-white/5 pt-2">
                    "AI warns skipping this item increases cascade failure probability on downstream layout constraints."
                  </p>
                </div>
              ) : (
                <p className="text-white/40 italic text-center py-4">
                  Select a task above and tap "Simulate Skip" to compile risk forecasts.
                </p>
              )}
            </div>
          </GlassSurface>

          {/* Bottom Panel: Weekly Learning Report Card (12 cols) */}
          <GlassSurface intensity="dark" className="lg:col-span-12 p-5 rounded-2xl border border-white/5 text-left flex flex-col gap-4">
            <div className="flex justify-between items-center border-b border-white/5 pb-2.5">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-4.5 w-4.5 text-amber-400 animate-pulse" />
                <span className="text-xs font-semibold tracking-[0.02em] text-white/90 font-display">Weekly Learning Report & Biorhythm Logs</span>
              </div>
              <span className="text-[9px] font-mono text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">WEEKLY INSIGHT</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Stat block 1 */}
              <div className="p-3 rounded-xl bg-white/[0.01] border border-white/5">
                <span className="text-[9px] font-mono text-white/40 block uppercase">COMMITTED VS LATE</span>
                <span className="text-2xl font-light font-mono block mt-1">17 Completed</span>
                <span className="text-[10px] text-red-400 font-mono">2 late submissions detected</span>
              </div>
              {/* Stat block 2 */}
              <div className="p-3 rounded-xl bg-white/[0.01] border border-white/5">
                <span className="text-[9px] font-mono text-white/40 block uppercase">FOCUS DEEP WORK</span>
                <span className="text-2xl font-light font-mono block mt-1">18 Hours</span>
                <span className="text-[10px] text-emerald-400 font-mono">94% average on-time rate</span>
              </div>
              {/* Stat block 3 */}
              <div className="p-3 rounded-xl bg-white/[0.01] border border-white/5">
                <span className="text-[9px] font-mono text-white/40 block uppercase">PEAK FOCUS HOUR</span>
                <span className="text-2xl font-light font-mono block mt-1">07:00 PM</span>
                <span className="text-[10px] text-cyan-400 font-mono">Evening peak retention matched</span>
              </div>
              {/* Stat block 4 */}
              <div className="p-3 rounded-xl bg-white/[0.01] border border-white/5">
                <span className="text-[9px] font-mono text-white/40 block uppercase">HIGHEST STRESS TOPIC</span>
                <span className="text-2xl font-light font-mono block mt-1">Layout Spacings</span>
                <span className="text-[10px] text-amber-400 font-mono">Focus weight calibrated (+30%)</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 text-left">
              <span className="text-[9px] font-mono font-bold text-amber-400 uppercase tracking-wider block mb-1">COGNITIVE SCIENTIST RECOMMENDATIONS:</span>
              <p className="text-xs text-white/70 leading-relaxed">
                Analysis of week 1 reveals an 80% failure rate for scheduled study sessions before 10 AM, due to low physiological energy reserves. Conversely, evening slots (between 6 PM and 9 PM) demonstrate a 97% success score. The AI has restructured future study allocations to dinner peak slots to sustain maximum flow.
              </p>
            </div>
          </GlassSurface>

        </div>
      )}

    </div>
  );
};
