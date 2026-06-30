import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, 
  Info, 
  BrainCircuit, 
  Sliders, 
  Plus, 
  Sparkle, 
  Award,
  Zap,
  TrendingUp,
  Clock,
  Briefcase
} from 'lucide-react';
import { GlassSurface } from '../components/ZERO/GlassSurface';
import { sound } from '../components/ZERO/SoundEngine';

interface PlannerSpaceProps {
  tasks: any[];
  setTasks: React.Dispatch<React.SetStateAction<any[]>>;
  isRescueMode: boolean;
  addLog: (text: string, type: 'info' | 'success' | 'warning' | 'neural') => void;
}

export const PlannerSpace: React.FC<PlannerSpaceProps> = ({
  tasks,
  setTasks,
  isRescueMode,
  addLog
}) => {
  const [selectedDay, setSelectedDay] = useState<'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'>('Mon');
  const [activePlan, setActivePlan] = useState<'balanced' | 'fast' | 'low_stress'>('balanced');
  const [selectedWhatIfTask, setSelectedWhatIfTask] = useState<string>('custom-1');
  const [skipSimulated, setSkipSimulated] = useState<boolean>(false);

  // Time Budget state
  const [availableHours, setAvailableHours] = useState<number>(6);

  const planModifiers = {
    balanced: { timeSaved: 5.7, riskReduction: 31, completionInc: 24, hoursNeeded: 5.5, rate: 84 },
    fast: { timeSaved: 7.2, riskReduction: 45, completionInc: 32, hoursNeeded: 4.0, rate: 91 },
    low_stress: { timeSaved: 3.5, riskReduction: 18, completionInc: 15, hoursNeeded: 7.0, rate: 79 }
  }[activePlan];

  const neededHours = planModifiers.hoursNeeded;
  const timeDeficit = Math.max(0, neededHours - availableHours);

  // Simulated Days data
  const calendarDays = [
    { day: 'Mon' as const, load: 3.5, energyReq: 'Medium' as const, tasksCount: 3 },
    { day: 'Tue' as const, load: 7.2, energyReq: 'Peak' as const, tasksCount: 6 },
    { day: 'Wed' as const, load: 2.0, energyReq: 'Low' as const, tasksCount: 2 },
    { day: 'Thu' as const, load: 8.5, energyReq: 'Peak' as const, tasksCount: 7 },
    { day: 'Fri' as const, load: 4.0, energyReq: 'Medium' as const, tasksCount: 4 },
    { day: 'Sat' as const, load: 1.5, energyReq: 'Low' as const, tasksCount: 1 },
    { day: 'Sun' as const, load: 1.0, energyReq: 'Low' as const, tasksCount: 1 }
  ];

  const getDayAggregatedTasks = (dayStr: string) => {
    switch (dayStr) {
      case 'Mon':
        return [
          { time: '09:00 AM', title: 'Initialize Q2 System Audit checklist', duration: '45m', intensity: 'Medium' },
          { time: '01:30 PM', title: 'Review halcyon_concession_draft', duration: '30m', intensity: 'Low' },
          { time: '06:00 PM', title: 'KROSS daily sync and database compression', duration: '30m', intensity: 'Low' }
        ];
      case 'Tue':
        return [
          { time: '10:00 AM', title: 'Elena Brooks contract format audit', duration: '60m', intensity: 'Critical' },
          { time: '11:15 AM', title: 'Dispatched Software Vector Package integration', duration: '45m', intensity: 'High' },
          { time: '02:00 PM', title: 'Staging check on Google Drive API folders', duration: '30m', intensity: 'Medium' },
          { time: '04:30 PM', title: 'Google Sheets import de-duplication script', duration: '40m', intensity: 'Medium' },
          { time: '07:30 PM', title: 'Compromise Clause proposal formulation', duration: '90m', intensity: 'Critical' }
        ];
      case 'Wed':
        return [
          { time: '11:00 AM', title: 'Weekly rest & mental recovery window', duration: '90m', intensity: 'Low' },
          { time: '04:00 PM', title: 'Reviewing current task progress reports', duration: '30m', intensity: 'Medium' }
        ];
      case 'Thu':
        return [
          { time: '09:00 AM', title: 'Security compliance rules validation test', duration: '60m', intensity: 'High' },
          { time: '11:00 AM', title: 'Verify regulatory checklists with Elena', duration: '45m', intensity: 'High' },
          { time: '02:00 PM', title: 'Syncing files on Google Drive with active drafts', duration: '30m', intensity: 'Medium' },
          { time: '03:30 PM', title: 'Compile check on workspace scrolling icons', duration: '45m', intensity: 'Critical' }
        ];
      case 'Fri':
        return [
          { time: '10:30 AM', title: 'Mid-week review on milestones accomplished', duration: '30m', intensity: 'Medium' },
          { time: '01:00 PM', title: 'Clean local cache and temporary nodes', duration: '30m', intensity: 'Low' },
          { time: '05:30 PM', title: 'Weekend action preparation & briefing check', duration: '60m', intensity: 'Medium' }
        ];
      default:
        return [
          { time: '12:00 PM', title: 'Reviewing saved notes and bookmarks', duration: '30m', intensity: 'Low' }
        ];
    }
  };

  const pendingTasks = tasks.filter(t => t.status === 'pending');
  const activeWhatIfTaskObj = tasks.find(t => t.id === selectedWhatIfTask) || { title: 'Study Core Layout Spacing', durationMinutes: 45 };

  return (
    <div className="w-full text-white flex flex-col font-sans select-none pb-12">
      {/* Top Title Bar */}
      <div className="mb-8 mt-2">
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-instrument font-light text-white leading-[0.95] tracking-tight">
          Smart Planner
        </h1>
        <p className="text-xs font-medium text-zinc-500 font-sans uppercase tracking-[0.08em] mt-3">Configure your trajectories and view down-stream risks</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
        {/* Left: 7-Day Workload Heatmap Grid */}
        <GlassSurface intensity="dark" className="lg:col-span-8 p-5 rounded-2xl border border-white/5 flex flex-col gap-4 text-left">
          <div>
            <div className="flex justify-between items-center border-b border-white/5 pb-2.5 mb-3">
              <span className="text-xs font-semibold tracking-[0.02em] text-white/95 font-display">7-Day Workload Heatmap</span>
              <span className="text-[9px] font-mono text-cyan-300">PREDICTIVE STRESS MODEL</span>
            </div>
            <p className="text-xs text-white/60 leading-relaxed">
              KROSS analyses your daily hour obligations, scheduled review sessions, and task milestones to compute workload stress indices. Click on any day block to inspect and optimize plans.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {calendarDays.map((d) => {
              const isSelected = selectedDay === d.day;
              const isHeavy = d.load >= 6.0;
              const isModerate = d.load > 3.0 && d.load < 6.0;
              
              let blockColor = 'bg-white/5 border-white/5 text-zinc-400';
              if (isHeavy) blockColor = 'bg-red-500/10 border-red-500/30 text-red-300';
              else if (isModerate) blockColor = 'bg-cyan-500/10 border-cyan-500/20 text-cyan-300';

              // Detailed metrics based on day
              const riskLevel = isHeavy ? 'CRITICAL' : isModerate ? 'ELEVATED' : 'MINIMAL';
              const aiRec = {
                Mon: "Distribute early checklist tasks to offset mid-week blockages.",
                Tue: "Overload risk! Defer non-critical audits.",
                Wed: "Ideal recovery window. Maintain low intensity buffer.",
                Thu: "Heavy load predicted. Deploy Rescue Route if needed.",
                Fri: "Clean up pending milestones; preserve focus.",
                Sat: "Minimal tasks. Excellent for high-level mapping.",
                Sun: "System idle. Plan next weekly trajectory."
              }[d.day];

              return (
                <motion.div
                  key={d.day}
                  layout
                  transition={{ type: "spring", stiffness: 200, damping: 20 }}
                  onClick={() => { sound.playGlass(); setSelectedDay(d.day); }}
                  className={`p-3.5 rounded-xl border flex flex-col justify-between transition-all cursor-pointer select-none min-h-[140px] relative overflow-hidden group ${
                    isSelected 
                      ? 'bg-white text-zinc-950 border-white shadow-xl z-20' 
                      : `${blockColor} hover:bg-white/[0.02] hover:border-white/10 hover:shadow-lg`
                  }`}
                  animate={isSelected ? { rotate: -1.5, scale: 1.03 } : { rotate: 0, scale: 1 }}
                  whileHover={!isSelected ? { scale: 1.02, rotate: 1 } : {}}
                >
                  {/* Subtle rotating glow element when selected */}
                  {isSelected && (
                    <span className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-cyan-400 via-indigo-500 to-purple-500 animate-pulse" />
                  )}

                  <div className="flex justify-between items-center w-full">
                    <span className="text-xs font-mono font-bold uppercase tracking-wider">{d.day}</span>
                    <span className={`text-[8px] font-mono font-bold px-1 rounded ${
                      isSelected 
                        ? 'bg-zinc-100 text-zinc-900' 
                        : isHeavy 
                        ? 'bg-red-500/20 text-red-400' 
                        : 'bg-cyan-500/20 text-cyan-400'
                    }`}>
                      {riskLevel}
                    </span>
                  </div>
                  
                  <div className="w-full flex flex-col gap-1 my-2">
                    <span className="text-lg font-mono font-extrabold tracking-tight">
                      {d.load.toFixed(1)}h
                    </span>
                    <div className={`w-full h-1 rounded-full overflow-hidden ${isSelected ? 'bg-zinc-100' : 'bg-black/20'}`}>
                      <div 
                        className={`h-full transition-all duration-500 ${isSelected ? 'bg-zinc-950' : isHeavy ? 'bg-red-500' : 'bg-cyan-400'}`} 
                        style={{ width: `${Math.min(100, (d.load / 10) * 100)}%` }} 
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-0.5 mt-1 font-mono text-[8px] leading-tight w-full border-t border-current/10 pt-1.5 opacity-90">
                    <div className="flex justify-between">
                      <span className="opacity-60">ENERGY:</span>
                      <span className="font-bold">{d.energyReq}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="opacity-60">SLOTS:</span>
                      <span className="font-bold">{d.tasksCount} slots</span>
                    </div>
                  </div>

                  {/* Expand additional details under spring animation when selected */}
                  {isSelected && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-2.5 pt-2 border-t border-zinc-900/10 text-[9px] font-mono leading-relaxed text-zinc-800"
                    >
                      <strong className="text-zinc-900 font-bold block mb-0.5">KROSS RECOMMENDATION:</strong>
                      {aiRec}
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>

          <div className="p-3 bg-cyan-500/5 border border-cyan-500/15 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <p className="text-[11px] text-white/70 leading-normal">
              <strong>Optimization Alert:</strong> System detected Tuesday and Thursday contain overload trajectories. Let KROSS rebalance your rest window.
            </p>
            <button
              onClick={() => {
                sound.playSuccess();
                addLog('Workload Optimizer: Redistributed 3 overload hours to Wednesday and Friday rest windows.', 'success');
              }}
              className="px-4 py-1.5 bg-cyan-400 hover:bg-cyan-300 text-black font-medium text-xs rounded-full transition-all cursor-pointer shadow-md"
            >
              Rebalance Workload
            </button>
          </div>
        </GlassSurface>

        {/* Right: Selected Day Inspection */}
        <GlassSurface intensity="dark" className="lg:col-span-4 p-5 rounded-2xl border border-white/5 flex flex-col justify-between text-left">
          <div>
            <div className="flex justify-between items-center border-b border-white/5 pb-2.5 mb-3">
              <span className="text-xs font-semibold tracking-[0.02em] text-white/90 font-display">
                {selectedDay}'s Allocation List
              </span>
              <span className="text-[8px] font-mono text-cyan-300 bg-cyan-500/10 px-1.5 py-0.5 rounded border border-cyan-500/20">
                DAY INSPECT
              </span>
            </div>

            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1 scrollbar-thin">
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
                      <span className={item.intensity === 'Critical' ? 'text-rose-400 font-bold' : item.intensity === 'High' ? 'text-amber-400' : 'text-emerald-400'}>
                        ● {item.intensity} Load
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5 text-[10px] text-white/50 flex items-center gap-2 mt-4 font-mono">
            <Info className="h-4 w-4 text-cyan-300 shrink-0" />
            <span>Click slot blocks to adjust individual milestones and timing parameters.</span>
          </div>
        </GlassSurface>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Decision trajectories Comparison */}
        <GlassSurface intensity="dark" className="lg:col-span-7 p-5 rounded-2xl border border-white/5 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center border-b border-white/5 pb-2.5 mb-3.5">
              <div className="flex items-center gap-1.5">
                <BrainCircuit className="h-4.5 w-4.5 text-cyan-400" />
                <span className="text-xs font-semibold tracking-[0.02em] text-white/95 font-display">AI Trajectory Comparison</span>
              </div>
              <span className="text-[8px] font-mono text-purple-300 font-bold bg-purple-500/10 px-2 py-0.5 rounded-full border border-purple-500/20">PRE-COMPUTED</span>
            </div>
            <p className="text-xs text-white/60 leading-relaxed mb-4">
              Instead of proposing a rigid schedule, KROSS drafts three distinct temporal trajectories. Click to inspect risk parameters.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
              {[
                { id: 'balanced', title: 'Balanced Plan', desc: 'Default optimized trajectory with standard work buffer slots.', accent: 'border-cyan-500/30 text-cyan-300 bg-cyan-500/5' },
                { id: 'fast', title: 'Fast Finish', desc: 'Max focus locks, compressed timeline, high intensity retention.', accent: 'border-purple-500/30 text-purple-300 bg-purple-500/5' },
                { id: 'low_stress', title: 'Low Stress', desc: 'Spread milestones, frequent rest windows, gentle intervals.', accent: 'border-emerald-500/30 text-emerald-300 bg-emerald-500/5' }
              ].map((plan) => {
                const isSelected = activePlan === plan.id;
                return (
                  <button
                    key={plan.id}
                    onClick={() => { sound.playGlass(); setActivePlan(plan.id as any); }}
                    className={`p-3 rounded-xl border flex flex-col justify-between text-left transition-all cursor-pointer h-[120px] ${
                      isSelected 
                        ? 'bg-white text-black border-white scale-[1.02] shadow-md' 
                        : `${plan.accent} hover:bg-white/[0.02]`
                    }`}
                  >
                    <span className="text-xs font-bold font-mono tracking-tight">{plan.title}</span>
                    <p className={`text-[9.5px] mt-1 leading-normal ${isSelected ? 'text-black/70' : 'text-white/50'}`}>
                      {plan.desc}
                    </p>
                    <span className={`text-[8px] font-mono font-bold mt-1.5 uppercase ${isSelected ? 'text-black/60' : 'text-white/40'}`}>
                      TRAJECTORY CHANCE: {plan.id === 'fast' ? '91%' : plan.id === 'balanced' ? '84%' : '79%'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 border-t border-white/5 pt-3.5 mt-2 bg-black/20 p-3 rounded-xl font-mono">
            <div>
              <span className="text-[8px] text-white/30 block uppercase">Expected Saved Hours</span>
              <span className="text-sm font-bold text-cyan-400">+{planModifiers.timeSaved}h saved</span>
            </div>
            <div>
              <span className="text-[8px] text-white/30 block uppercase">Risk Reduction Ratio</span>
              <span className="text-sm font-bold text-purple-400">-{planModifiers.riskReduction}% risk</span>
            </div>
            <div>
              <span className="text-[8px] text-white/30 block uppercase">Completion Increase</span>
              <span className="text-sm font-bold text-emerald-400">+{planModifiers.completionInc}%</span>
            </div>
          </div>
        </GlassSurface>

        {/* What-If Simulator */}
        <GlassSurface intensity="dark" className="lg:col-span-5 p-5 rounded-2xl border border-white/5 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center border-b border-white/5 pb-2.5 mb-3.5">
              <div className="flex items-center gap-1.5">
                <Sliders className="h-4 w-4 text-purple-400" />
                <span className="text-xs font-semibold tracking-[0.02em] text-white/95 font-display">What-If Simulator</span>
              </div>
              <span className="text-[8px] font-mono text-amber-400 font-bold">REALTIME MODEL</span>
            </div>
            <p className="text-xs text-white/60 leading-relaxed mb-4">
              Skip milestones virtually to preview down-stream consequences before taking the risk.
            </p>

            <div className="flex flex-col gap-1.5 mb-4 text-left">
              <span className="text-[8px] font-mono text-white/40 uppercase">SELECT PENDING COMMITMENT:</span>
              <select
                value={selectedWhatIfTask}
                onChange={(e) => { sound.playGlass(); setSelectedWhatIfTask(e.target.value); setSkipSimulated(false); }}
                className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white font-mono focus:outline-none"
              >
                {pendingTasks.map(t => (
                  <option key={t.id} value={t.id}>{t.title}</option>
                ))}
                {pendingTasks.length === 0 && (
                  <option value="custom-1">Study Core Layout Spacing</option>
                )}
              </select>
            </div>

            <div className="flex gap-2 mb-4">
              <button
                onClick={() => { sound.playWarning(); setSkipSimulated(true); }}
                className={`flex-1 py-2 rounded-xl font-mono text-xs font-bold uppercase transition-all cursor-pointer ${skipSimulated ? 'bg-red-500 text-white shadow-lg' : 'bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-300'}`}
              >
                Simulate Skip
              </button>
              <button
                onClick={() => { sound.playSuccess(); setSkipSimulated(false); }}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl font-mono text-xs font-bold uppercase transition-all cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-black/40 border border-white/5 text-xs font-mono">
            <span className="text-[8px] text-white/30 block uppercase tracking-widest mb-1.5">SIMULATED DOWNSTREAM REPORT</span>
            {skipSimulated ? (
              <div className="space-y-1 text-[10px]">
                <div className="flex justify-between text-red-400 font-bold">
                  <span>Timeline Risk Spike:</span>
                  <span>+18%</span>
                </div>
                <div className="flex justify-between text-red-400 font-bold">
                  <span>Extra Effort Tomorrow:</span>
                  <span>+{(activeWhatIfTaskObj.durationMinutes || 45) / 10 / 6}h</span>
                </div>
                <div className="flex justify-between text-red-400 font-bold">
                  <span>Syllabus Score Gap:</span>
                  <span>-12%</span>
                </div>
              </div>
            ) : (
              <p className="text-white/40 italic text-center py-2 text-[10px]">
                Select commitment and press Simulate.
              </p>
            )}
          </div>
        </GlassSurface>
      </div>

    </div>
  );
};
