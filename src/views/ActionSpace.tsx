import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Terminal, 
  Check, 
  X, 
  Sparkle, 
  ShieldAlert, 
  Mail, 
  Calendar, 
  CheckCircle2, 
  Lock,
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Clock,
  Play,
  Pause,
  Plus,
  Activity,
  Workflow,
  History,
  Cpu,
  Gauge,
  HelpCircle,
  TrendingUp,
  Sliders,
  Sparkles
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  CartesianGrid 
} from 'recharts';
import { GlassSurface } from '../components/ZERO/GlassSurface';
import { sound } from '../components/ZERO/SoundEngine';

const HISTORICAL_30D_DATA = [
  { day: 'Day 1', completionRate: 64, energyEfficiency: 52, activeTaskTime: 3.5 },
  { day: 'Day 3', completionRate: 68, energyEfficiency: 55, activeTaskTime: 3.8 },
  { day: 'Day 5', completionRate: 72, energyEfficiency: 61, activeTaskTime: 4.1 },
  { day: 'Day 7', completionRate: 75, energyEfficiency: 64, activeTaskTime: 4.5 },
  { day: 'Day 9', completionRate: 71, energyEfficiency: 63, activeTaskTime: 4.0 },
  { day: 'Day 11', completionRate: 77, energyEfficiency: 68, activeTaskTime: 4.8 },
  { day: 'Day 13', completionRate: 82, energyEfficiency: 74, activeTaskTime: 5.2 },
  { day: 'Day 15', completionRate: 85, energyEfficiency: 77, activeTaskTime: 5.6 },
  { day: 'Day 17', completionRate: 81, energyEfficiency: 75, activeTaskTime: 5.1 },
  { day: 'Day 19', completionRate: 86, energyEfficiency: 79, activeTaskTime: 5.9 },
  { day: 'Day 21', completionRate: 89, energyEfficiency: 83, activeTaskTime: 6.4 },
  { day: 'Day 23', completionRate: 87, energyEfficiency: 82, activeTaskTime: 6.1 },
  { day: 'Day 25', completionRate: 91, energyEfficiency: 86, activeTaskTime: 6.8 },
  { day: 'Day 27', completionRate: 93, energyEfficiency: 89, activeTaskTime: 7.2 },
  { day: 'Day 29', completionRate: 95, energyEfficiency: 92, activeTaskTime: 7.8 },
];

interface ActionSpaceProps {
  isRescueMode: boolean;
  onStateChange: (state: 'white' | 'cyan' | 'blue' | 'violet' | 'emerald' | 'red') => void;
  addLog: (text: string, type: 'info' | 'success' | 'warning' | 'neural') => void;
  tasks: any[];
  setTasks: React.Dispatch<React.SetStateAction<any[]>>;
  onDecision: (id: string, approve: boolean) => void;
  onResolveConflict: (id: string, resolutionType: string) => void;
}

const CARD_VIDEOS = [
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260506_030111_a9e15665-d379-4a7f-8116-695bbe452ad1.mp4',
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260429_171347_f640c30d-ec21-426a-98bc-77e07c2c60cb.mp4',
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260503_104800_bc43ae09-f494-43e3-97d7-2f8c1692cfd7.mp4',
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260423_161253_c72b1869-400f-45ed-ac0c-52f68c2ed5bd.mp4',
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260418_115655_b4d9cd77-feed-43cd-a198-af78ebdf1f7a.mp4'
];

export const ActionSpace: React.FC<ActionSpaceProps> = ({
  isRescueMode,
  onStateChange,
  addLog,
  tasks,
  setTasks,
  onDecision,
  onResolveConflict
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [flippedCardId, setFlippedCardId] = useState<string | null>(null);
  
  // Custom states for the new interactive features
  const [isAutopilot, setIsAutopilot] = useState(false);
  const [autopilotSpeed, setAutopilotSpeed] = useState<number>(6); // seconds
  const [autopilotProgress, setAutopilotProgress] = useState(0);
  
  // Custom Action Creator state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<'email' | 'calendar' | 'contract' | 'regulatory' | 'thermal'>('email');
  const [newUrgency, setNewUrgency] = useState<'high' | 'critical' | 'normal'>('normal');
  const [newPreview, setNewPreview] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  
  // Track audit decisions in local state for history
  const [auditLog, setAuditLog] = useState<{
    id: string;
    timestamp: string;
    title: string;
    category: string;
    executor: 'OPERATOR' | 'KROSS AUTOPILOT';
    status: 'APPROVED' | 'BYPASSED' | 'AUTO-RESOLVED';
  }[]>([
    { id: '1', timestamp: '09:24 AM', title: 'Background Indexer calibration', category: 'thermal', executor: 'KROSS AUTOPILOT', status: 'APPROVED' },
    { id: '2', timestamp: '09:20 AM', title: 'Stale asset cache purging', category: 'contract', executor: 'OPERATOR', status: 'APPROVED' }
  ]);

  const containerRef = useRef<HTMLDivElement>(null);
  const cardsRefs = useRef<(HTMLDivElement | null)[]>([]);
  const frameId = useRef<number>(0);
  
  // Continuous scroll progress
  const progress = useRef<number>(0);
  const mouse = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

  // Responsive state containing card dimensions
  const [metrics, setMetrics] = useState({
    cardW: 320,
    cardH: 201, // ~1.59 standard credit card ratio
  });

  const handleDecision = (id: string, approve: boolean, isAuto = false) => {
    onDecision(id, approve);
    setFlippedCardId(null);

    // Save to the custom operational audit feed
    const targetTask = tasks.find(t => t.id === id);
    if (targetTask) {
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setAuditLog(prev => [
        {
          id: `audit-${Date.now()}-${Math.random()}`,
          timestamp: timeStr,
          title: targetTask.title,
          category: targetTask.category,
          executor: isAuto ? 'KROSS AUTOPILOT' : 'OPERATOR',
          status: approve ? 'APPROVED' : 'BYPASSED'
        },
        ...prev
      ]);
    }

    // Automatically advance to the next pending task if available
    setTimeout(() => {
      const nextPendingIdx = tasks.findIndex((t, idx) => t.status === 'pending' && idx !== activeIndex);
      if (nextPendingIdx !== -1) {
        setActiveIndex(nextPendingIdx);
      } else {
        const anyPending = tasks.findIndex(t => t.status === 'pending');
        if (anyPending !== -1) {
          setActiveIndex(anyPending);
        }
      }
    }, 400);
  };

  // Autopilot simulation logic
  useEffect(() => {
    let timer: NodeJS.Timeout;
    let interval: NodeJS.Timeout;

    if (isAutopilot) {
      setAutopilotProgress(0);
      
      // Handle gradual progression animation
      interval = setInterval(() => {
        setAutopilotProgress(prev => {
          if (prev >= 100) {
            return 0;
          }
          return prev + (100 / (autopilotSpeed * 10)); // increments every 100ms
        });
      }, 100);

      // Trigger automatic decisions
      timer = setInterval(() => {
        const pendingTasks = tasks.filter(t => t.status === 'pending');
        if (pendingTasks.length > 0) {
          // Select current task or first pending
          const currentTask = tasks[activeIndex];
          const taskToSolve = (currentTask && currentTask.status === 'pending') ? currentTask : pendingTasks[0];
          
          // Determine index
          const taskIdx = tasks.findIndex(t => t.id === taskToSolve.id);
          setActiveIndex(taskIdx);
          
          sound.playGlass();
          setTimeout(() => {
            // Automatically resolve conflict if present, otherwise approve/reject
            if (taskToSolve.conflictDetected) {
              onResolveConflict(taskToSolve.id, 'autofix');
              
              const now = new Date();
              const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              setAuditLog(prev => [
                {
                  id: `audit-${Date.now()}`,
                  timestamp: timeStr,
                  title: taskToSolve.title,
                  category: taskToSolve.category,
                  executor: 'KROSS AUTOPILOT',
                  status: 'AUTO-RESOLVED'
                },
                ...prev
              ]);
            } else {
              // 80% approval rate by Autopilot
              const shouldApprove = Math.random() < 0.8;
              handleDecision(taskToSolve.id, shouldApprove, true);
            }
          }, 800);
        } else {
          // No pending tasks, turn off autopilot
          setIsAutopilot(false);
          addLog("Neural Autopilot finished processing all pending proposals in queue.", "neural");
          sound.playSuccess();
        }
      }, autopilotSpeed * 1000);
    }

    return () => {
      clearInterval(timer);
      clearInterval(interval);
    };
  }, [isAutopilot, autopilotSpeed, tasks, activeIndex]);

  // Form custom action creator dispatch
  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const id = `task-custom-${Date.now()}`;
    const customTask = {
      id,
      category: newCategory,
      title: newTitle,
      source: `Operator Draft · ${newCategory.toUpperCase()}`,
      urgency: newUrgency,
      previewText: newPreview || 'Operator composed workflow proposal dispatched under local security compliance protocol.',
      status: 'pending',
      cvv: Math.floor(100 + Math.random() * 900).toString(),
      deadlineMinutes: newUrgency === 'critical' ? 30 : newUrgency === 'high' ? 90 : 240,
      importance: newUrgency === 'critical' ? 9 : newUrgency === 'high' ? 7 : 5,
      dependenciesCount: Math.floor(Math.random() * 4),
      durationMinutes: Math.floor(15 + Math.random() * 45),
      riskFactor: Math.floor(2 + Math.random() * 6),
      conflictDetected: false,
      scheduledSlot: '09:30 PM - 10:00 PM',
      historicalCompletionRate: 0.94,
      aiConfidence: 0.96,
      userEnergyRequired: 0.60,
      recoveryCostScore: 4,
      taskContext: 'Custom Dispatched Thread',
      calendarAvailability: 0.85
    };

    setTasks(prev => [customTask, ...prev]);
    addLog(`Operator dispatched custom workspace proposal: "${newTitle}"`, 'success');
    sound.playSuccess();
    
    // Clear inputs
    setNewTitle('');
    setNewPreview('');
    setFormOpen(false);
    setActiveIndex(0); // View the new card
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const rx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const ry = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      mouse.current.targetX = Math.max(-1.0, Math.min(1.0, rx));
      mouse.current.targetY = Math.max(-1.0, Math.min(1.0, ry));
    };

    const handleMouseLeave = () => {
      mouse.current.targetX = 0;
      mouse.current.targetY = 0;
    };

    const element = containerRef.current;
    if (element) {
      element.addEventListener('mousemove', handleMouseMove);
      element.addEventListener('mouseleave', handleMouseLeave);
    }

    return () => {
      if (element) {
        element.removeEventListener('mousemove', handleMouseMove);
        element.removeEventListener('mouseleave', handleMouseLeave);
      }
    };
  }, []);

  useEffect(() => {
    const handleResize = () => {
      const w = window.innerWidth;
      let cardW = Math.round(w * 0.15 + 140);
      cardW = Math.min(320, Math.max(220, cardW));
      const cardH = Math.round(cardW / 1.59);
      setMetrics({ cardW, cardH });
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Compute 3D cylinder layout math at 60fps
  const renderLoop = () => {
    progress.current += (activeIndex - progress.current) * 0.12;
    mouse.current.x += (mouse.current.targetX - mouse.current.x) * 0.08;
    mouse.current.y += (mouse.current.targetY - mouse.current.y) * 0.08;

    const cards = cardsRefs.current;
    const { cardW } = metrics;
    const cardCount = tasks.length;
    const continuousProgress = progress.current;

    for (let i = 0; i < cardCount; i++) {
      const card = cards[i];
      if (!card) continue;

      let offset = i - continuousProgress;
      const halfCount = cardCount / 2;
      while (offset > halfCount) offset -= cardCount;
      while (offset < -halfCount) offset += cardCount;

      const absOffset = Math.abs(offset);
      const sign = Math.sign(offset);

      if (absOffset > 1.8) {
        card.style.visibility = 'hidden';
        card.style.opacity = '0';
        continue;
      } else {
        card.style.visibility = 'visible';
        card.style.opacity = '1';
      }

      const gap = 20;
      const targetX = cardW + gap;
      
      const t = Math.min(absOffset, 1.0);
      const easedT = t * t * (3 - 2 * t);

      const x = sign * (easedT * targetX);
      const z = 420 - (easedT * 180);
      const rotY = sign * (easedT * 38);

      const centerFactor = Math.max(0, 1 - absOffset);
      const activeTiltX = -mouse.current.y * 14 * centerFactor;
      const activeTiltY = mouse.current.x * 14 * centerFactor;

      const totalRotX = activeTiltX;
      const totalRotY = rotY + activeTiltY;

      card.style.zIndex = Math.round(z).toString();
      card.style.transform = `translateX(${x.toFixed(2)}px) translateZ(${z.toFixed(2)}px) rotateX(${totalRotX.toFixed(2)}deg) rotateY(${totalRotY.toFixed(2)}deg) rotateZ(-3deg)`;
    }
  };

  useEffect(() => {
    const tick = () => {
      renderLoop();
      frameId.current = requestAnimationFrame(tick);
    };

    frameId.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId.current);
  }, [activeIndex, metrics, tasks]);

  const thicknessLayers = [-1.47, -0.73, 0, 0.73, 1.47];
  const activeTask = tasks[activeIndex];
  
  // Real-time calculated metrics
  const pendingCount = tasks.filter(t => t.status === 'pending').length;
  const approvedCount = tasks.filter(t => t.status === 'approved').length;
  const rejectedCount = tasks.filter(t => t.status === 'rejected').length;
  const systemSynergy = Math.max(45, Math.min(100, 85 + (approvedCount * 3) - (rejectedCount * 4) + (isRescueMode ? 5 : 0)));

  const navigatePrev = () => {
    sound.playAir();
    setActiveIndex(prev => (prev - 1 + tasks.length) % tasks.length);
    setFlippedCardId(null);
  };

  const navigateNext = () => {
    sound.playAir();
    setActiveIndex(prev => (prev + 1) % tasks.length);
    setFlippedCardId(null);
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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <span className="text-xs uppercase tracking-widest text-emerald-400 font-mono font-bold flex items-center gap-1">
            <Activity className="h-3 w-3 text-emerald-400 animate-pulse" />
            Neural Dispatch Central
          </span>
          <h2 className="text-3xl sm:text-4xl font-light tracking-tight mt-1">Action Space</h2>
        </div>
        
        <div className="flex flex-wrap items-center gap-2">
          {/* Form Toggle button */}
          <button
            onClick={() => {
              sound.playAir();
              setFormOpen(!formOpen);
            }}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full border text-xs font-mono tracking-wider transition-all cursor-pointer ${
              formOpen 
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' 
                : 'bg-white/5 border-white/10 text-white/80 hover:bg-white/10 hover:border-white/20'
            }`}
          >
            <Plus className="h-4 w-4" />
            <span>DRAFT NEW PROPOSAL</span>
          </button>

          <div className="flex items-center gap-2 text-xs font-mono text-white/50 bg-white/5 px-4 py-2 rounded-full border border-white/5">
            <Terminal className="h-4 w-4 text-emerald-400 animate-pulse" />
            <span>QUEUE: <strong className="text-white">{pendingCount}</strong> PENDING</span>
          </div>
        </div>
      </div>

      {/* KPI DASHBOARD METRICS BAR */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <GlassSurface intensity="dark" className="p-4 rounded-2xl border border-white/5 bg-black/40 hover:border-white/10 transition-all">
          <div className="flex justify-between items-start text-white/40">
            <span className="text-xs font-sans font-medium tracking-wide text-zinc-400">Dispatched Task List</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-1.5 flex items-baseline gap-1">
            {approvedCount}
            <span className="text-xs font-normal text-emerald-400/75">Approved</span>
          </div>
          <div className="text-[9px] text-white/50 mt-1 font-mono">Sync latency: 2ms</div>
        </GlassSurface>

        <GlassSurface intensity="dark" className="p-4 rounded-2xl border border-white/5 bg-black/40 hover:border-white/10 transition-all">
          <div className="flex justify-between items-start text-white/40">
            <span className="text-xs font-sans font-medium tracking-wide text-zinc-400">Audit Bypass Rate</span>
            <X className="h-4 w-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-1.5 flex items-baseline gap-1">
            {rejectedCount}
            <span className="text-xs font-normal text-rose-400/75">Bypassed</span>
          </div>
          <div className="text-[9px] text-white/50 mt-1 font-mono">Rejection Rate: {tasks.length ? Math.round((rejectedCount / tasks.length) * 100) : 0}%</div>
        </GlassSurface>

        <GlassSurface intensity="dark" className="p-4 rounded-2xl border border-white/5 bg-black/40 hover:border-white/10 transition-all">
          <div className="flex justify-between items-start text-white/40">
            <span className="text-xs font-sans font-medium tracking-wide text-zinc-400">Autopilot Status</span>
            <Cpu className={`h-4 w-4 ${isAutopilot ? 'text-cyan-400 animate-spin' : 'text-white/30'}`} />
          </div>
          <div className="text-lg font-bold font-mono text-white mt-1.5 uppercase flex items-center gap-1.5">
            <span className={`h-2 w-2 rounded-full ${isAutopilot ? 'bg-cyan-400 animate-pulse' : 'bg-white/20'}`} />
            {isAutopilot ? 'ENGAGED' : 'STANDBY'}
          </div>
          <div className="text-[9px] text-white/50 mt-1 font-mono">Autopilot trigger: {autopilotSpeed}s</div>
        </GlassSurface>

        <GlassSurface intensity="dark" className="p-4 rounded-2xl border border-white/5 bg-black/40 hover:border-white/10 transition-all">
          <div className="flex justify-between items-start text-white/40">
            <span className="text-xs font-sans font-medium tracking-wide text-zinc-400">Dispatch Synergy</span>
            <TrendingUp className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white mt-1.5 flex items-baseline gap-1">
            {systemSynergy}%
            <span className="text-[10px] font-normal text-cyan-400/80">Optimal</span>
          </div>
          {/* Progress bar */}
          <div className="w-full bg-white/10 h-1 rounded-full mt-2 overflow-hidden">
            <div className="bg-cyan-400 h-full transition-all duration-500" style={{ width: `${systemSynergy}%` }} />
          </div>
        </GlassSurface>
      </div>

      {/* DYNAMIC FORM COLLAPSIBLE PANEL */}
      <AnimatePresence>
        {formOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-6"
          >
            <GlassSurface intensity="dark" className="p-6 rounded-3xl border border-emerald-500/20 bg-black/60 shadow-xl max-w-4xl mx-auto">
              <div className="flex justify-between items-center mb-4 pb-2 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <Workflow className="h-5 w-5 text-emerald-400" />
                  <h3 className="text-sm font-semibold tracking-wide text-white/95 font-sans">Draft New Action Proposal</h3>
                </div>
                <button 
                  onClick={() => setFormOpen(false)} 
                  className="p-1 rounded-full hover:bg-white/10 text-white/60 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleCreateTask} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-mono uppercase text-white/60">Proposal Title / Objective</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                    placeholder="e.g. Purge stale production cloud caches"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-emerald-500 transition-all font-mono"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-mono uppercase text-white/60">Action Category</label>
                  <select
                    value={newCategory}
                    onChange={e => setNewCategory(e.target.value as any)}
                    className="w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-xs text-white/80 focus:outline-none focus:border-emerald-500 transition-all font-mono"
                  >
                    <option value="email">Email Communications</option>
                    <option value="calendar">Calendar Management</option>
                    <option value="contract">Contract Compliance</option>
                    <option value="regulatory">Regulatory Alignment</option>
                    <option value="thermal">System Core Telemetry</option>
                  </select>
                </div>

                <div className="flex flex-col gap-2 md:col-span-2">
                  <label className="text-[10px] font-mono uppercase text-white/60">Description Brief</label>
                  <textarea
                    value={newPreview}
                    onChange={e => setNewPreview(e.target.value)}
                    placeholder="Provide details about the proposal so KROSS OS can compute confidence scores..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs text-white/90 h-20 focus:outline-none focus:border-emerald-500 transition-all font-sans resize-none"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-mono uppercase text-white/60 font-bold">Urgency Constraint</label>
                  <div className="flex gap-2">
                    {(['normal', 'high', 'critical'] as const).map(u => (
                      <button
                        type="button"
                        key={u}
                        onClick={() => setNewUrgency(u)}
                        className={`flex-1 py-2.5 rounded-xl border text-[10px] uppercase font-mono tracking-wider font-bold transition-all cursor-pointer ${
                          newUrgency === u 
                            ? u === 'critical' ? 'bg-red-500/20 border-red-500 text-red-300' : u === 'high' ? 'bg-amber-500/20 border-amber-500 text-amber-300' : 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                            : 'bg-white/5 border-white/5 text-white/40 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-end justify-end">
                  <button
                    type="submit"
                    className="w-full md:w-auto px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold font-mono tracking-wider rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
                  >
                    DRAFT & INJECT PROPOSAL
                  </button>
                </div>
              </form>
            </GlassSurface>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Section - 3D Card Deck Visualizer (8-cols on lg) */}
        <div className="lg:col-span-8 flex flex-col justify-between p-6 rounded-3xl bg-black border border-white/5 relative overflow-hidden min-h-[500px]">
          
          {/* Card Meta Indicator */}
          <div className="flex justify-between items-center z-10">
            <div className="flex items-center gap-2">
              <Sparkle className="h-3.5 w-3.5 stroke-[1.5] text-cyan-400 animate-pulse" />
              <span className="text-[10px] tracking-[0.2em] text-white/50 font-mono uppercase">
                COGNITIVE CHIP DESPATCH
              </span>
            </div>
            <div className="text-[10px] font-mono text-white/40">
              CARD {activeIndex + 1} OF {tasks.length}
            </div>
          </div>
 
          {/* 3D viewport wrapper for horizontal cylinder carousel */}
          <div 
            ref={containerRef}
            className="flex-1 flex items-center justify-center relative min-h-[260px] w-full my-4"
            style={{ perspective: '1350px' }}
          >
            <div
              className="absolute"
              style={{
                width: `${metrics.cardW}px`,
                height: `${metrics.cardH}px`,
                transformStyle: 'preserve-3d',
              }}
            >
              {tasks.map((task, i) => {
                const isFlipped = flippedCardId === task.id;
                const isCurrent = activeIndex === i;

                return (
                  <div
                    key={task.id}
                    ref={(el) => { cardsRefs.current[i] = el; }}
                    onClick={() => {
                      if (isCurrent) {
                        sound.playGlass();
                        setFlippedCardId(isFlipped ? null : task.id);
                      } else {
                        setActiveIndex(i);
                        setFlippedCardId(null);
                      }
                    }}
                    className={`absolute inset-0 cursor-pointer ${
                      isCurrent ? 'z-50' : 'opacity-30 saturate-[0.10] scale-[0.80]'
                    }`}
                    style={{
                      width: `${metrics.cardW}px`,
                      height: `${metrics.cardH}px`,
                      transformStyle: 'preserve-3d',
                      transition: 'opacity 0.6s ease, filter 0.6s ease',
                    }}
                  >
                    {/* Flipping Container */}
                    <div
                      className="absolute inset-0 w-full h-full"
                      style={{
                        transform: `rotateY(${isFlipped ? 180 : 0}deg)`,
                        transition: 'transform 0.8s cubic-bezier(0.165, 0.84, 0.44, 1.0)',
                        transformStyle: 'preserve-3d',
                      }}
                    >
                      {/* Physical Thickness Layers */}
                      {thicknessLayers.map((zOffset, layerIdx) => {
                        const isFrontFace = layerIdx === thicknessLayers.length - 1;
                        const isBackFace = layerIdx === 0;

                        const videoSrc = CARD_VIDEOS[i % CARD_VIDEOS.length];

                        // Middle structural core
                        if (!isFrontFace && !isBackFace) {
                          return (
                            <div
                              key={layerIdx}
                              className="absolute inset-0 rounded-[18px] border border-white/5 pointer-events-none overflow-hidden"
                              style={{
                                backgroundColor: '#203a43',
                                transform: `translateZ(${zOffset}px)`,
                              }}
                            />
                          );
                        }

                        // Front Face
                        if (isFrontFace) {
                          return (
                            <div
                              key={layerIdx}
                              className={`absolute inset-0 rounded-[18px] border border-white/10 pointer-events-none overflow-hidden bg-black`}
                              style={{
                                transform: `translateZ(${zOffset}px)`,
                                backfaceVisibility: 'hidden',
                                boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.15), 0 10px 35px rgba(0,0,0,0.65)',
                              }}
                            >
                              {/* Background looping premium art video */}
                              <video
                                src={videoSrc}
                                autoPlay
                                loop
                                muted
                                playsInline
                                referrerPolicy="no-referrer"
                                className="absolute inset-0 w-full h-full object-cover rounded-[18px] opacity-65"
                              />

                              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/40 z-10" />

                              {/* Card details overlay */}
                              <div className="absolute inset-0 p-5 text-white h-full w-full font-sans z-20 flex flex-col justify-between">
                                <div className="flex justify-between items-start">
                                  <div className="flex items-center gap-1.5 bg-black/50 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/10">
                                    <Sparkle className="w-3 h-3 text-cyan-400 animate-pulse" />
                                    <span className="text-[9px] font-mono tracking-wider text-cyan-400 uppercase">
                                      {task.category}
                                    </span>
                                  </div>
                                  
                                  {/* Silver metallic chip vector */}
                                  <svg
                                    className="w-[28px] h-[28px] opacity-90"
                                    viewBox="0 0 60 60"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      clipRule="evenodd"
                                      d="M20 8H40V14C40.0016 14.5299 40.2128 15.0377 40.5875 15.4125C40.9623 15.7872 41.4701 15.9984 42 16H59V24H42C41.4701 24.0016 40.9623 24.2128 40.5875 24.5875C40.2128 24.9623 40.0016 25.4701 40 26V52H20V8ZM18 8H8.00039C4.47435 8 1.56576 10.6083 1.08 14H18V8ZM1 16V24V26V34V36V44H18V36H1V34H18V26H1V24H18V16H1ZM1.08 46C1.56576 49.3917 4.47435 52 8.00039 52H18V46H1.08ZM42 14V8H52.0004C55.5264 8 58.4342 10.6084 58.92 14H42ZM59 26H42V34H59V26ZM59 36H42V44H59V36ZM52.0004 52H42V46H58.92C58.4342 49.3916 55.5264 52 52.0004 52Z"
                                      fill="url(#chip_paint)"
                                    />
                                    <defs>
                                      <linearGradient id="chip_paint" x1="30" y1="8" x2="30" y2="52" gradientUnits="userSpaceOnUse">
                                        <stop stopColor="white" />
                                        <stop offset="1" stopColor="#8a8a8a" />
                                      </linearGradient>
                                    </defs>
                                  </svg>
                                </div>

                                {/* JWT Corporate brand logo */}
                                <div className="flex justify-between items-end">
                                  <div className="text-left font-mono">
                                    <div className="text-[7px] text-white/40 tracking-widest leading-none">KROSS SECURE KEY</div>
                                    <div className="text-[11px] font-bold text-white/95 tracking-wide mt-1.5 truncate max-w-[170px]">
                                      {task.source.split('·')[0]}
                                    </div>
                                  </div>

                                  {/* Holographic style intersecting circles */}
                                  <div className="flex -space-x-2 items-center opacity-85">
                                    <div className="w-4.5 h-4.5 rounded-full bg-white/20 backdrop-blur-[1px] border border-white/10" />
                                    <div className="w-4.5 h-4.5 rounded-full bg-cyan-400/35 backdrop-blur-[1px] border border-cyan-400/20" />
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        }

                        // Back Face
                        if (isBackFace) {
                          return (
                            <div
                              key={layerIdx}
                              className="absolute inset-0 rounded-[18px] border border-white/10 pointer-events-none overflow-hidden bg-[#060a0f]"
                              style={{
                                transform: `translateZ(${zOffset}px) rotateY(180deg)`,
                                backfaceVisibility: 'hidden',
                                boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.15)',
                              }}
                            >
                              {/* Standard solid security magnetic stripe */}
                              <div className="absolute left-0 right-0 top-3.5 h-7 bg-black/90 backdrop-blur-md" />

                              {/* Details rendered in terminal JetBrains Mono format */}
                              <div 
                                className="absolute inset-0 p-5 pt-12 text-left font-mono flex flex-col justify-between"
                                style={{ fontFamily: '"JetBrains Mono", monospace' }}
                              >
                                <div>
                                  <div className="text-[8px] text-cyan-400 uppercase tracking-widest font-bold">TRANSACTION OVERVIEW</div>
                                  <div className="text-[11px] text-white font-medium tracking-tight line-clamp-2 mt-1">
                                    {task.title}
                                  </div>
                                  <div className="text-[8px] text-white/50 leading-relaxed line-clamp-3 mt-1.5 border-t border-white/5 pt-1.5">
                                    {task.previewText}
                                  </div>
                                </div>

                                <div className="flex justify-between items-end text-[7px] text-white/40 border-t border-white/5 pt-1">
                                  <span>HOST LINK: SECURE PORT 3000</span>
                                  <span>KEY: {task.cvv}</span>
                                </div>
                              </div>
                            </div>
                          );
                        }

                        return null;
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Navigation & Info controls */}
          <div className="flex flex-row justify-between items-center z-10 mt-4">
            <button
              onClick={navigatePrev}
              className="h-10 w-10 rounded-full border border-white/5 bg-white/[0.02] hover:bg-white/[0.08] flex items-center justify-center text-white/70 hover:text-white transition-all active:scale-95 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            
            <div 
              onClick={() => {
                if (activeTask) {
                  sound.playGlass();
                  setFlippedCardId(flippedCardId === activeTask.id ? null : activeTask.id);
                }
              }}
              className="text-center cursor-pointer hover:opacity-80 flex flex-col items-center gap-1 bg-white/5 border border-white/5 rounded-full px-5 py-2 text-[11px] text-white/70 font-mono tracking-wider active:scale-95 transition-all"
            >
              <RotateCw className="w-3.5 h-3.5 animate-pulse text-cyan-400" />
              <span>TAP CARD TO REVEAL DEEP CONTEXT</span>
            </div>

            <button
              onClick={navigateNext}
              className="h-10 w-10 rounded-full border border-white/5 bg-white/[0.02] hover:bg-white/[0.08] flex items-center justify-center text-white/70 hover:text-white transition-all active:scale-95 cursor-pointer"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

        </div>

        {/* Right Section - Active Decision controls & Logs (4-cols on lg) */}
        <div className="lg:col-span-4 flex flex-col justify-between gap-6">
          
          {/* Decision Controller Box */}
          <GlassSurface
            intensity={isRescueMode ? 'red' : 'dark'}
            className="p-6 rounded-3xl bg-black flex-1 flex flex-col justify-between border border-white/5 min-h-[220px] shadow-lg"
          >
            <div>
              <div className="flex items-center gap-2 mb-3">
                <ShieldAlert className="h-4.5 w-4.5 text-emerald-400" />
                <h3 className="text-sm font-semibold tracking-wide text-white/90 font-sans">Decision Engine</h3>
              </div>
              <p className="text-xs text-white/50 leading-relaxed font-sans mb-4">
                Verify the algorithmic priority parameters before approving the workspace thread.
              </p>

              {activeTask && (
                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 mb-4 font-mono text-xs">
                  <div className="flex justify-between text-[10px] text-white/30 mb-1">
                    <span>ACTIVE TARGET THREAD</span>
                    <span className="text-cyan-400">0{activeIndex + 1}</span>
                  </div>
                  <div className="font-semibold text-white/90 truncate">{activeTask.title}</div>
                  <div className="text-[10px] text-white/50 mt-1 line-clamp-2 italic font-sans">
                    "{activeTask.previewText}"
                  </div>

                  {/* 10-Factor Priority Weights Matrix Breakdown */}
                  <div className="mt-4 pt-4 border-t border-white/5 flex flex-col gap-1.5 text-[10px]">
                    <div className="text-[9px] uppercase tracking-wider text-cyan-400 font-bold mb-1 flex items-center gap-1">
                      <Sliders className="h-3 w-3 text-cyan-400" />
                      COGNITIVE DISPATCH METRICS
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-white/50">
                      <div className="flex justify-between">
                        <span>Importance:</span>
                        <span className="text-white font-semibold">{(activeTask.importance || 5) * 10}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Urgency:</span>
                        <span className="text-white font-semibold">{Math.max(15, Math.min(99, Math.round(30 - ((activeTask.deadlineMinutes || 120) / 16)))) * 3}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Nodes:</span>
                        <span className="text-white font-semibold">{activeTask.dependenciesCount || 0} nodes</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Energy profile:</span>
                        <span className="text-white font-semibold">{Math.round((activeTask.userEnergyRequired || 0.5) * 100)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Completion:</span>
                        <span className="text-white font-semibold">{Math.round((activeTask.historicalCompletionRate || 0.9) * 100)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Confidence:</span>
                        <span className="text-white font-semibold">{Math.round((activeTask.aiConfidence || 0.9) * 100)}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div>
              {activeTask && activeTask.status === 'pending' ? (
                activeTask.conflictDetected ? (
                  <div className="flex flex-col gap-2.5">
                    <div className="text-[10px] text-amber-400 font-mono mb-1 uppercase flex items-center gap-1.5">
                      <ShieldAlert className="h-4 w-4 animate-pulse text-amber-400" />
                      <span>Calendar Overlap Detected</span>
                    </div>
                    
                    <button
                      onClick={() => onResolveConflict(activeTask.id, 'autofix')}
                      className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-semibold hover:scale-[1.01] active:scale-[0.98] transition-all cursor-pointer"
                    >
                      <Check className="h-4 w-4 stroke-[2.5]" />
                      AUTO-RESOLVE OVERLAP
                    </button>

                    <div className="grid grid-cols-2 gap-2 mt-0.5">
                      <button
                        onClick={() => onResolveConflict(activeTask.id, 'reschedule')}
                        className="py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/80 border border-white/5 text-[10px] font-mono cursor-pointer transition-all"
                      >
                        RE-SCHEDULE
                      </button>
                      <button
                        onClick={() => onResolveConflict(activeTask.id, 'delegate')}
                        className="py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/80 border border-white/5 text-[10px] font-mono cursor-pointer transition-all"
                      >
                        DELEGATE AGENT
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    <button
                      onClick={() => handleDecision(activeTask.id, true)}
                      className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full bg-white hover:bg-white/90 text-black text-xs font-semibold hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
                    >
                      <Check className="h-4 w-4 stroke-[2.5]" />
                      APPROVE & DISPATCH
                    </button>
                    <button
                      onClick={() => handleDecision(activeTask.id, false)}
                      className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full border border-white/10 hover:border-white/20 bg-white/[0.02] hover:bg-white/[0.06] text-white/60 hover:text-white text-xs font-mono active:scale-[0.98] transition-all cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                      REJECT / BYPASS TASK
                    </button>
                  </div>
                )
              ) : activeTask ? (
                <div className="text-center p-5 rounded-2xl bg-white/[0.01] border border-white/5">
                  <div className="flex items-center justify-center gap-2 text-xs font-mono">
                    {activeTask.status === 'approved' ? (
                      <>
                        <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                        <span className="text-emerald-400 font-bold tracking-wider">PROPOSAL APPROVED</span>
                      </>
                    ) : (
                      <>
                        <X className="h-5 w-5 text-red-400" />
                        <span className="text-red-400 font-bold tracking-wider">BYPASSED / DISMISSED</span>
                      </>
                    )}
                  </div>
                  <p className="text-[9px] text-white/40 mt-2 font-mono">SECURE DISPATCH CONFIRMED</p>
                </div>
              ) : (
                <div className="text-center py-6 text-xs text-white/40 font-mono italic">
                  No active proposal queued.
                </div>
              )}
            </div>
          </GlassSurface>

          {/* Autopilot Engine Control Panel */}
          <GlassSurface 
            intensity="dark"
            className="p-5 rounded-3xl bg-black border border-white/5 flex flex-col gap-3 justify-between shadow-lg"
          >
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-1.5">
                <Cpu className={`h-4 w-4 ${isAutopilot ? 'text-cyan-400 animate-spin' : 'text-white/40'}`} />
                <span className="text-sm font-semibold tracking-wide text-white/80 font-sans">Autopilot Engine</span>
              </div>
              <button
                onClick={() => {
                  sound.playGlass();
                  setIsAutopilot(!isAutopilot);
                }}
                className={`px-3 py-1.5 rounded-full font-mono text-[9px] font-bold tracking-widest transition-all cursor-pointer ${
                  isAutopilot 
                    ? 'bg-rose-500/20 border border-rose-500/40 text-rose-300' 
                    : 'bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/30'
                }`}
              >
                {isAutopilot ? 'SHUTDOWN' : 'ACTIVATE'}
              </button>
            </div>

            {isAutopilot ? (
              <div className="flex flex-col gap-2">
                <div className="flex justify-between text-[10px] font-mono text-white/60">
                  <span>AUTOPILOT PACE</span>
                  <span>{autopilotSpeed}s / CYCLE</span>
                </div>
                <div className="flex gap-1.5 items-center">
                  <input 
                    type="range" 
                    min={3} 
                    max={15} 
                    value={autopilotSpeed} 
                    onChange={e => setAutopilotSpeed(Number(e.target.value))}
                    className="w-full h-1 bg-white/10 rounded-full appearance-none cursor-pointer accent-cyan-400"
                  />
                </div>
                
                {/* Autopilot progress simulation */}
                <div className="flex flex-col gap-1 mt-1">
                  <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                    <div className="bg-cyan-400 h-full transition-all duration-100" style={{ width: `${autopilotProgress}%` }} />
                  </div>
                  <span className="text-[9px] text-cyan-400/80 font-mono italic mt-0.5">Scanning dispatch matrix threads...</span>
                </div>
              </div>
            ) : (
              <p className="text-[10px] text-white/40 leading-relaxed font-sans">
                Delegate the queue decisions to KROSS OS. The system automatically processes entries based on historical rates.
              </p>
            )}
          </GlassSurface>

        </div>

      </div>

      {/* HISTORICAL PERFORMANCE ANALYTICS SECTION */}
      <div className="mt-8">
        <GlassSurface intensity="dark" className="p-6 rounded-3xl border border-white/5 bg-black/40 shadow-xl">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div>
              <span className="text-[9px] uppercase tracking-widest text-cyan-400 font-mono font-bold flex items-center gap-1.5">
                <TrendingUp className="h-3.5 w-3.5 text-cyan-400 animate-pulse" />
                Cognitive Performance Analytics
              </span>
              <h3 className="text-xl font-light tracking-tight mt-1 text-white">Systemic 30-Day Efficiency & Completion Trends</h3>
            </div>
            
            <div className="flex items-center gap-4 bg-white/5 border border-white/5 rounded-2xl px-4 py-2.5">
              <div className="text-left">
                <span className="text-[8px] font-mono text-zinc-400 block uppercase">Average Completion Rate</span>
                <span className="text-sm font-bold font-mono text-emerald-400">81.4%</span>
              </div>
              <div className="h-8 w-px bg-white/10" />
              <div className="text-left">
                <span className="text-[8px] font-mono text-zinc-400 block uppercase">Energy Efficiency Rating</span>
                <span className="text-sm font-bold font-mono text-cyan-400">73.6%</span>
              </div>
            </div>
          </div>

          <div className="h-[280px] w-full mt-2 relative">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={HISTORICAL_30D_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCompletion" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.35}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorEfficiency" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.35}/>
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                <XAxis 
                  dataKey="day" 
                  stroke="rgba(255,255,255,0.3)" 
                  fontSize={9} 
                  tickLine={false} 
                  axisLine={false} 
                  dy={10} 
                  fontFamily="monospace"
                />
                <YAxis 
                  stroke="rgba(255,255,255,0.3)" 
                  fontSize={9} 
                  tickLine={false} 
                  axisLine={false} 
                  domain={[30, 100]}
                  dx={-5}
                  fontFamily="monospace"
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(0,0,0,0.85)', 
                    borderColor: 'rgba(255,255,255,0.1)', 
                    borderRadius: '12px',
                    fontSize: '10px',
                    fontFamily: 'monospace',
                    color: '#fff'
                  }} 
                  itemStyle={{ color: '#fff' }}
                  labelClassName="text-cyan-400 font-bold"
                />
                <Legend 
                  verticalAlign="top" 
                  height={36} 
                  iconType="circle" 
                  iconSize={6}
                  wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace', color: 'rgba(255,255,255,0.6)' }}
                />
                <Area 
                  name="Task Completion Rate (%)" 
                  type="monotone" 
                  dataKey="completionRate" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorCompletion)" 
                />
                <Area 
                  name="Energy Efficiency Rating (%)" 
                  type="monotone" 
                  dataKey="energyEfficiency" 
                  stroke="#06b6d4" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorEfficiency)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <p className="text-[9px] text-white/30 text-center font-mono mt-4">
            *Calibrated dynamically from active neural pipelines tracking completed, rescheduled, and bypassed tasks.
          </p>
        </GlassSurface>
      </div>

      {/* OPERATIONAL DISPATCH HISTORY LOG (AUDIT TRAIL) */}
      <div className="mt-8">
        <GlassSurface intensity="dark" className="p-6 rounded-3xl border border-white/5 bg-black/40 shadow-xl">
          <div className="flex justify-between items-center mb-4 pb-2 border-b border-white/5">
            <div className="flex items-center gap-2">
              <History className="h-4.5 w-4.5 text-cyan-400" />
              <h3 className="text-xs uppercase tracking-widest font-mono font-bold text-white/90">Operational Audit Dispatch Feed</h3>
            </div>
            
            <button
              onClick={() => {
                sound.playGlass();
                setAuditLog([]);
              }}
              className="text-[9px] font-mono text-white/40 hover:text-white transition-all underline cursor-pointer"
            >
              CLEAR FEED LOGS
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-[11px] text-white/80 border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-[9px] text-white/40 uppercase">
                  <th className="py-2.5">Time</th>
                  <th className="py-2.5">Dispatched Proposal / Title</th>
                  <th className="py-2.5">Category</th>
                  <th className="py-2.5">Executor Node</th>
                  <th className="py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {auditLog.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-white/40 italic">
                      No recent dispatch decisions recorded in this session.
                    </td>
                  </tr>
                ) : (
                  auditLog.map((log) => (
                    <tr key={log.id} className="hover:bg-white/[0.02] transition-all">
                      <td className="py-3 text-white/40">{log.timestamp}</td>
                      <td className="py-3 font-semibold text-white/90">{log.title}</td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 rounded bg-white/5 border border-white/5 text-[9px] text-white/60">
                          {log.category.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3">
                        <span className={`text-[9px] font-bold ${log.executor === 'OPERATOR' ? 'text-emerald-400' : 'text-cyan-400'}`}>
                          {log.executor}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                          log.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                          log.status === 'AUTO-RESOLVED' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                          'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </GlassSurface>
      </div>

    </motion.div>
  );
};
