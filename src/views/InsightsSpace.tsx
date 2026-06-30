import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import NumberFlow from '@number-flow/react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  BarChart, 
  Bar,
  LineChart,
  Line,
  RadialBarChart,
  RadialBar,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  Activity, 
  Flame, 
  Sparkles, 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  CheckCircle2, 
  Heart,
  Zap,
  Award,
  Share2,
  Download,
  Filter,
  FileText,
  Calendar,
  HardDrive,
  Mail,
  Eye,
  ShieldAlert,
  Brain,
  HelpCircle,
  RefreshCw,
  BarChart2,
  Coffee,
  AlertCircle,
  BadgeAlert,
  CheckSquare,
  Sparkle
} from 'lucide-react';
import { GlassSurface } from '../components/ZERO/GlassSurface';
import { sound } from '../components/ZERO/SoundEngine';

interface InsightsSpaceProps {
  tasks: any[];
  isRescueMode: boolean;
  completionProbability: number;
  addLog?: (text: string, type: 'info' | 'success' | 'warning' | 'neural') => void;
}

export const InsightsSpace: React.FC<InsightsSpaceProps> = ({
  tasks,
  isRescueMode,
  completionProbability,
  addLog
}) => {
  // Current Tab state inside Analytics
  const [activeTab, setActiveTab] = useState<'flow' | 'missions' | 'learning' | 'roi'>('flow');
  
  // Simulation switches (Loading, Success, Empty states)
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isExporting, setIsExporting] = useState<string | null>(null);
  const [simulatedState, setSimulatedState] = useState<'success' | 'empty_calendar' | 'empty_workspace'>('success');

  // Chart Mock Datasets
  const weeklyProductivity = [
    { day: 'Mon', score: 86, movingAvg: 83, workload: 4 },
    { day: 'Tue', score: 92, movingAvg: 85, workload: 7 },
    { day: 'Wed', score: 81, movingAvg: 84, workload: 3 },
    { day: 'Thu', score: 94, movingAvg: 87, workload: 9 },
    { day: 'Fri', score: 91, movingAvg: 88, workload: 6 },
    { day: 'Sat', score: 96, movingAvg: 90, workload: 2 },
    { day: 'Sun', score: 98, movingAvg: 91, workload: 1 }
  ];

  const missionVelocityData = [
    { name: 'Planning', count: 4, fill: '#818cf8' },
    { name: 'In Progress', count: 8, fill: '#38bdf8' },
    { name: 'Review', count: 3, fill: '#f59e0b' },
    { name: 'Completed', count: 18, fill: '#34d399' }
  ];

  const timeLeaksData = [
    { name: 'Deep Work', value: 42, color: '#22d3ee' },
    { name: 'Meetings', value: 15, color: '#818cf8' },
    { name: 'Learning', value: 23, color: '#a78bfa' },
    { name: 'Idle Contexts', value: 12, color: '#f87171' },
    { name: 'Researching', value: 8, color: '#fbbf24' }
  ];

  const recallMemoryData = [
    { day: 'Day 1', recall: 100, recommendedRecall: 100 },
    { day: 'Day 3', recall: 84, recommendedRecall: 90 },
    { day: 'Day 5', recall: 68, recommendedRecall: 85 },
    { day: 'Day 7', recall: 55, recommendedRecall: 82 },
    { day: 'Day 9', recall: 89, recommendedRecall: 88 }, // user revised on Day 8
    { day: 'Day 11', recall: 81, recommendedRecall: 85 },
    { day: 'Day 13', recall: 74, recommendedRecall: 83 },
    { day: 'Day 15', recall: 92, recommendedRecall: 90 }  // user revised on Day 14
  ];

  const workspaceStats = [
    { category: 'Drive Files Sync', value: 42, color: '#34d399' },
    { category: 'Gmail Ingests', value: 118, color: '#f87171' },
    { category: 'Calendar Maps', value: 29, color: '#60a5fa' },
    { category: 'Sheets Timetables', value: 6, color: '#fbbf24' },
    { category: 'Docs Synthesized', value: 17, color: '#a78bfa' }
  ];

  const handleRefreshIndex = () => {
    sound.playGlass();
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      sound.playSuccess();
    }, 1000);
  };

  const handleExport = (format: 'pdf' | 'csv') => {
    sound.playSuccess();
    setIsExporting(format);
    setTimeout(() => {
      setIsExporting(null);
    }, 1500);
  };

  const completedCount = tasks.filter(t => t.status === 'approved').length;
  const pendingCount = tasks.filter(t => t.status === 'pending').length;

  return (
    <div className="w-full text-white flex flex-col font-sans select-none pb-12 max-w-7xl mx-auto px-4 md:px-8">
      
      {/* HEADER WITH EXPORT CONTROLS */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 mt-4 text-left">
        <div>
          <span className="text-[10px] font-mono tracking-[0.25em] text-cyan-400 uppercase font-bold block mb-1">
            KROSS OS INTEL HUB
          </span>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-instrument font-light text-white leading-none tracking-tight">
            Systemic Analytics
          </h1>
          <p className="text-xs font-medium text-zinc-500 font-sans uppercase tracking-[0.08em] mt-2">
            Real-time cognitive metrics, time leaks, and mission velocity forecasting
          </p>
        </div>

        {/* CONTROLS */}
        <div className="flex flex-wrap items-center gap-3 relative z-20">
          {/* Simulated state picker */}
          <div className="flex items-center gap-1.5 bg-white/5 border border-white/5 rounded-2xl px-2 py-1.5">
            <span className="text-[9px] font-mono text-zinc-400 uppercase px-1">SIM STATE:</span>
            {(['success', 'empty_calendar', 'empty_workspace'] as const).map(st => (
              <button
                key={st}
                onClick={() => { sound.playWood(); setSimulatedState(st); }}
                className={`px-2 py-1 rounded-lg text-[9px] font-mono font-bold uppercase transition-all cursor-pointer ${
                  simulatedState === st 
                    ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/20' 
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                {st.replace('empty_', 'No ')}
              </button>
            ))}
          </div>

          <button 
            onClick={() => handleExport('pdf')}
            disabled={isExporting !== null}
            className="px-3.5 py-2 text-xs font-semibold bg-white/5 hover:bg-white/10 text-white rounded-xl transition-all border border-white/5 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            {isExporting === 'pdf' ? 'Compiling PDF...' : 'Export PDF'}
          </button>
          <button 
            onClick={() => handleExport('csv')}
            disabled={isExporting !== null}
            className="px-3.5 py-2 text-xs font-semibold bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 rounded-xl transition-all border border-cyan-500/20 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <FileText className="h-3.5 w-3.5" />
            {isExporting === 'csv' ? 'Dumping CSV...' : 'Export CSV'}
          </button>
          <button 
            onClick={handleRefreshIndex}
            className="px-3 py-2 text-xs bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white rounded-xl border border-white/5 cursor-pointer transition-all"
            title="Recalculate charts"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* CORE STATS SUMMARY CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <GlassSurface intensity="dark" className="p-4 rounded-2xl border border-white/5 flex flex-col justify-between text-left relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-16 bg-cyan-500/10 blur-[40px] rounded-full" />
          <div>
            <span className="text-[9px] font-mono text-zinc-500 block uppercase">Weekly Focus hours</span>
            <span className="text-3xl font-light font-mono block mt-1 text-cyan-300">
              <NumberFlow value={24.2} format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} />
              <span className="text-xs">h</span>
            </span>
          </div>
          <div className="flex items-center gap-1 mt-2 text-[10px] text-emerald-400 font-mono">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>+15.4% vs last cycle</span>
          </div>
        </GlassSurface>

        <GlassSurface intensity="dark" className="p-4 rounded-2xl border border-white/5 flex flex-col justify-between text-left relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-16 bg-purple-500/10 blur-[40px] rounded-full" />
          <div>
            <span className="text-[9px] font-mono text-zinc-500 block uppercase">AI Hours Saved</span>
            <span className="text-3xl font-light font-mono block mt-1 text-purple-300">
              <NumberFlow value={14.2} format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} />
              <span className="text-xs">h</span>
            </span>
          </div>
          <div className="flex items-center gap-1 mt-2 text-[10px] text-purple-400 font-mono">
            <Sparkles className="h-3.5 w-3.5 text-purple-400" />
            <span>96% efficiency coefficient</span>
          </div>
        </GlassSurface>

        <GlassSurface intensity="dark" className="p-4 rounded-2xl border border-white/5 flex flex-col justify-between text-left relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-16 bg-emerald-500/10 blur-[40px] rounded-full" />
          <div>
            <span className="text-[9px] font-mono text-zinc-500 block uppercase">Mission Completion Rate</span>
            <span className="text-3xl font-light font-mono block mt-1 text-emerald-300">
              <NumberFlow value={81} />
              <span className="text-xs">%</span>
            </span>
          </div>
          <div className="flex items-center gap-1 mt-2 text-[10px] text-emerald-400 font-mono">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Optimal vector pace</span>
          </div>
        </GlassSurface>

        <GlassSurface intensity="dark" className="p-4 rounded-2xl border border-white/5 flex flex-col justify-between text-left relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-16 bg-amber-500/10 blur-[40px] rounded-full" />
          <div>
            <span className="text-[9px] font-mono text-zinc-500 block uppercase">Flow Streak</span>
            <span className="text-3xl font-light font-mono block mt-1 text-amber-300 flex items-center gap-1">
              <NumberFlow value={12} /> <Flame className="h-5 w-5 fill-amber-500/20 text-amber-500" />
            </span>
          </div>
          <div className="flex items-center gap-1 mt-2 text-[10px] text-amber-400 font-mono">
            <Award className="h-3.5 w-3.5 text-amber-400" />
            <span>Deep Work Champion</span>
          </div>
        </GlassSurface>
      </div>

      {/* SUB-TABS NAVIGATION */}
      <div className="flex border-b border-white/5 mb-6 relative z-10 overflow-x-auto gap-2">
        <button
          onClick={() => { sound.playGlass(); setActiveTab('flow'); }}
          className={`pb-3.5 px-4 text-xs font-semibold uppercase tracking-widest transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'flow' ? 'border-b-2 border-cyan-400 text-cyan-300 font-bold' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Systemic Flow & Time Leaks
        </button>
        <button
          onClick={() => { sound.playGlass(); setActiveTab('missions'); }}
          className={`pb-3.5 px-4 text-xs font-semibold uppercase tracking-widest transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'missions' ? 'border-b-2 border-cyan-400 text-cyan-300 font-bold' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Missions & Forecasting
        </button>
        <button
          onClick={() => { sound.playGlass(); setActiveTab('learning'); }}
          className={`pb-3.5 px-4 text-xs font-semibold uppercase tracking-widest transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'learning' ? 'border-b-2 border-cyan-400 text-cyan-300 font-bold' : 'text-zinc-400 hover:text-white'
          }`}
        >
          Learning & Memory Curve
        </button>
        <button
          onClick={() => { sound.playGlass(); setActiveTab('roi'); }}
          className={`pb-3.5 px-4 text-xs font-semibold uppercase tracking-widest transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'roi' ? 'border-b-2 border-cyan-400 text-cyan-300 font-bold' : 'text-zinc-400 hover:text-white'
          }`}
        >
          AI ROI & Google Workspace
        </button>
      </div>

      {/* CHART & DETAILS VIEW WRAPPER */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${activeTab}-${simulatedState}-${isRefreshing}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >

          {/* SIMULATED EMPTY STATES */}
          {simulatedState === 'empty_calendar' && (
            <div className="py-16 text-center">
              <GlassSurface intensity="dark" className="max-w-md mx-auto p-8 rounded-3xl border border-white/5 flex flex-col items-center">
                <Calendar className="h-12 w-12 text-zinc-600 mb-4 animate-bounce" />
                <h3 className="text-lg font-bold text-white uppercase tracking-widest">No Google Calendar Connected</h3>
                <p className="text-xs text-zinc-400 leading-relaxed mt-2 max-w-sm">
                  We cannot extract active agendas or project deadlines. Sync with Google Calendar to unlock deadline radars, automated reschedule flows, and buffer predictions.
                </p>
                <button 
                  onClick={() => { sound.playSuccess(); setSimulatedState('success'); }}
                  className="mt-6 px-6 py-2.5 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/20 rounded-xl text-xs font-bold cursor-pointer transition-all"
                >
                  Connect Google Calendar
                </button>
              </GlassSurface>
            </div>
          )}

          {simulatedState === 'empty_workspace' && (
            <div className="py-16 text-center">
              <GlassSurface intensity="dark" className="max-w-md mx-auto p-8 rounded-3xl border border-white/5 flex flex-col items-center">
                <HardDrive className="h-12 w-12 text-zinc-600 mb-4" />
                <h3 className="text-lg font-bold text-white uppercase tracking-widest">No Google Drive Connected</h3>
                <p className="text-xs text-zinc-400 leading-relaxed mt-2 max-w-sm">
                  Upload a PDF, notes document, or sync with your Google Drive and Docs file structures to let Gemini compile recall memory flashcards and study guides automatically.
                </p>
                <button 
                  onClick={() => { sound.playSuccess(); setSimulatedState('success'); }}
                  className="mt-6 px-6 py-2.5 bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/20 rounded-xl text-xs font-bold cursor-pointer transition-all"
                >
                  Connect Google Drive & Docs
                </button>
              </GlassSurface>
            </div>
          )}

          {simulatedState === 'success' && (
            <>
              {/* TAB 1: FLOW, TIME LEAKS, WORKLOAD */}
              {activeTab === 'flow' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
                  {/* Productivity Trend Area Chart */}
                  <GlassSurface intensity="dark" className="lg:col-span-8 p-5 rounded-3xl border border-white/5 flex flex-col justify-between min-h-[380px]">
                    <div>
                      <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-4">
                        <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                          <Activity className="h-4 w-4 text-cyan-400" />
                          Systemic Flow & Productivity Scores
                        </span>
                        <span className="text-[8px] font-mono text-cyan-400 font-bold">DAILY MOVING AVERAGE</span>
                      </div>
                      
                      <div className="h-[250px] w-full text-xs font-mono">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={weeklyProductivity}>
                            <defs>
                              <linearGradient id="scoreG" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.25}/>
                                <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                              </linearGradient>
                              <linearGradient id="movingG" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#818cf8" stopOpacity={0.15}/>
                                <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <XAxis dataKey="day" stroke="rgba(255,255,255,0.2)" fontSize={9} dy={10} />
                            <YAxis stroke="rgba(255,255,255,0.2)" fontSize={9} domain={[60, 100]} dx={-5} />
                            <Tooltip contentStyle={{ backgroundColor: '#090d16', borderColor: 'rgba(255,255,255,0.1)', color: '#fff', fontSize: '10px' }} />
                            <Area type="monotone" dataKey="score" stroke="#22d3ee" fill="url(#scoreG)" strokeWidth={2.5} name="Daily Flow Score" />
                            <Area type="monotone" dataKey="movingAvg" stroke="#818cf8" fill="url(#movingG)" strokeWidth={1.5} name="7D Moving Average" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="flex gap-4 items-center justify-center text-[10px] font-mono text-zinc-500 border-t border-white/5 pt-3.5">
                      <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-cyan-400" /> Daily Flow Score (%)</span>
                      <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> 7D Moving Average (%)</span>
                    </div>
                  </GlassSurface>

                  {/* Peak Hours & Biorhythm Profile */}
                  <GlassSurface intensity="dark" className="lg:col-span-4 p-5 rounded-3xl border border-white/5 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-4">
                        <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                          <Clock className="h-4 w-4 text-indigo-400" />
                          Peak Performance Slots
                        </span>
                        <span className="text-[8px] font-mono text-indigo-400 font-bold">BIORHYTHM INDEX</span>
                      </div>

                      <div className="space-y-4 font-mono">
                        <div>
                          <div className="flex justify-between text-[10px] text-zinc-400 mb-1">
                            <span>09:00 AM - 11:30 AM (Peak Recall)</span>
                            <span className="text-cyan-300">Peak load (92%)</span>
                          </div>
                          <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-cyan-400 h-full" style={{ width: '92%' }} />
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-[10px] text-zinc-400 mb-1">
                            <span>02:00 PM - 04:30 PM (Execution)</span>
                            <span className="text-indigo-400 font-bold">High performance (84%)</span>
                          </div>
                          <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-indigo-400 h-full" style={{ width: '84%' }} />
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-[10px] text-zinc-400 mb-1">
                            <span>07:00 PM - 09:30 PM (Fading)</span>
                            <span className="text-amber-400">Moderate load (62%)</span>
                          </div>
                          <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-amber-400 h-full" style={{ width: '62%' }} />
                          </div>
                        </div>
                      </div>
                    </div>

                    <p className="text-[10px] leading-relaxed text-zinc-500 font-mono mt-4 border-t border-white/5 pt-3">
                      *KROSS identifies a severe cognitive time leak during afternoon transitions. Aligning recall decks with morning hours increased completion ratios by 18%.
                    </p>
                  </GlassSurface>

                  {/* Time Leaks Analyzer Pie Chart */}
                  <GlassSurface intensity="dark" className="lg:col-span-6 p-5 rounded-3xl border border-white/5">
                    <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-4">
                      <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                        <BadgeAlert className="h-4 w-4 text-red-400" />
                        Time Leak Analyzer
                      </span>
                      <span className="text-[8px] font-mono text-zinc-500">ACTIVE LOGS</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                      <div className="h-[180px] w-full text-xs font-mono">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={timeLeaksData}
                              cx="50%"
                              cy="50%"
                              innerRadius={45}
                              outerRadius={65}
                              paddingAngle={4}
                              dataKey="value"
                            >
                              {timeLeaksData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip contentStyle={{ backgroundColor: '#090d16', borderColor: 'rgba(255,255,255,0.1)', color: '#fff', fontSize: '10px' }} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="space-y-2 text-xs font-mono">
                        {timeLeaksData.map(item => (
                          <div key={item.name} className="flex justify-between items-center">
                            <span className="flex items-center gap-1.5 text-zinc-400">
                              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                              {item.name}
                            </span>
                            <span className="text-white font-bold">{item.value}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </GlassSurface>

                  {/* Workload Heatmap / Weekly Summary bar chart */}
                  <GlassSurface intensity="dark" className="lg:col-span-6 p-5 rounded-3xl border border-white/5">
                    <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-4">
                      <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                        <BarChart2 className="h-4 w-4 text-purple-400" />
                        Workload Index Heatmap
                      </span>
                      <span className="text-[8px] font-mono text-zinc-500">PEAK DAYS</span>
                    </div>

                    <div className="h-[180px] w-full text-xs font-mono">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={weeklyProductivity}>
                          <XAxis dataKey="day" stroke="rgba(255,255,255,0.15)" fontSize={9} />
                          <YAxis stroke="rgba(255,255,255,0.15)" fontSize={9} />
                          <Tooltip contentStyle={{ backgroundColor: '#090d16', borderColor: 'rgba(255,255,255,0.1)', color: '#fff', fontSize: '10px' }} />
                          <Bar dataKey="workload" fill="#a78bfa" radius={[4, 4, 0, 0]} name="Workload Stress Index" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </GlassSurface>
                </div>
              )}

              {/* TAB 2: MISSIONS & RISK FORECAST */}
              {activeTab === 'missions' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
                  {/* Mission Velocity & Completed vs Delayed radial */}
                  <GlassSurface intensity="dark" className="lg:col-span-7 p-5 rounded-3xl border border-white/5 flex flex-col justify-between min-h-[380px]">
                    <div>
                      <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-4">
                        <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                          <Activity className="h-4 w-4 text-cyan-400 animate-pulse" />
                          Mission Velocity (Stage Distribution)
                        </span>
                        <span className="text-[8px] font-mono text-cyan-400 font-bold">REALTIME VELOCITY</span>
                      </div>

                      <div className="h-[250px] w-full text-xs font-mono">
                        <ResponsiveContainer width="100%" height="100%">
                          <RadialBarChart 
                            cx="50%" 
                            cy="50%" 
                            innerRadius="30%" 
                            outerRadius="90%" 
                            barSize={12} 
                            data={missionVelocityData}
                          >
                            <RadialBar
                              label={{ position: 'insideStart', fill: '#fff', fontSize: 9, fontFamily: 'monospace' }}
                              background
                              dataKey="count"
                            />
                            <Tooltip contentStyle={{ backgroundColor: '#090d16', borderColor: 'rgba(255,255,255,0.1)', color: '#fff', fontSize: '10px' }} />
                          </RadialBarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-[10px] font-mono text-zinc-500 border-t border-white/5 pt-3">
                      <span>Missions Planned: 4</span>
                      <span>Missions Delayed: 3</span>
                      <span>Average completion velocity: 3.2 days</span>
                    </div>
                  </GlassSurface>

                  {/* Forecast Engine & Risk analyzer */}
                  <GlassSurface intensity="dark" className="lg:col-span-5 p-5 rounded-3xl border border-white/5 flex flex-col justify-between">
                    <div className="space-y-4">
                      <div className="flex justify-between items-center border-b border-white/5 pb-3">
                        <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                          <ShieldAlert className="h-4 w-4 text-red-400 animate-pulse" />
                          Mission Forecast Engine
                        </span>
                        <span className="text-[8px] font-mono text-red-400 font-bold">PREDICTIONS</span>
                      </div>

                      <div className="space-y-4">
                        <div className="p-3.5 bg-red-500/[0.02] border border-red-500/10 rounded-2xl">
                          <span className="text-[8px] font-mono bg-red-500/10 text-red-400 px-1.5 py-0.5 rounded border border-red-500/20 font-bold uppercase">RISK ALERT</span>
                          <h4 className="text-xs font-bold text-white mt-1.5">DBMS Normalization deadline is vulnerable</h4>
                          <p className="text-[11px] text-zinc-400 leading-normal mt-1">
                            With 4 hours left and 12 unresolved subtasks, Gemini predicts a 74% likelihood of delayed delivery unless Rescue Mode is activated immediately.
                          </p>
                        </div>

                        <div className="p-3.5 bg-cyan-500/[0.02] border border-cyan-500/10 rounded-2xl">
                          <span className="text-[8px] font-mono bg-cyan-500/10 text-cyan-300 px-1.5 py-0.5 rounded border border-cyan-500/20 font-bold uppercase">RECOMMENDED STAGE BUFFER</span>
                          <h4 className="text-xs font-bold text-white mt-1.5">Extend next Study block by 45 minutes</h4>
                          <p className="text-[11px] text-zinc-400 leading-normal mt-1">
                            Adding a 45-minute focus session buffer to morning blocks will raise success likelihood back to 96%.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/5 mt-4 text-left">
                      <button 
                        onClick={() => { sound.playSuccess(); addLog?.('Rescue Engine: Staging temporal buffer adjustments.', 'neural'); }}
                        className="w-full py-2 bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/20 rounded-xl text-xs font-bold cursor-pointer transition-all"
                      >
                        Enforce Recommended Buffer Sync
                      </button>
                    </div>
                  </GlassSurface>
                </div>
              )}

              {/* TAB 3: LEARNING & MEMORY CURVE */}
              {activeTab === 'learning' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
                  {/* Learning Retention / Forgetting Curve Chart */}
                  <GlassSurface intensity="dark" className="lg:col-span-8 p-5 rounded-3xl border border-white/5 flex flex-col justify-between min-h-[380px]">
                    <div>
                      <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-4">
                        <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                          <Brain className="h-4 w-4 text-purple-400" />
                          Forgetting & Active Recall Memory Curve
                        </span>
                        <span className="text-[8px] font-mono text-purple-400 font-bold">SPACED RECALL ACTIVE</span>
                      </div>

                      <div className="h-[250px] w-full text-xs font-mono">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={recallMemoryData}>
                            <XAxis dataKey="day" stroke="rgba(255,255,255,0.2)" fontSize={9} />
                            <YAxis stroke="rgba(255,255,255,0.2)" fontSize={9} domain={[30, 100]} />
                            <Tooltip contentStyle={{ backgroundColor: '#090d16', borderColor: 'rgba(255,255,255,0.1)', color: '#fff', fontSize: '10px' }} />
                            <Line type="monotone" dataKey="recall" stroke="#a78bfa" strokeWidth={2.5} name="User Recall Score (%)" activeDot={{ r: 6 }} />
                            <Line type="monotone" dataKey="recommendedRecall" stroke="#34d399" strokeWidth={1.5} strokeDasharray="3 3" name="Optimal Retention Target" />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="flex gap-4 items-center justify-center text-[10px] font-mono text-zinc-500 border-t border-white/5 pt-3">
                      <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-purple-400" /> Active Recall Retention %</span>
                      <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-dashed border border-emerald-400" /> Spaced Revision recommendation limits</span>
                    </div>
                  </GlassSurface>

                  {/* Learning categories accuracy & weak subjects */}
                  <GlassSurface intensity="dark" className="lg:col-span-5 p-5 rounded-3xl border border-white/5 flex flex-col justify-between text-left">
                    <div>
                      <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-3">
                        <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                          <Award className="h-4 w-4 text-amber-400" />
                          Recall Metrics & Syllabus Health
                        </span>
                        <span className="text-[8px] font-mono text-zinc-500">TOPICS LEARNED</span>
                      </div>

                      <div className="space-y-3.5 font-mono">
                        <div className="p-3 bg-white/[0.01] border border-white/5 rounded-2xl">
                          <span className="text-[8px] font-mono text-emerald-400 uppercase block font-bold">STRONGEST SUBJECT</span>
                          <h4 className="text-xs font-bold text-white mt-1">Database Relational Models</h4>
                          <p className="text-[11px] text-zinc-400 mt-0.5">94% quiz accuracy on 5 sequential attempts.</p>
                        </div>

                        <div className="p-3 bg-red-500/[0.02] border border-red-500/10 rounded-2xl">
                          <span className="text-[8px] font-mono text-red-400 uppercase block font-bold">WEAKEST SUBJECT</span>
                          <h4 className="text-xs font-bold text-white mt-1">Normal Forms (3NF, BCNF) Dependency Preservation</h4>
                          <p className="text-[11px] text-zinc-400 mt-0.5">58% recall score. Recommended 30m review flashcards.</p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-white/5 mt-4 flex items-center justify-between text-[10px] font-mono text-zinc-500">
                      <span>Study hours: 14.8h</span>
                      <span>Flashcards revised: 120</span>
                    </div>
                  </GlassSurface>
                </div>
              )}

              {/* TAB 4: AI ROI & GOOGLE WORKSPACE */}
              {activeTab === 'roi' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
                  {/* AI ROI Dashboard bar chart */}
                  <GlassSurface intensity="dark" className="lg:col-span-7 p-5 rounded-3xl border border-white/5 flex flex-col justify-between min-h-[380px]">
                    <div>
                      <div className="flex justify-between items-center border-b border-white/5 pb-3 mb-4">
                        <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                          <Sparkles className="h-4 w-4 text-amber-400 animate-pulse" />
                          Google Workspace Synced Activity Metrics
                        </span>
                        <span className="text-[8px] font-mono text-zinc-500">TOTAL QUANTITY</span>
                      </div>

                      <div className="h-[250px] w-full text-xs font-mono">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={workspaceStats}>
                            <XAxis dataKey="category" stroke="rgba(255,255,255,0.2)" fontSize={8} />
                            <YAxis stroke="rgba(255,255,255,0.2)" fontSize={9} />
                            <Tooltip contentStyle={{ backgroundColor: '#090d16', borderColor: 'rgba(255,255,255,0.1)', color: '#fff', fontSize: '10px' }} />
                            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                              {workspaceStats.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="text-[10px] text-zinc-500 text-center font-mono border-t border-white/5 pt-3">
                      *Google Workspace sync is enabled. Drive index files are analyzed securely on device by KROSS local sub-agents.
                    </div>
                  </GlassSurface>

                  {/* Executive Weekly Brief */}
                  <GlassSurface intensity="dark" className="lg:col-span-5 p-5 rounded-3xl border border-white/5 flex flex-col justify-between">
                    <div className="space-y-4">
                      <div className="flex justify-between items-center border-b border-white/5 pb-3">
                        <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                          <FileText className="h-4 w-4 text-cyan-400" />
                          Executive Weekly Brief
                        </span>
                        <span className="text-[8px] font-mono text-cyan-400 font-bold">AUTOMATED BRIEF</span>
                      </div>

                      <div className="space-y-3 font-mono text-[11px] leading-relaxed text-zinc-300">
                        <p>
                          <strong className="text-white">Achievements:</strong> Reached 100% of study goals during Monday-Tuesday high energy biorhythm windows. Saved 4.2 hours using automated flashcard compilation.
                        </p>
                        <p>
                          <strong className="text-white">Bottlenecks:</strong> Wednesday afternoon context-switching leakage resulted in 1.2 idle hours. Rescheduled review sessions overlapping the deadline.
                        </p>
                        <p>
                          <strong className="text-white">AI Accuracy score:</strong> 94% approval rating on 12 consecutive agent schedule optimizations.
                        </p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/5 mt-4">
                      <button 
                        onClick={() => { sound.playSuccess(); addLog?.('Brief shared with workspace network.', 'success'); }}
                        className="w-full py-2 bg-cyan-500/15 border border-cyan-500/20 hover:bg-cyan-500/25 text-cyan-300 rounded-xl text-xs font-semibold cursor-pointer transition-all"
                      >
                        Share Brief Report
                      </button>
                    </div>
                  </GlassSurface>
                </div>
              )}
            </>
          )}

        </motion.div>
      </AnimatePresence>

    </div>
  );
};
