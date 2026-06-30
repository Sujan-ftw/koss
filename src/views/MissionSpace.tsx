import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Sparkle, 
  ArrowUpRight, 
  Brain,
  Calendar,
  Mail,
  HardDrive,
  FileText,
  Database,
  Zap,
  Bell,
  Mic,
  Plus,
  ShieldAlert,
  Sparkles,
  Upload,
  Check,
  CheckSquare,
  CheckCircle2,
  Clock,
  Loader2
} from 'lucide-react';
import { GlassSurface } from '../components/ZERO/GlassSurface';
import { sound } from '../components/ZERO/SoundEngine';
import { getAccessToken } from '../lib/firebase';
import { AIOrchestrator, AgentProgressStep } from '../lib/AIOrchestrator';
import { DeadlineCockpit } from './DeadlineCockpit';
import { usePersonalization } from '../lib/usePersonalization';

interface MissionSpaceProps {
  isRescueMode: boolean;
  onStateChange: (state: 'white' | 'cyan' | 'blue' | 'violet' | 'emerald' | 'red') => void;
  onSpaceChange: (space: 'mission' | 'intelligence' | 'study' | 'memory' | 'action' | 'system' | 'workspace') => void;
  cognitiveState: string;
  tasks: any[];
  setTasks: React.Dispatch<React.SetStateAction<any[]>>;
  addLog: (text: string, type: 'info' | 'success' | 'warning' | 'neural') => void;
  setWorkspaceFiles: React.Dispatch<React.SetStateAction<any[]>>;
  completionProbability: number;
  focusTimeRemaining: string;
  riskLevel: 'MINIMAL' | 'ELEVATED' | 'CRITICAL';
  activeConflictsCount: number;
  setIngestedQuiz: React.Dispatch<React.SetStateAction<any[]>>;
  setIngestedFlashcards: React.Dispatch<React.SetStateAction<any[]>>;
  setIngestedGraphNodes: React.Dispatch<React.SetStateAction<any[]>>;
  setIngestedGraphLinks: React.Dispatch<React.SetStateAction<any[]>>;
  setIngestedMemories: React.Dispatch<React.SetStateAction<any[]>>;
  dailyReport: any | null;
  setDailyReport: React.Dispatch<React.SetStateAction<any | null>>;
  activeUser?: { email: string; username: string; firstName?: string; fullName?: string; isGuest?: boolean; photoURL?: string } | null;
}

export const MissionSpace: React.FC<MissionSpaceProps> = ({
  isRescueMode,
  onStateChange,
  onSpaceChange,
  cognitiveState,
  tasks,
  setTasks,
  addLog,
  setWorkspaceFiles,
  completionProbability,
  focusTimeRemaining,
  riskLevel,
  activeConflictsCount,
  setIngestedQuiz,
  setIngestedFlashcards,
  setIngestedGraphNodes,
  setIngestedGraphLinks,
  setIngestedMemories,
  dailyReport,
  setDailyReport,
  activeUser
}) => {
  const triggerCollaboration = () => {
    sound.playSuccess();
    onSpaceChange('action');
  };

  const [ingestState, setIngestState] = useState<'idle' | 'loaded' | 'parsing' | 'review' | 'complete'>('idle');
  const [activeMainTab, setActiveMainTab] = useState<'control' | 'cockpit'>('control');
  const [ingestProgress, setIngestProgress] = useState(0);
  const [activeStepIndex, setActiveStepIndex] = useState(-1);
  const [loadedFile, setLoadedFile] = useState<{ name: string; size: string; text: string } | null>(null);
  const [parsedResult, setParsedResult] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'tasks' | 'calendar' | 'doc' | 'email'>('tasks');
  const [isExecuting, setIsExecuting] = useState(false);
  const [orchestratedSteps, setOrchestratedSteps] = useState<AgentProgressStep[]>([]);

  // Google Sheets import state variables
  const [ingestMode, setIngestMode] = useState<'file' | 'sheet'>('file');
  const [spreadsheetId, setSpreadsheetId] = useState('');
  const [sheetRange, setSheetRange] = useState('Sheet1!A1:E100');
  const [sheetsError, setSheetsError] = useState<string | null>(null);
  const [isSheetsLoading, setIsSheetsLoading] = useState(false);

  const personalization = usePersonalization(activeUser || null);

  const handleImportFromSheets = async () => {
    // If spreadsheet ID is not set, use the demo spreadsheet ID
    const sId = spreadsheetId.trim() || '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms';
    if (!spreadsheetId.trim()) {
      setSpreadsheetId('1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms');
    }

    setIsSheetsLoading(true);
    setSheetsError(null);
    sound.playWarning();
    setIngestState('parsing');
    setIngestProgress(0);
    setActiveStepIndex(0);

    let serverData: any = null;
    let apiError: string | null = null;
    const token = await getAccessToken();

    try {
      const res = await fetch('/api/sheets/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          spreadsheetId: sId,
          range: sheetRange.trim()
        })
      });

      if (!res.ok) {
        const errObj = await res.json().catch(() => ({}));
        throw new Error(errObj.error || `HTTP ${res.status}`);
      }
      serverData = await res.json();
    } catch (err: any) {
      console.error("Failed to import Google Sheets:", err);
      apiError = err.message || "Failed to connect to Google Sheets API.";
    }

    let currentProg = 0;
    const interval = setInterval(() => {
      currentProg += 12.5;
      const stepIdx = Math.min(7, Math.floor(currentProg / 12.5));
      setIngestProgress(currentProg);
      setActiveStepIndex(stepIdx);
      sound.playGlass();

      if (currentProg >= 100) {
        clearInterval(interval);
        setIsSheetsLoading(false);
        if (apiError) {
          setSheetsError(apiError);
          setIngestState('idle');
          addLog(`Google Sheets Sync Error: ${apiError}`, 'warning');
          sound.playWarning();
          return;
        }

        if (serverData) {
          setParsedResult({
            confidenceMetadata: serverData.confidenceMetadata || { score: 94, evidenceSources: ["Google Sheets Integration"], risksRemaining: 0 },
            tasks: serverData.tasks || [],
            calendar: serverData.calendar || [],
            docDraft: serverData.docDraft || null,
            emailDraft: serverData.emailDraft || null
          });
          setIngestState('review');
          addLog(`KROSS OS: Google Sheet database successfully synchronized and parsed. ${serverData.tasks?.length || 0} tasks staging.`, 'neural');
        } else {
          setSheetsError("Parsed result was empty.");
          setIngestState('idle');
          sound.playWarning();
        }
      }
    }, 450);
  };

  const ingestionSteps = [
    { title: "Parsing Text & Metadata", desc: "Extracting assignment structures and grading criteria..." },
    { title: "Constructing Work Breakdown", desc: "Compiling checklists and critical path milestones..." },
    { title: "Optimizing Focus Calendar", desc: "Auto-scheduling focus slots avoiding meeting overlaps..." },
    { title: "Calibrating Focus Budget", desc: "Setting 45m Pomodoro intervals with structured breaks..." },
    { title: "Drafting Google Docs Outline", desc: "Creating blank spec and task-list outline in Workspace..." },
    { title: "Gmail Draft Compromise", desc: "Auto-authoring concession drafts to resolve active client delays..." },
    { title: "Recalculating Success Prob.", desc: "Recalculating task Completion Probability (Now: 94%)..." },
    { title: "Workspace Sync Completed", desc: "All system parameters synced and running autonomously!" }
  ];

  const handleSheetsImport = async () => {
    if (!spreadsheetId.trim()) {
      setSheetsError('Please provide a valid Spreadsheet ID.');
      return;
    }
    setSheetsError(null);
    sound.playWarning();
    setIngestState('parsing');
    setIngestProgress(0);
    setActiveStepIndex(0);

    let serverData: any = null;
    let apiError: string | null = null;
    const token = await getAccessToken();

    const apiPromise = fetch('/api/sheets/import', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      },
      body: JSON.stringify({
        spreadsheetId: spreadsheetId.trim(),
        range: sheetRange.trim()
      })
    })
    .then(async (res) => {
      if (!res.ok) {
        const errObj = await res.json().catch(() => ({}));
        throw new Error(errObj.error || `HTTP ${res.status}`);
      }
      return res.json();
    })
    .then(data => {
      serverData = data;
    })
    .catch(err => {
      console.error("Failed to import Google Sheets:", err);
      apiError = err.message || "Failed to connect to Google Sheets API. Ensure you have authenticated with the correct scopes.";
    });

    let currentProg = 0;
    const interval = setInterval(() => {
      currentProg += 12.5;
      const stepIdx = Math.min(7, Math.floor(currentProg / 12.5));
      setIngestProgress(currentProg);
      setActiveStepIndex(stepIdx);
      sound.playGlass();

      if (currentProg >= 100) {
        clearInterval(interval);
        Promise.all([apiPromise]).then(() => {
          if (apiError) {
            setSheetsError(apiError);
            setIngestState('idle');
            addLog(`Google Sheets Sync Error: ${apiError}`, 'warning');
            sound.playWarning();
            return;
          }

          if (serverData) {
            setParsedResult({
              confidenceMetadata: serverData.confidenceMetadata || { score: 94, evidenceSources: ["Google Sheets Integration"], risksRemaining: 0 },
              tasks: serverData.tasks || [],
              calendar: serverData.calendar || [],
              docDraft: serverData.docDraft || null,
              emailDraft: serverData.emailDraft || null
            });
            setIngestState('review');
            addLog(`KROSS OS: Google Sheet database successfully synchronized and parsed. ${serverData.tasks?.length || 0} tasks staging.`, 'neural');
          } else {
            setSheetsError("Parsed result was empty or malformed.");
            setIngestState('idle');
            sound.playWarning();
          }
        });
      }
    }, 450);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const processSelectedFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = (event.target?.result as string) || "";
      setLoadedFile({
        name: file.name,
        size: (file.size / 1024).toFixed(1) + " KB",
        text
      });
      setIngestState('loaded');
      sound.playSuccess();
    };
    reader.readAsText(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const handleStartIngest = async () => {
    if (!loadedFile) return;
    
    sound.playWarning();
    setIngestState('parsing');
    setIngestProgress(0);

    const success = await AIOrchestrator.processDocument(
      loadedFile.name,
      loadedFile.text,
      {
        setTasks,
        setWorkspaceFiles,
        setIngestedQuiz,
        setIngestedFlashcards,
        setIngestedGraphNodes,
        setIngestedGraphLinks,
        setIngestedMemories,
        setDailyReport,
        onStateChange,
        addLog
      },
      (steps) => {
        setOrchestratedSteps(steps);
        // Calculate dynamic overall progress percentage based on completed/running steps
        const total = steps.length;
        const completedCount = steps.filter(s => s.status === 'completed').length;
        const runningCount = steps.filter(s => s.status === 'running').length;
        const progress = ((completedCount + (runningCount * 0.5)) / total) * 100;
        setIngestProgress(progress);
      }
    );

    if (success) {
      setIngestState('complete');
    } else {
      setIngestState('idle');
    }
  };

  const handleApproveAndExecute = async () => {
    if (!parsedResult) return;
    setIsExecuting(true);
    sound.playWarning();

    try {
      const token = await getAccessToken();
      const res = await fetch('/api/execute-flow', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify(parsedResult)
      });
      await res.json();

      const formattedTasks = parsedResult.tasks.map((t: any, index: number) => ({
        id: `gemini-task-${Date.now()}-${index}`,
        category: t.urgency === 'critical' ? 'contract' : 'regulatory',
        title: t.title,
        source: loadedFile?.name || "Ingested Brief",
        urgency: t.urgency,
        previewText: t.previewText,
        status: 'pending',
        cvv: String(100 + index),
        deadlineMinutes: 90 + index * 15,
        importance: t.importance,
        dependenciesCount: 1,
        durationMinutes: t.durationMinutes || 30,
        riskFactor: 5,
        conflictDetected: false,
        taskContext: t.taskContext || "Autonomous Plan"
      }));

      setTasks(prev => [...formattedTasks, ...prev]);

      if (parsedResult.docDraft) {
        setWorkspaceFiles(prev => [
          { 
            name: `${parsedResult.docDraft.title.replace(/\s+/g, '_').toLowerCase()}.gdoc`, 
            size: '18 KB', 
            type: 'docx', 
            nodes: 6 
          },
          ...prev
        ]);
      }

      // Commit AI elements to other workspaces
      if (parsedResult.quiz) {
        setIngestedQuiz(parsedResult.quiz);
      }
      if (parsedResult.flashcards) {
        setIngestedFlashcards(parsedResult.flashcards);
      }
      if (parsedResult.knowledgeGraphNodes) {
        setIngestedGraphNodes(parsedResult.knowledgeGraphNodes);
      }
      if (parsedResult.knowledgeGraphLinks) {
        setIngestedGraphLinks(parsedResult.knowledgeGraphLinks);
      }
      if (parsedResult.systemMemory) {
        setIngestedMemories(parsedResult.systemMemory);
      }

      addLog(`KROSS OS: Approved and synchronized autonomous schedule actions.`, 'success');
      addLog(`Calendar Agent: Added scheduled block: "${parsedResult.calendar[0]?.title || 'Study slot'}"`, 'success');
      addLog(`Document Agent: Synthesized custom workspace document draft.`, 'success');
      addLog(`Communication Agent: Saved pending Gmail draft.`, 'success');
      
      if (parsedResult.quiz && parsedResult.quiz.length > 0) {
        addLog(`Active Recall Agent: Extracted structured study quizzes & flashcards from document.`, 'neural');
      }
      if (parsedResult.knowledgeGraphNodes && parsedResult.knowledgeGraphNodes.length > 0) {
        addLog(`Semantic Graph Agent: Ingested semantic node updates to Knowledge Graph.`, 'neural');
      }

      setIngestState('complete');
      onStateChange('emerald');
      setTimeout(() => {
        onStateChange(isRescueMode ? 'red' : 'cyan');
      }, 1500);

    } catch (err) {
      console.error("Execute flow failed:", err);
    } finally {
      setIsExecuting(false);
    }
  };

  // Pre-configured Lucide icon dictionary for mapping
  const iconMap: Record<string, any> = {
    Brain,
    Calendar,
    Mail,
    HardDrive,
    FileText,
    Database,
    Zap,
    Bell
  };

  const row1Icons = ['Brain', 'Calendar', 'Mail', 'HardDrive', 'Brain', 'Calendar', 'Mail', 'HardDrive'];
  const row2Icons = ['FileText', 'Database', 'Zap', 'Bell', 'FileText', 'Database', 'Zap', 'Bell'];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className={`w-full text-white flex flex-col font-sans select-none ${
        isRescueMode ? 'text-red-100 bg-red-950/25' : 'bg-transparent'
      }`}
    >
      {/* Top Header Row */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8 mt-2">
        <div className="max-w-4xl w-full">
          <motion.h1 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-[42px] leading-[1.2] font-instrument font-light text-white italic tracking-wide"
          >
            {personalization.rawGreeting}, <span className="font-sans font-bold text-cyan-300 not-italic tracking-tight">{personalization.name}</span>.
          </motion.h1>
          
          {/* Quick Stats Grid Under Hero */}
          <motion.div 
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="flex flex-wrap gap-x-6 gap-y-2.5 mt-4 text-[11px] font-mono text-white/50 border-b border-white/5 pb-4"
          >
            <div className="flex items-center gap-1.5">
              <span className="text-white/30 font-medium">ACTIVE MISSION:</span>
              <span className="text-cyan-300 font-bold uppercase">Q2 Core System Audit</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-white/30 font-medium">MISSION STATUS:</span>
              <span className={`font-bold uppercase ${isRescueMode ? 'text-red-400 animate-pulse' : 'text-emerald-400'}`}>
                {isRescueMode ? 'CRITICAL RECOVERY' : 'IN PROGRESS'}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-white/30 font-medium">COMPLETION PROBABILITY:</span>
              <span className="text-white font-bold">{completionProbability}%</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-white/30 font-medium">COGNITIVE STATE:</span>
              <span className="text-pink-400 font-bold uppercase">{isRescueMode ? 'Rescue Focus' : cognitiveState === 'violet' ? 'Deep Focus' : cognitiveState === 'emerald' ? 'Response Ready' : 'Balanced Flow'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-white/30 font-medium">RISK LEVEL:</span>
              <span className={`font-bold uppercase ${riskLevel === 'CRITICAL' ? 'text-red-400 animate-pulse' : riskLevel === 'ELEVATED' ? 'text-amber-400' : 'text-emerald-400'}`}>
                {riskLevel}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-white/30 font-medium">EST. AVAILABLE FOCUS TIME:</span>
              <span className="text-amber-300 font-bold uppercase">{focusTimeRemaining}</span>
            </div>
          </motion.div>

          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className={`text-sm md:text-[15px] leading-[1.65] mt-4 ${
              isRescueMode ? 'text-red-200/70' : 'text-white/75'
            }`}
          >
            <strong className="text-white font-medium">Next Best Action:</strong> Finalize Firebase Security rules deployment. KROSS is continuously monitoring active scheduling conflicts, predicting risk thresholds, and automatically allocating target objectives to optimize focus efficiency.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto shrink-0 self-stretch lg:self-center justify-start lg:justify-end"
        >
          {isRescueMode && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/20 border border-red-500/30 text-red-400 font-mono text-[10px] uppercase animate-pulse">
              ● Rescue Mode Active
            </div>
          )}
          
          <GlassSurface
            intensity={isRescueMode ? 'red' : 'normal'}
            clickSound="warning"
            onClick={handleImportFromSheets}
            disabled={isSheetsLoading}
            className={`rounded-full px-6 py-3 text-sm font-semibold hover:scale-[1.03] active:scale-[0.97] transition-all duration-300 w-full lg:w-auto text-center cursor-pointer select-none shadow-md hover:shadow-cyan-500/10 border border-white/5 bg-white/5 text-white flex items-center justify-center gap-2 ${isSheetsLoading ? 'opacity-70 pointer-events-none' : ''}`}
          >
            {isSheetsLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-cyan-400" />
                <span>Importing...</span>
              </>
            ) : (
              <>
                <Database className="h-4 w-4 text-cyan-400" />
                <span>Import from Sheets</span>
              </>
            )}
          </GlassSurface>

          <GlassSurface
            intensity={isRescueMode ? 'red' : 'normal'}
            clickSound="success"
            onClick={triggerCollaboration}
            className="rounded-full px-6 py-3 text-sm font-semibold hover:scale-[1.03] active:scale-[0.97] transition-all duration-300 w-full lg:w-auto text-center cursor-pointer select-none shadow-md hover:shadow-cyan-500/10 border border-white/5 bg-white/5 text-white"
          >
            {isRescueMode ? 'Initiate Emergency Protocol' : 'Launch New Mission'}
          </GlassSurface>
        </motion.div>
      </div>

      {/* Space Tab Selector */}
      <div className="flex bg-white/5 p-1 rounded-2xl border border-white/5 max-w-md mb-6 relative z-20">
        <button 
          onClick={() => { sound.playGlass(); setActiveMainTab('control'); }}
          className={`flex-1 py-3 text-xs font-mono font-bold uppercase rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${activeMainTab === 'control' ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/20' : 'text-white/40 hover:text-white/70 hover:bg-white/[0.02]'}`}
        >
          <span>Mission Control</span>
        </button>
        <button 
          onClick={() => { sound.playGlass(); setActiveMainTab('cockpit'); }}
          className={`flex-1 py-3 text-xs font-mono font-bold uppercase rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${activeMainTab === 'cockpit' ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 animate-pulse' : 'text-white/40 hover:text-white/70 hover:bg-white/[0.02]'}`}
        >
          <span>Deadline Cockpit</span>
          <span className="text-[8px] bg-cyan-400 text-black font-black px-1.5 py-0.5 rounded-full leading-none scale-90">20+</span>
        </button>
      </div>

      {activeMainTab === 'control' ? (
        <>
          {/* Grid Layout (3 columns on lg, 2 on md, 1 on mobile) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5 flex-1 pb-10">
        
        {/* COLUMN 1 - AI Execution Timeline Card */}
        <GlassSurface
          intensity={isRescueMode ? 'red' : 'dark'}
          className="rounded-2xl relative min-h-[350px] lg:h-[480px] p-6 flex flex-col justify-between overflow-hidden group"
          hoverSound="air"
        >
          {/* Video Background */}
          <video
            autoPlay
            loop
            muted
            playsInline
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover z-0 opacity-40 group-hover:opacity-60 transition-opacity duration-700"
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260507_150203_44a5bd32-516a-47ce-a077-8acbf9aa8991.mp4"
          />

          {/* Top Section */}
          <div className="relative z-10 flex items-center justify-center gap-2 w-full">
            <Sparkle className="h-3 w-3 stroke-[1.5] text-white/70 animate-pulse" />
            <span className="text-xs font-semibold tracking-[0.02em] text-white/90 font-display">
              Execution Plan
            </span>
            <Sparkle className="h-3 w-3 stroke-[1.5] text-white/70 animate-pulse" />
          </div>

          {/* Middle Ambient Prompt */}
          <div className="relative z-10 flex flex-col items-center justify-center text-center px-4 my-auto opacity-0 group-hover:opacity-100 transition-opacity duration-500">
            <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest mb-1">Autonomous Sync</span>
            <p className="text-xs text-white/70 max-w-xs">KROSS operates continuously through full cycles to observe, understand, predict, plan, execute, verify, and learn.</p>
          </div>

          {/* Bottom Career Timeline replaced with AI Execution Timeline */}
          <div className="relative z-10 w-full bg-black/60 backdrop-blur-md rounded-xl p-4 border border-white/5">
            <div className="grid grid-cols-[auto_auto_1fr_auto] gap-x-3 gap-y-3 items-center text-xs text-white/90 font-sans">
              
              {/* Stage 1 */}
              <span className="font-mono text-cyan-400">STAGE 01</span>
              <Sparkle className="h-3 w-3 text-emerald-400 animate-pulse" />
              <span className="font-medium">Observe & Understand</span>
              <span className="text-emerald-400 font-mono text-[10px]">100% DONE</span>

              {/* Separator line */}
              <div className="col-span-4 h-[1px] bg-white/10" />

              {/* Stage 2 */}
              <span className="font-mono text-white/60">STAGE 02</span>
              <Sparkle className="h-3 w-3 text-cyan-400 animate-spin" style={{ animationDuration: '3s' }} />
              <span className="font-medium">Predict & Plan</span>
              <span className="text-cyan-400 font-mono text-[10px] animate-pulse">88% ACTIVE</span>

              {/* Separator line */}
              <div className="col-span-4 h-[1px] bg-white/10" />

              {/* Stage 3 */}
              <span className="font-mono text-white/60">STAGE 03</span>
              <Sparkle className="h-3 w-3 text-white/30" />
              <span className="font-medium">Execute, Verify & Learn</span>
              <span className="text-white/40 font-mono text-[10px]">QUEUED</span>
            </div>
          </div>
        </GlassSurface>

        {/* COLUMN 2 - Client Voice & Metric */}
        <div className="grid grid-rows-[auto_1fr] gap-4 md:gap-5 h-full">
          
          {/* Top - Cognitive Assessment Quote Card */}
          <GlassSurface
            intensity={isRescueMode ? 'red' : 'normal'}
            hasNoise={true}
            className="rounded-2xl p-5 md:p-6 flex flex-col justify-between"
            hoverSound="wood"
          >
            <div className="flex items-center gap-2 mb-4 justify-start">
              <Sparkle className="h-3 w-3 stroke-[1.5] text-white/70" />
              <span className="text-xs font-semibold tracking-[0.02em] text-white/90 font-display">
                Cognitive Assessment
              </span>
            </div>

            <p className="text-[13px] sm:text-[13.5px] leading-[1.6] text-white/95 font-sans">
              "You have {tasks.filter(t => t.status === 'pending').length} core commitments remaining. {tasks.filter(t => t.status === 'pending' && t.urgency === 'high').length + tasks.filter(t => t.status === 'pending' && t.urgency === 'critical').length} high-priority deadlines approaching. {activeConflictsCount} active scheduling conflict{activeConflictsCount === 1 ? ' is' : 's are'} detected. Current success probability is calculated at {completionProbability}%. {isRescueMode ? 'Emergency Recovery Protocol is fully active.' : 'Continuous predictive tracking is active.'}"
            </p>

            <div className="mt-4 pt-3 border-t border-white/5 flex flex-row justify-between items-center text-xs">
              <div>
                <strong className="text-white">Cognitive Core Engine</strong>
                <span className="text-white/60"> — KROSS OS v1.0</span>
              </div>
              <span className="font-mono text-[10px] text-cyan-400 animate-pulse">AUTONOMOUS</span>
            </div>
          </GlassSurface>

          {/* Bottom - 94% Metric Card */}
          <GlassSurface
            intensity={isRescueMode ? 'red' : 'dark'}
            className="rounded-2xl relative p-6 flex flex-col justify-between overflow-hidden group"
            hoverSound="glass"
          >
            {/* Video Background */}
            <video
              autoPlay
              loop
              muted
              playsInline
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover z-0 opacity-40 group-hover:opacity-55 transition-opacity duration-700"
              src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260507_154543_d5b83fc1-9cea-44f3-b5e8-8f325935211a.mp4"
            />

            <div className="relative z-10 flex items-center justify-center gap-2">
              <Sparkle className="h-3 w-3 stroke-[1.5] text-white/70" />
              <span className="text-xs font-semibold tracking-[0.02em] text-white/90 font-display">
                Mission Confidence
              </span>
            </div>

            <div className="relative z-10 flex flex-col items-center justify-center text-center my-auto">
              <span className="text-5xl sm:text-6xl md:text-7xl lg:text-[88px] font-light tracking-tight drop-shadow-lg text-white select-none">
                {completionProbability}%
              </span>
            </div>

            <div className="relative z-10 text-center text-white/85 text-xs font-sans">
              Completion Probability (AI continuously recalculates this value)
            </div>
          </GlassSurface>
        </div>

        {/* COLUMN 3 - Connected Intelligence & Quick Command Center */}
        <div className="grid grid-rows-[auto_1fr] gap-4 md:gap-5 h-full">
          
          {/* Top - Connected Intelligence / Mission Brief Ingestor */}
          <GlassSurface
            intensity={isRescueMode ? 'red' : ingestState === 'complete' ? 'emerald' : ingestState === 'parsing' ? 'cyan' : 'dark'}
            className="rounded-2xl relative p-5 md:p-6 flex flex-col justify-between overflow-hidden min-h-[360px]"
            hoverSound="air"
          >
            {/* Background Video */}
            <video
              autoPlay
              loop
              muted
              playsInline
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover z-0 opacity-15"
              src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260507_153148_d7a3e1dd-e5d0-4ce6-8306-00d7522ecc44.mp4"
            />

            <div className="relative z-10 flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-cyan-400 animate-pulse" />
                <span className="text-xs font-semibold tracking-[0.02em] text-white/90 font-display">
                  Mission Brief Ingestor
                </span>
              </div>
              <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-cyan-400 font-bold">LIVE COMMAND CENTER</span>
            </div>

            <div className="relative z-10 flex-1 flex flex-col justify-center my-3">
              {/* Hidden input file */}
              <input 
                type="file" 
                id="brief-uploader" 
                className="hidden" 
                accept=".txt,.md,.json,.pdf,.docx" 
                onChange={handleFileChange} 
              />

              {ingestState === 'idle' && (
                <div className="flex flex-col gap-3 min-h-[220px]">
                  {/* Tab Selectors */}
                  <div className="flex bg-white/5 p-1 rounded-lg border border-white/5">
                    <button 
                      onClick={() => { sound.playGlass(); setIngestMode('file'); setSheetsError(null); }}
                      className={`flex-1 py-1 text-[9px] font-mono font-bold uppercase rounded-md transition-all cursor-pointer ${ingestMode === 'file' ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/20' : 'text-white/40 hover:text-white/70'}`}
                    >
                      File Ingest
                    </button>
                    <button 
                      onClick={() => { sound.playGlass(); setIngestMode('sheet'); setSheetsError(null); }}
                      className={`flex-1 py-1 text-[9px] font-mono font-bold uppercase rounded-md transition-all cursor-pointer ${ingestMode === 'sheet' ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/20' : 'text-white/40 hover:text-white/70'}`}
                    >
                      Google Sheets
                    </button>
                  </div>

                  {ingestMode === 'file' ? (
                    <div 
                      onDragOver={handleDragOver}
                      onDrop={handleDrop}
                      className="group/drop border border-dashed border-white/10 hover:border-cyan-400/30 rounded-xl p-5 text-center bg-white/[0.01] hover:bg-cyan-500/[0.02] cursor-pointer transition-all duration-300 flex flex-col items-center justify-center flex-1"
                    >
                      <div onClick={() => document.getElementById('brief-uploader')?.click()} className="w-full flex flex-col items-center">
                        <Upload className="h-8 w-8 text-white/30 group-hover/drop:text-cyan-400 mb-2.5 transition-colors animate-bounce" />
                        <div className="text-[12px] text-white/80 font-bold font-mono">Drag & Drop Brief Here</div>
                        <div className="text-[9px] text-white/40 mt-1 font-sans">Supports TXT, MD, DOCX, or PDF files</div>
                      </div>
                      <div className="h-[1px] w-1/2 bg-white/10 my-3" />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setLoadedFile({
                            name: 'academic_briefing_v2.pdf',
                            size: '1.4 MB',
                            text: 'PROJECT ASSIGNMENT SYLLABUS: Final Course Examination Study Guide.\nRequired to master: Layout grid mechanics, spatial Golden ratio spacing (1.59 ratio), active recall flashcards, and server-side model telemetry structures. Overlapping London Brand Synod with Ember Review Session must be resolved to safeguard attention budget.'
                          });
                          setIngestState('loaded');
                          sound.playSuccess();
                        }}
                        className="text-[9px] text-cyan-300 hover:text-cyan-200 font-mono underline transition-all"
                      >
                        Or Load Sample Academic Briefing
                      </button>
                    </div>
                  ) : (
                    <div className="border border-white/5 rounded-xl p-4 bg-white/[0.01] flex flex-col gap-3 flex-1 justify-center">
                      <div className="flex flex-col gap-1.5 text-left">
                        <label className="text-[9px] font-mono font-bold text-white/50 uppercase tracking-wider">Spreadsheet ID</label>
                        <input 
                          type="text" 
                          value={spreadsheetId}
                          onChange={(e) => setSpreadsheetId(e.target.value)}
                          placeholder="e.g., 1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs..."
                          className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-[10px] text-white font-mono placeholder:text-white/20 focus:outline-none focus:border-cyan-500/40"
                        />
                      </div>
                      
                      <div className="flex flex-col gap-1.5 text-left">
                        <label className="text-[9px] font-mono font-bold text-white/50 uppercase tracking-wider">Sheet Range (Optional)</label>
                        <input 
                          type="text" 
                          value={sheetRange}
                          onChange={(e) => setSheetRange(e.target.value)}
                          placeholder="e.g., Sheet1!A1:E100"
                          className="w-full bg-black/40 border border-white/10 rounded-lg p-2 text-[10px] text-white font-mono placeholder:text-white/20 focus:outline-none focus:border-cyan-500/40"
                        />
                      </div>

                      {sheetsError && (
                        <div className="text-[8px] text-red-400 font-mono bg-red-500/10 border border-red-500/20 p-2 rounded-lg text-left leading-tight">
                          ⚠ {sheetsError}
                        </div>
                      )}

                      <button
                        onClick={handleSheetsImport}
                        className="w-full py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-[9px] uppercase tracking-wider shadow-lg shadow-cyan-500/10 transition-all cursor-pointer"
                      >
                        Import Sheet Task List
                      </button>

                      <button
                        onClick={() => {
                          sound.playGlass();
                          setSpreadsheetId('1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms');
                          setSheetRange('Sheet1!A1:C5');
                          setSheetsError(null);
                        }}
                        className="text-[8px] text-cyan-300 hover:text-cyan-200 font-mono underline transition-all text-center self-center"
                      >
                        Load Demo Sheet ID
                      </button>
                    </div>
                  )}
                </div>
              )}

              {ingestState === 'loaded' && loadedFile && (
                <div className="flex flex-col gap-3 p-4 rounded-xl border border-white/5 bg-white/[0.01] min-h-[220px] justify-between">
                  <div className="font-mono text-left">
                    <span className="text-[8px] text-white/40 block">STAGED BRIEF DOCUMENT</span>
                    <span className="text-[11px] text-white/90 font-bold break-all mt-0.5 block">{loadedFile.name}</span>
                    <span className="text-[9px] text-cyan-400 mt-1 block">{loadedFile.size}</span>
                    
                    <div className="p-2 bg-black/40 rounded border border-white/5 mt-3 max-h-[80px] overflow-y-auto text-[9px] text-white/50 leading-relaxed font-sans">
                      {loadedFile.text.slice(0, 150)}...
                    </div>
                  </div>

                  <div className="flex gap-2 font-mono">
                    <button
                      onClick={() => {
                        sound.playGlass();
                        setLoadedFile(null);
                        setIngestState('idle');
                      }}
                      className="py-1.5 px-3 rounded-lg border border-white/10 text-white/60 hover:bg-white/5 text-[9px] font-bold uppercase transition-all cursor-pointer"
                    >
                      Clear
                    </button>
                    <button
                      onClick={handleStartIngest}
                      className="flex-1 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-[9px] uppercase tracking-wider shadow-lg shadow-cyan-500/10 transition-all cursor-pointer"
                    >
                      Commission KROSS Engine
                    </button>
                  </div>
                </div>
              )}

              {ingestState === 'parsing' && (
                <div className="flex flex-col gap-3 font-mono text-left min-h-[320px]">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-cyan-400 animate-pulse tracking-wider font-bold">KROSS NUCLEUS: DYNAMIC WORKSPACE ALIGNMENT RUNNING</span>
                    <span className="text-white font-bold">{Math.round(ingestProgress)}%</span>
                  </div>
                  
                  {/* Dynamic Progress Bar */}
                  <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-cyan-400 via-blue-500 to-emerald-400 transition-all duration-300"
                      style={{ width: `${ingestProgress}%` }}
                    />
                  </div>

                  {/* Glassy Live 'Agent-in-Progress' list */}
                  <div className="flex flex-col gap-2 mt-2">
                    {orchestratedSteps.length > 0 ? (
                      orchestratedSteps.map((step, idx) => {
                        const isRunning = step.status === 'running';
                        const isCompleted = step.status === 'completed';
                        const isFailed = step.status === 'failed';

                        return (
                          <div 
                            key={step.id} 
                            className={`p-2.5 rounded-xl border transition-all duration-300 flex gap-2.5 items-start ${
                              isRunning 
                                ? 'bg-cyan-500/10 border-cyan-500/30 shadow-lg shadow-cyan-500/5' 
                                : isCompleted 
                                ? 'bg-emerald-500/5 border-emerald-500/20 opacity-80' 
                                : isFailed
                                ? 'bg-red-500/10 border-red-500/20'
                                : 'bg-white/[0.02] border-white/5 opacity-40'
                            }`}
                          >
                            <div className="flex items-center justify-center mt-0.5">
                              {isRunning ? (
                                <Loader2 className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
                              ) : isCompleted ? (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                              ) : isFailed ? (
                                <ShieldAlert className="w-3.5 h-3.5 text-red-400 animate-bounce" />
                              ) : (
                                <div className="w-3.5 h-3.5 rounded-full border border-white/20 flex items-center justify-center text-[7.5px] font-mono font-bold text-white/40">
                                  {idx + 1}
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <span className={`text-[9px] font-bold ${
                                  isRunning ? 'text-cyan-300' : isCompleted ? 'text-emerald-400/90' : 'text-white/60'
                                }`}>
                                  {step.label}
                                </span>
                                <span className={`text-[7px] uppercase font-bold tracking-wider px-1 rounded ${
                                  isRunning 
                                    ? 'bg-cyan-500/20 text-cyan-300 animate-pulse' 
                                    : isCompleted 
                                    ? 'bg-emerald-500/20 text-emerald-400' 
                                    : isFailed
                                    ? 'bg-red-500/20 text-red-400'
                                    : 'bg-white/5 text-white/30'
                                }`}>
                                  {step.status}
                                </span>
                              </div>
                              <p className="text-[8px] text-white/50 mt-0.5 leading-snug">
                                {step.description}
                              </p>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="p-3 text-center text-white/40 text-[8px]">
                        Initializing Core Heuristics...
                      </div>
                    )}
                  </div>
                </div>
              )}

              {ingestState === 'review' && parsedResult && (
                <div className="flex flex-col rounded-xl border border-white/10 bg-black/40 p-3 min-h-[300px] justify-between text-left">
                  <div>
                    <div className="flex items-center justify-between border-b border-white/5 pb-2 mb-2">
                      <span className="text-[8px] font-mono font-bold tracking-wider text-cyan-400">PROPOSED STRATEGIC ACTIONS</span>
                      <span className="text-[8px] font-mono bg-white/10 text-white/70 px-1 rounded">PENDING APPROVAL</span>
                    </div>

                    {/* System Confidence Telemetry Widget */}
                    {parsedResult.confidenceMetadata && (
                      <div className="mb-2 p-2 rounded-lg bg-cyan-950/20 border border-cyan-500/10 text-[8px] font-mono flex flex-col gap-1">
                        <div className="flex justify-between items-center text-cyan-300">
                          <span className="font-bold uppercase tracking-wider flex items-center gap-1">CONFIDENCE: {parsedResult.confidenceMetadata.score}%</span>
                          <span className="text-amber-400 bg-amber-400/10 px-1 rounded font-bold uppercase text-[7px]">{parsedResult.confidenceMetadata.risksRemaining} RISK REMAINING</span>
                        </div>
                        <div className="text-white/40 text-[7px] leading-tight truncate">
                          EVIDENCE: {parsedResult.confidenceMetadata.evidenceSources.join(', ')}
                        </div>
                      </div>
                    )}

                    {/* Tab Navigation */}
                    <div className="flex gap-1 mb-2 border-b border-white/5 pb-1">
                      {(['tasks', 'calendar', 'doc', 'email'] as const).map((tab) => (
                        <button
                          key={tab}
                          onClick={() => {
                            sound.playGlass();
                            setActiveTab(tab);
                          }}
                          className={`px-2 py-0.5 text-[8px] font-mono font-bold uppercase rounded transition-all cursor-pointer ${
                            activeTab === tab 
                              ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/20' 
                              : 'text-white/40 hover:text-white/70'
                          }`}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>

                    {/* Tab Panels with Explainability Why */}
                    <div className="max-h-[140px] overflow-y-auto text-[9px] font-mono leading-relaxed pr-1 text-white/85">
                      {activeTab === 'tasks' && (
                        <div className="flex flex-col gap-1.5">
                          {parsedResult.tasks.map((t: any, idx: number) => (
                            <div key={idx} className="p-1.5 bg-white/[0.02] border border-white/5 rounded">
                              <div className="flex justify-between items-center">
                                <span className="font-bold text-white/90 text-[9px]">{t.title}</span>
                                <span className={`text-[7px] px-1 rounded uppercase ${
                                  t.urgency === 'critical' ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'
                                }`}>{t.urgency}</span>
                              </div>
                              <p className="text-[8px] text-white/50 mt-0.5 leading-snug">{t.previewText}</p>
                              {t.why && (
                                <p className="text-[8px] text-cyan-300 font-sans mt-1.5 italic border-t border-white/5 pt-1 flex items-start gap-1">
                                  <span><strong>Recommendation:</strong> {t.why}</span>
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {activeTab === 'calendar' && (
                        <div className="flex flex-col gap-1.5">
                          {parsedResult.calendar.map((c: any, idx: number) => (
                            <div key={idx} className="p-1.5 bg-white/[0.02] border border-white/5 rounded">
                              <div className="flex justify-between text-white/90 font-bold">
                                <span>{c.title}</span>
                                <span className="text-cyan-400 text-[8px]">{c.timeSlot}</span>
                              </div>
                              <p className="text-[8px] text-white/50 mt-0.5">{c.desc}</p>
                              {c.why && (
                                <p className="text-[8px] text-cyan-300 font-sans mt-1.5 italic border-t border-white/5 pt-1 flex items-start gap-1">
                                  <span><strong>Recommendation:</strong> {c.why}</span>
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {activeTab === 'doc' && (
                        <div className="flex flex-col gap-1 text-left">
                      <span className="font-bold text-[9px] text-cyan-300 block mb-1">Document Draft: {parsedResult.docDraft.title}</span>
                      <span className="text-[7px] text-white/30 block">OUTLINE SECTIONS:</span>
                      <ul className="list-disc pl-3 text-[8px] text-white/60 mb-2">
                        {parsedResult.docDraft.sections.map((s: string, idx: number) => (
                          <li key={idx}>{s}</li>
                        ))}
                      </ul>
                      {parsedResult.docDraft.why && (
                        <p className="text-[8px] text-cyan-300 font-sans italic border-t border-white/5 pt-1 flex items-start gap-1">
                          <span><strong>Recommendation:</strong> {parsedResult.docDraft.why}</span>
                        </p>
                      )}
                        </div>
                      )}

                      {activeTab === 'email' && (
                        <div className="p-1.5 bg-black/60 rounded border border-white/5 flex flex-col gap-1">
                          <div className="text-[8px] text-white/40">To: {parsedResult.emailDraft.to}</div>
                          <div className="text-[8px] text-white/40">Subject: {parsedResult.emailDraft.subject}</div>
                          <hr className="border-white/5 my-1" />
                          <p className="text-[8px] text-white/60 leading-normal whitespace-pre-wrap font-sans">{parsedResult.emailDraft.body}</p>
                          {parsedResult.emailDraft.why && (
                            <p className="text-[8px] text-cyan-300 font-sans mt-1.5 italic border-t border-white/5 pt-1 flex items-start gap-1">
                              <span><strong>Recommendation:</strong> {parsedResult.emailDraft.why}</span>
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={handleApproveAndExecute}
                    disabled={isExecuting}
                    className="mt-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-[9px] uppercase tracking-wider shadow-lg shadow-emerald-500/20 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    {isExecuting ? (
                      <>
                        <Clock className="w-3 h-3 animate-spin" />
                        <span>Synchronizing Subsystems...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-3 h-3" />
                        <span>Approve & Execute Command Center Actions</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {ingestState === 'complete' && (
                <div className="flex flex-col gap-2 font-mono text-left min-h-[220px] justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 text-emerald-400 text-[10px] font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 animate-pulse" />
                      <span>COMMAND CENTER SYNC COMPLETED</span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 text-[8px] text-white/70 mt-3 p-3 rounded-xl border border-white/5 bg-white/[0.01]">
                      <div className="flex items-center gap-1.5"><Check className="w-3 h-3 text-emerald-400" /><span>Checklist Injected</span></div>
                      <div className="flex items-center gap-1.5"><Check className="w-3 h-3 text-emerald-400" /><span>Calendar Overlap Resolved</span></div>
                      <div className="flex items-center gap-1.5"><Check className="w-3 h-3 text-emerald-400" /><span>Workspaces Synced</span></div>
                      <div className="flex items-center gap-1.5"><Check className="w-3 h-3 text-emerald-400" /><span>Docs Spec Drafted</span></div>
                      <div className="flex items-center gap-1.5"><Check className="w-3 h-3 text-emerald-400" /><span>Gmail Draft Prepared</span></div>
                      <div className="flex items-center gap-1.5"><Check className="w-3 h-3 text-emerald-400" /><span>96% Success Prob.</span></div>
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      sound.playGlass();
                      setLoadedFile(null);
                      setParsedResult(null);
                      setIngestState('idle');
                    }}
                    className="mt-2 py-1.5 w-full rounded-lg bg-emerald-400/10 hover:bg-emerald-400/20 border border-emerald-400/20 text-emerald-400 text-[9px] font-bold uppercase transition-all cursor-pointer"
                  >
                    RESET & INGEST ANOTHER BRIEF
                  </button>
                </div>
              )}
            </div>
            
            <div className="text-[8px] text-white/40 text-center font-mono mt-1 border-t border-white/5 pt-1.5">
              KROSS Secure Sandbox Environment
            </div>
          </GlassSurface>

          {/* Bottom - Quick Command Center */}
          <GlassSurface
            intensity={isRescueMode ? 'red' : 'normal'}
            hasNoise={true}
            className="rounded-2xl p-5 md:p-6 flex flex-col justify-between relative group min-h-[220px]"
            hoverSound="glass"
          >
            <div className="flex flex-row justify-between items-start">
              <div className="flex items-center gap-2">
                <Sparkle className="h-3 w-3 stroke-[1.5] text-white/70" />
                <span className="text-xs font-semibold tracking-[0.02em] text-white/90 font-display">
                  Quick Command Center
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 font-sans relative z-10">
              <button 
                onClick={() => {
                  sound.playGlass();
                  onStateChange('emerald');
                }}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/5 hover:bg-white/5 hover:border-white/10 transition-all text-left group/btn cursor-pointer"
              >
                <Mic className="h-4 w-4 text-emerald-400 group-hover/btn:scale-110 transition-transform" />
                <div className="flex flex-col">
                  <span className="text-[10px] font-mono font-bold tracking-wider text-white">VOICE CMD</span>
                  <span className="text-[8px] text-white/40">Tap to listen</span>
                </div>
              </button>

              <button 
                onClick={() => {
                  sound.playSuccess();
                  onSpaceChange('action');
                }}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/5 hover:bg-white/5 hover:border-white/10 transition-all text-left group/btn cursor-pointer"
              >
                <Plus className="h-4 w-4 text-cyan-400 group-hover/btn:scale-110 transition-transform" />
                <div className="flex flex-col">
                  <span className="text-[10px] font-mono font-bold tracking-wider text-white">NEW MISSION</span>
                  <span className="text-[8px] text-white/40">Launch agent</span>
                </div>
              </button>

              <button 
                onClick={() => {
                  sound.playWarning();
                  onStateChange('red');
                }}
                className={`flex items-center gap-2 p-2.5 rounded-xl border transition-all text-left group/btn cursor-pointer ${
                  isRescueMode 
                    ? 'bg-red-500/10 border-red-500/30 hover:bg-red-500/15' 
                    : 'bg-white/[0.03] border-white/5 hover:bg-red-500/5 hover:border-red-500/10'
                }`}
              >
                <ShieldAlert className={`h-4 w-4 group-hover/btn:scale-110 transition-transform ${isRescueMode ? 'text-red-500 animate-pulse' : 'text-red-400'}`} />
                <div className="flex flex-col">
                  <span className="text-[10px] font-mono font-bold tracking-wider text-white">RESCUE MODE</span>
                  <span className="text-[8px] text-white/40">{isRescueMode ? 'Active' : 'Engage'}</span>
                </div>
              </button>

              <button 
                onClick={() => {
                  sound.playGlass();
                  onStateChange('violet');
                }}
                className="flex items-center gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/5 hover:bg-white/5 hover:border-white/10 transition-all text-left group/btn cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-amber-400 group-hover/btn:scale-110 transition-transform" />
                <div className="flex flex-col">
                  <span className="text-[10px] font-mono font-bold tracking-wider text-white">DEEP WORK</span>
                  <span className="text-[8px] text-white/40">Focus Mode</span>
                </div>
              </button>
            </div>
          </GlassSurface>
        </div>

      </div>

      {/* Dynamic Executive Action & Reconciliation Report Row */}
      {dailyReport && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="mt-6 w-full"
        >
          <GlassSurface
            intensity={isRescueMode ? 'red' : 'dark'}
            className="rounded-3xl border border-[#8B5CF6]/30 p-6 sm:p-8 backdrop-blur-xl relative overflow-hidden"
            hasNoise={true}
          >
            {/* Ambient Background Glows */}
            <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-indigo-500/5 filter blur-[100px] pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full bg-pink-500/5 filter blur-[100px] pointer-events-none" />

            {/* Header branding */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/10 pb-6 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 to-[#8B5CF6] flex items-center justify-center text-xl shadow-md">
                  📋
                </div>
                <div>
                  <span className="text-[10px] font-mono tracking-wider text-purple-400 font-semibold block">Executive Agentic Report</span>
                  <h3 className="text-xl font-bold text-white tracking-tight mt-0.5">Strategic Action & Reconciliation Audit</h3>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-[#8B5CF6]/10 px-3 py-1.5 rounded-full border border-[#8B5CF6]/20 font-mono text-[9px] text-purple-300 font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                RECONCILED IN REAL-TIME BY GEMINI 2.5
              </div>
            </div>

            {/* Main Content Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Executive Summary */}
              <div className="lg:col-span-7 flex flex-col gap-6">
                <div>
                  <h4 className="text-xs font-mono tracking-wider text-pink-400 font-bold mb-2">1. Executive Autonomous Summary</h4>
                  <p className="text-sm text-white/80 leading-relaxed font-sans font-medium bg-white/[0.02] border border-white/5 p-4 rounded-2xl">
                    {dailyReport.executiveSummary || "Semantic summary pending execution pipeline confirmation parameters."}
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-mono tracking-wider text-cyan-400 font-bold mb-3">2. Highest-Impact Critical Priorities</h4>
                  <div className="flex flex-col gap-3">
                    {dailyReport.priorities && dailyReport.priorities.map((item: string, idx: number) => (
                      <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-colors">
                        <span className="w-5 h-5 rounded-full bg-cyan-500/10 text-cyan-400 font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <p className="text-xs font-semibold text-white/90 leading-normal">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sidebar Action Parameters */}
              <div className="lg:col-span-5 flex flex-col gap-6">
                <div>
                  <h4 className="text-xs font-mono tracking-wider text-amber-400 font-bold mb-2">3. Predictive Risk Reconciliation</h4>
                  <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 text-xs text-amber-200/90 leading-relaxed">
                    <span className="font-bold text-amber-400 block mb-1">AUTOMATED THREAT SCAN:</span>
                    {dailyReport.riskReconciliation || "No scheduling bottlenecks or conflicting critical dependencies detected."}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-mono tracking-wider text-purple-400 font-bold mb-3">4. Target Calendar Calibration</h4>
                  <div className="flex flex-col gap-2.5">
                    {dailyReport.suggestedShieldBlocks && dailyReport.suggestedShieldBlocks.map((block: string, idx: number) => (
                      <div key={idx} className="flex items-center gap-3 p-3 rounded-xl bg-[#8B5CF6]/5 border border-[#8B5CF6]/10 text-purple-300 font-medium">
                        <span className="text-xs">🛡️</span>
                        <span className="text-xs font-semibold leading-none">{block}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer metadata */}
            <div className="flex justify-between items-center border-t border-white/10 pt-5 mt-6 text-[9px] font-mono text-white/40">
              <span>REPORT ID: SDX-8402-A</span>
              <span>SYNAPSE VERIFICATION STATE: COMPLETE</span>
            </div>
          </GlassSurface>
        </motion.div>
      )}
        </>
      ) : (
        <DeadlineCockpit
          tasks={tasks}
          setTasks={setTasks}
          isRescueMode={isRescueMode}
          addLog={addLog}
          completionProbability={completionProbability}
        />
      )}

    </motion.div>
  );
};
