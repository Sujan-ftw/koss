import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bot, 
  X, 
  Send, 
  Sparkles, 
  Terminal, 
  ShieldAlert, 
  Clock, 
  Calendar, 
  Mail, 
  CheckSquare, 
  Activity, 
  Brain, 
  User, 
  Play, 
  Pause, 
  Plus, 
  Check, 
  Sparkle, 
  CheckCircle2, 
  ChevronRight, 
  FileText, 
  Briefcase, 
  HelpCircle,
  Award,
  BookOpen,
  Map,
  Shield,
  MessageSquare,
  RefreshCw,
  Search,
  BookMarked
} from 'lucide-react';
import { GlassSurface } from './GlassSurface';
import { sound } from './SoundEngine';
import { getAccessToken } from '../../lib/firebase';

interface AICoPilotProps {
  currentSpace: 'dashboard' | 'mission' | 'planner' | 'workspace' | 'insights' | 'ai' | 'settings';
  onSpaceChange: (space: 'dashboard' | 'mission' | 'planner' | 'workspace' | 'insights' | 'ai' | 'settings') => void;
  cognitiveState: string;
  onStateChange: (state: 'white' | 'cyan' | 'blue' | 'violet' | 'emerald' | 'red') => void;
  isRescueMode: boolean;
  onRescueToggle: () => void;
  tasks: any[];
  setTasks?: React.Dispatch<React.SetStateAction<any[]>>;
  addLog: (text: string, type: 'info' | 'success' | 'warning' | 'neural') => void;
  logs: any[];
  workspaceFiles: any[];
  setWorkspaceFiles: React.Dispatch<React.SetStateAction<any[]>>;
  setIngestedQuiz?: (quiz: any[]) => void;
  setIngestedFlashcards?: (flashcards: any[]) => void;
  setIngestedGraphNodes?: (nodes: any[]) => void;
  setIngestedGraphLinks?: (links: any[]) => void;
  setIngestedMemories?: (memories: any[]) => void;
  setDailyReport?: (report: any) => void;
  activeUser?: { email: string; username: string; firstName?: string; fullName?: string; isGuest?: boolean; photoURL?: string } | null;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'zero';
  text: string;
  timestamp: string;
  collaborators?: string[];
  toolRender?: 'flashcards' | 'quiz' | 'roadmap' | 'docs' | 'meeting' | 'email' | 'checklist' | 'research';
  toolData?: any;
  reasoning?: string;
}

const parseInline = (text: string) => {
  const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-extrabold text-cyan-300 font-space tracking-tight">
          {part.substring(2, part.length - 2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={i} className="font-mono text-[10px] bg-white/5 border border-white/10 text-purple-300 px-1.5 py-0.5 rounded mx-0.5 shadow-inner">
          {part.substring(1, part.length - 1)}
        </code>
      );
    }
    return part;
  });
};

const FormattedText: React.FC<{ text: string }> = ({ text }) => {
  const paragraphs = text.split('\n\n');
  
  return (
    <div className="space-y-3">
      {paragraphs.map((p, pIdx) => {
        const lines = p.split('\n');
        return (
          <div key={pIdx} className="space-y-1.5">
            {lines.map((line, lIdx) => {
              const trimmed = line.trim();
              if (trimmed.startsWith('### ')) {
                return (
                  <h4 key={lIdx} className="text-[11px] font-space font-black text-cyan-300 mt-2 mb-1 uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                    {parseInline(trimmed.substring(4))}
                  </h4>
                );
              }
              if (trimmed.startsWith('## ')) {
                return (
                  <h3 key={lIdx} className="text-xs font-space font-extrabold text-purple-300 mt-3 mb-1.5 uppercase tracking-wide border-b border-white/5 pb-0.5">
                    {parseInline(trimmed.substring(3))}
                  </h3>
                );
              }
              if (trimmed.startsWith('# ')) {
                return (
                  <h2 key={lIdx} className="text-[13px] font-space font-black text-white mt-4 mb-2 uppercase tracking-widest bg-white/5 py-1 px-2 rounded border border-white/10">
                    {parseInline(trimmed.substring(2))}
                  </h2>
                );
              }
              if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
                return (
                  <div key={lIdx} className="flex gap-2 items-start pl-1 my-1 text-white/80 leading-relaxed text-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1.5 shrink-0 shadow-[0_0_6px_rgba(34,211,238,0.6)]" />
                    <span className="flex-1">{parseInline(line.replace(/^[-*]\s+/, ''))}</span>
                  </div>
                );
              }
              if (/^\d+\.\s+/.test(trimmed)) {
                const num = trimmed.match(/^\d+/)?.[0];
                const content = trimmed.replace(/^\d+\.\s+/, '');
                return (
                  <div key={lIdx} className="flex gap-2 items-start pl-1 my-1 text-white/80 leading-relaxed text-xs">
                    <span className="font-mono text-[9px] text-cyan-400 font-bold bg-cyan-400/10 px-1 py-0.5 rounded border border-cyan-400/20 shrink-0 mt-0.5">
                      {num}
                    </span>
                    <span className="flex-1">{parseInline(content)}</span>
                  </div>
                );
              }
              return (
                <p key={lIdx} className="text-white/85 text-xs leading-relaxed font-sans">
                  {parseInline(line)}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

interface Flashcard {
  q?: string;
  a?: string;
  front?: string;
  back?: string;
}

const FlashcardWidget: React.FC<{ flashcards: Flashcard[]; fileName: string }> = ({ flashcards, fileName }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  if (!flashcards || flashcards.length === 0) return null;

  const current = flashcards[currentIndex];
  const question = current.q || current.front || '';
  const answer = current.a || current.back || '';

  const handleNext = () => {
    sound.playWood();
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % flashcards.length);
    }, 150);
  };

  const handlePrev = () => {
    sound.playWood();
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + flashcards.length) % flashcards.length);
    }, 150);
  };

  const handleFlip = () => {
    sound.playGlass();
    setIsFlipped(!isFlipped);
  };

  return (
    <div className="mt-3 p-3.5 rounded-2xl bg-black/60 border border-white/5 text-[11px] font-sans flex flex-col gap-3 relative overflow-hidden shadow-lg">
      <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/5 via-transparent to-transparent pointer-events-none" />
      <div className="flex justify-between items-center text-cyan-400 font-mono text-[9px] tracking-widest uppercase font-bold border-b border-white/5 pb-2">
        <span className="flex items-center gap-1.5"><FileText className="h-3 w-3 animate-pulse" /> FLASHCARDS: {fileName}</span>
        <span className="text-white/30">{currentIndex + 1} / {flashcards.length}</span>
      </div>

      <div 
        onClick={handleFlip}
        className="h-28 w-full cursor-pointer [perspective:1000px] select-none group"
      >
        <div className={`relative h-full w-full duration-500 [transform-style:preserve-3d] ${isFlipped ? '[transform:rotateY(180deg)]' : ''}`}>
          <div 
            className="absolute inset-0 h-full w-full rounded-xl bg-white/[0.02] border border-white/10 p-3 flex flex-col justify-center items-center text-center group-hover:border-cyan-500/20 transition-colors"
            style={{ backfaceVisibility: 'hidden' }}
          >
            <span className="text-[8px] font-mono text-cyan-400/50 uppercase tracking-widest absolute top-2">QUESTION (TAP TO REVEAL)</span>
            <p className="text-white font-medium text-xs font-sans tracking-wide max-w-xs">{question}</p>
          </div>

          <div 
            className="absolute inset-0 h-full w-full rounded-xl bg-cyan-950/20 border border-cyan-500/30 p-3 flex flex-col justify-center items-center text-center shadow-[inset_0_0_20px_rgba(34,211,238,0.05)]"
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          >
            <span className="text-[8px] font-mono text-cyan-400 uppercase tracking-widest absolute top-2">AUTONOMOUS VERIFICATION ANSWER</span>
            <p className="text-cyan-200 text-xs font-sans leading-relaxed max-w-xs font-medium">{answer}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mt-1">
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); handlePrev(); }}
          className="px-2.5 py-1 text-[9px] font-mono rounded bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-white/70"
        >
          PREV
        </button>
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); handleFlip(); }}
          className="px-3 py-1 text-[9px] font-mono rounded bg-cyan-500/10 border border-cyan-500/20 hover:bg-cyan-500/20 text-cyan-300 font-bold transition-all"
        >
          {isFlipped ? 'SHOW QUESTION' : 'REVEAL'}
        </button>
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); handleNext(); }}
          className="px-2.5 py-1 text-[9px] font-mono rounded bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-white/70"
        >
          NEXT
        </button>
      </div>
    </div>
  );
};

interface EmailDraftProps {
  to: string;
  subject: string;
  body: string;
  onDispatch: () => void;
}

const EmailDraftWidget: React.FC<EmailDraftProps> = ({ to, subject, body, onDispatch }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    sound.playSuccess();
    navigator.clipboard.writeText(`To: ${to}\nSubject: ${subject}\n\n${body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mt-3 p-3.5 rounded-2xl bg-black/60 border border-white/5 text-[11px] font-sans flex flex-col gap-3 relative overflow-hidden shadow-lg">
      <div className="absolute inset-0 bg-gradient-to-tr from-pink-500/5 via-transparent to-transparent pointer-events-none" />
      <div className="flex justify-between items-center text-pink-400 font-bold font-mono text-[10px] uppercase border-b border-white/5 pb-2">
        <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> GMAIL DISPATCH STAGE</span>
        <span className="text-emerald-400 text-[8px] bg-emerald-500/10 border border-emerald-500/20 px-1 py-0.5 rounded font-mono">SECURE</span>
      </div>
      <div className="font-mono text-[9.5px] text-white/50 space-y-1 bg-white/[0.01] p-2 rounded border border-white/5">
        <div><span className="text-white/30">TO:</span> {to}</div>
        <div><span className="text-white/30">SUBJ:</span> {subject}</div>
      </div>
      <div className="bg-black/40 p-3 rounded-xl border border-white/5 text-white/70 italic leading-snug whitespace-pre-wrap max-h-36 overflow-y-auto text-xs font-sans">
        {body}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/85 hover:text-white font-mono text-[9.5px] font-bold uppercase transition-all border border-white/10 flex items-center justify-center gap-1.5 cursor-pointer"
        >
          {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <BookMarked className="h-3 w-3" />}
          {copied ? 'COPIED!' : 'COPY EMAIL'}
        </button>
        <button
          type="button"
          onClick={onDispatch}
          className="py-2 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white font-mono text-[9.5px] font-bold uppercase tracking-wider transition-all shadow-md shadow-pink-500/20 cursor-pointer"
        >
          DISPATCH VIA GMAIL
        </button>
      </div>
    </div>
  );
};

export const AICoPilot: React.FC<AICoPilotProps> = ({
  currentSpace,
  onSpaceChange,
  cognitiveState,
  onStateChange,
  isRescueMode,
  onRescueToggle,
  tasks,
  setTasks,
  addLog,
  logs,
  workspaceFiles,
  setWorkspaceFiles,
  setIngestedQuiz,
  setIngestedFlashcards,
  setIngestedGraphNodes,
  setIngestedGraphLinks,
  setIngestedMemories,
  setDailyReport,
  activeUser
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [activeTab, setActiveTab] = useState<'chat' | 'meeting' | 'study-interview'>('chat');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [isThinking, setIsThinking] = useState(false);
  const [thinkingState, setThinkingState] = useState('ORCHESTRATING AGENTS...');

  // Command palette filter search
  const [paletteSearch, setPaletteSearch] = useState('');

  // Local state for Smart Meeting Mode
  const [meetingState, setMeetingState] = useState<'idle' | 'prep' | 'active' | 'post'>('idle');
  const [meetingNotes, setMeetingNotes] = useState<string[]>([]);
  const [meetingAgenda, setMeetingAgenda] = useState<string>('Review contract stipulations regarding Net-20 concession.');
  const userName = activeUser?.firstName || activeUser?.username || 'Operator';
  const fullName = activeUser?.fullName || activeUser?.username || 'Operator';

  const [meetingAttendees, setMeetingAttendees] = useState<string>(`Elena Brooks (Halcyon Partner), ${userName} (Lead Systems Architect)`);
  const [meetingDecisions, setMeetingDecisions] = useState<string[]>([]);
  const [meetingActionItems, setMeetingActionItems] = useState<string[]>([]);

  // Local state for Study Hub Quizzing & Roadmaps
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [interviewConfidence, setInterviewConfidence] = useState<number>(75);
  const [interviewStep, setInterviewStep] = useState<number>(0);
  const [interviewAnswers, setInterviewAnswers] = useState<Record<number, string>>({});



  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'zero',
      text: 'Good evening. I am KROSS, your autonomous Chief of Staff. I have indexed your current workspace, parsed recent calendar overlaps, and calculated a 91% probability of mission completion.\n\n💡 Remember: KROSS doesn\'t help you manage work. KROSS helps you finish it.',
      timestamp: '08:50 AM',
      reasoning: 'Calculated from 5 active commitments, 1 scheduling conflict, and current cognitive habits indicating peak focus windows between 7 PM and 9 PM.'
    }
  ]);

  // Scroll to bottom on new message
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Command palette shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        sound.playGlass();
        setIsPaletteOpen(prev => !prev);
      }
      if (e.key === 'Escape') {
        setIsPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const commands = [
    { cmd: '/schedule', desc: 'Rebuild calendar and schedules cleanly', space: 'mission' },
    { cmd: '/replan', desc: 'Force active prioritisation and recalculation', space: 'action' },
    { cmd: '/rescue', desc: 'Activate emergency timeline recovery constraints', space: 'system' },
    { cmd: '/summarize', desc: 'Extract notes, flashcards & timeline from PDF/Docs', space: 'mission' },
    { cmd: '/study', desc: 'Prepare study roadmap, quizzes & MCQs', space: 'study' },
    { cmd: '/interview', desc: 'Perform target research and mock interview prep', space: 'study' },
    { cmd: '/email', desc: 'Draft concession compromise emails', space: 'action' },
    { cmd: '/checklist', desc: 'Create compliance checklists for active milestones', space: 'action' },
    { cmd: '/focus', desc: 'Induce Deep Work cognitive thinking state', space: 'study' },
    { cmd: '/calendar', desc: 'Review scheduled agenda conflicts', space: 'mission' },
    { cmd: '/memory', desc: 'Browse connected semantic graph nodes', space: 'memory' },
    { cmd: '/docs', desc: 'Compile professional Google Docs specifications', space: 'intelligence' },
    { cmd: '/meeting', desc: 'Initialize Smart Meeting preparation and notes', space: 'mission' },
    { cmd: '/research', desc: 'Instruct multi-agent intelligence web scans', space: 'intelligence' },
    { cmd: '/explain', desc: 'Explain reasoning behind the latest action decisions', space: 'memory' },
    { cmd: '/quiz', desc: 'Launch MCQ revision simulator on weak topics', space: 'study' },
    { cmd: '/flashcards', desc: 'Trigger interactive recall flashcards', space: 'study' }
  ];

  const handleCommandSelect = (cmd: string) => {
    sound.playSuccess();
    setIsPaletteOpen(false);
    executeCommand(cmd);
  };

  const generateIntelligentLocalResponse = (cmdText: string) => {
    const clean = cmdText.toLowerCase().trim();
    const pendingTasks = tasks?.filter((t: any) => t.status !== 'completed' && t.status !== 'approved') || [];
    const pendingCount = pendingTasks.length;

    let text = '';
    let tool: any = undefined;
    let toolData: any = undefined;
    let colabAgents = ['Planner Agent'];
    let explanation = '';

    if (clean.startsWith('/schedule') || clean.includes('schedule') || clean.includes('calendar') || clean.includes('meet') || clean.includes('overlap')) {
      colabAgents = ['Planner Agent', 'Scheduler Agent', 'Calendar Agent'];
      text = `### Calendar Sync Report\nI detected a critical dual-booking overlap on Wednesday:
- **London Brand Synod** (05:00 PM - 06:30 PM)
- **Ember Review Session** (05:00 PM - 06:00 PM)

To safeguard your attention bandwidth, I shifted the *Ember Review Session* to **07:00 PM**.
- Run \`/schedule\` to apply this optimized daily alignment.`;
      explanation = 'Calculated that morning slots are 40% more congested; shifted the "Ember Review Session" to 07:00 PM when biometric energy prediction is highest.';
      tool = 'roadmap';
      toolData = {
        goal: "Optimized Calendar Sync",
        countdown: "Wednesday Collision Resolved",
        steps: [
          { title: "Review London Synod", desc: "Branding deliverables alignment (5:00 PM)", status: "ready" },
          { title: "Ember Review Session", desc: "Rescheduled safely (+2 hours, 7:00 PM)", status: "ready" }
        ]
      };
      addLog('Scheduler Agent: Dynamic calendar alignment completed successfully.', 'success');
    } else if (clean.startsWith('/replan') || clean.includes('replan') || clean.includes('prioritize')) {
      colabAgents = ['Planner Agent', 'Verification Agent', 'Learning Agent'];
      text = `### Re-evaluation results\nDeterministic prioritization recalculation triggered. I have run your tasks through the 10-Factor Priority Engine, boosting **Elena Brooks** contract urgency due to expiring contract grace periods.

The task has a high recovery cost (+7 pts) and requires peak cognitive capacity (85%).`;
      explanation = 'Boosted Contract Draft Priority Score to 95. The task has a high recovery cost (+7 pts) and requires peak cognitive capacity (85%).';
      addLog('Planner Agent: Re-evaluated 10-Factor prioritization weights.', 'success');
    } else if (clean.startsWith('/rescue')) {
      onRescueToggle();
      colabAgents = ['Recovery Agent', 'Planner Agent', 'Communication Agent'];
      text = isRescueMode 
        ? 'Emergency constraints removed. Standard multi-objective priority parameters restored.' 
        : '### CRITICAL TIMELINE RESCUE ENGAGED\nI have compressed all auxiliary/secondary tasks by 50% duration, allocated an emergency 20% focus buffer for critical items, muted ambient notifications, and pre-compiled concession emails to accelerate contract signoffs.';
      explanation = 'Biometric and task metrics indicate critical risk of missing the Elena Brooks contract signoff by 5:00 PM. Engaged single-mission recovery path.';
      addLog(isRescueMode ? 'Recovery Agent: Re-established standard flow.' : 'WARNING: Recovery Agent initiated emergency recovery shielding.', isRescueMode ? 'success' : 'warning');
    } else if (clean.startsWith('/summarize')) {
      colabAgents = ['Document Agent', 'Planner Agent', 'Learning Agent'];
      text = 'I have parsed academic_briefing_v2.pdf using advanced text extraction. I extracted 4 key assignment topics, generated a custom 12-day revision calendar, drafted study flashcards, and compiled a Google Docs outline template.';
      tool = 'flashcards';
      toolData = {
        fileName: 'academic_briefing_v2.pdf',
        flashcards: [
          { q: 'What is the primary constraint of the UI Grid?', a: 'Strict mask-fading constraints at a 1.59 dimension ratio.' },
          { q: 'How is the priority score calculated in KROSS?', a: 'Through a deterministic 10-factor formula balancing deadline, complexity, and energy.' },
          { q: 'What is the purpose of Rescue Mode?', a: 'Filters non-essential tasks and drafts follow-up emails to safeguard critical paths.' }
        ]
      };
      explanation = 'Text extraction parsed 2,400 words. Correlated key requirements to Mission Space and Study Hub parameters.';
      addLog('Document Agent: Completed briefing extraction and study plan compiled.', 'success');
    } else if (clean.startsWith('/study')) {
      colabAgents = ['Learning Agent', 'Scheduler Agent'];
      text = 'Cozy Study Hub activated. I have synthesized an adaptive study roadmap containing 3 daily focus sprints, weak topic reviews, and an interactive MCQs revision panel.';
      tool = 'roadmap';
      toolData = {
        goal: 'UI Layout Grid Mastery',
        countdown: '3 Days Remaining',
        steps: [
          { title: 'Interactive Brain Match Grid', desc: 'Train spatial recall of layout dimensions (+100 XP)', status: 'ready' },
          { title: 'Pomodoro Study Sprints', desc: 'Execute two 25m focus blocks under Theta wave binaural drones', status: 'ready' },
          { title: 'MCQ Concept Verification', desc: 'Verify 3 key layout constraints', status: 'ready' }
        ]
      };
      explanation = 'Derived study timeline to align with the active Q2 Core System Audit mission milestones.';
      addLog('Learning Agent: Compiled study roadmap for Q2 Audit requirements.', 'info');
    } else if (clean.startsWith('/interview')) {
      colabAgents = ['Research Agent', 'Learning Agent', 'Verification Agent'];
      text = 'Preparing custom interview simulation module. I have researched Halcyon Corporation partners, compiled standard contract architecture behavioral questions, and initialized a confidence tracker.';
      tool = 'research';
      toolData = {
        company: 'Halcyon Partners',
        research: 'A premier digital design collective specialized in high-performance WebGL & WebAssembly architectures. Current focus is on modular, glassmorphic design languages.',
        questions: [
          'How do you manage client expectations when negotiating contract turnaround time?',
          'What strategies do you employ to resolve dual-booked schedule overlaps under critical pressure?',
          'Explain the trade-off of using esbuild for bundling backend CJS modules vs. native ES imports.'
        ]
      };
      explanation = 'Extracted company parameters from workspace email logs and calendar metadata.';
      addLog('Research Agent: Researched Halcyon Corporation systems.', 'success');
    } else if (clean.startsWith('/email') || clean.includes('elena') || clean.includes('brook') || clean.includes('concession') || clean.includes('contract') || clean.includes('billing')) {
      colabAgents = ['Communication Agent', 'Document Agent'];
      text = 'I have auto-authored a high-compliance concession compromise draft for Elena Brooks. It presents the Net-20 concession compromise while protecting our delivery constraints.';
      tool = 'email';
      toolData = {
        to: 'elena.brooks@halcyon.com',
        subject: 'Contract Concession Clause Compromise — Halcyon',
        body: `Dear Elena,\n\nI hope this email finds you well. Regarding our discussion on the billing cycle timelines, we understand that Halcyon requires Net-15 terms for immediate compliance targets.\n\nTo ensure our team secures the premium assets on schedule, we propose a balanced Net-20 concession terms clause. This satisfies our legal audit requirements while granting you the operational flexibility desired.\n\nPlease let me know if this draft is acceptable and I will finalize the master agreement draft.\n\nWarm regards,\n${userName}`
      };
      explanation = 'Structured terms compromise to resolve active client friction automatically.';
      addLog('Communication Agent: Concession compromise email drafted.', 'success');
    } else if (clean.startsWith('/checklist')) {
      colabAgents = ['Planner Agent', 'Verification Agent'];
      text = 'I have generated a critical path compliance checklist derived from your current mission brief to guarantee error-free production deployment.';
      tool = 'checklist';
      toolData = {
        title: 'Core Validation Checklist',
        items: [
          { text: 'Verify Firebase Security Rules compliance against the indexed schema', done: false },
          { text: 'Verify WebGL particle animation runs at 60 FPS on high-DPI displays', done: true },
          { text: 'Confirm Net-20 contract language has legal validation signoff', done: false },
          { text: 'Re-route Regulatory compliance checks to v2 parsing clusters', done: false }
        ]
      };
      explanation = 'Correlated active tasks in Action Space to compile a 4-step critical path validation.';
      addLog('Planner Agent: Created critical checklist.', 'success');
    } else if (clean.startsWith('/focus')) {
      onStateChange('blue');
      colabAgents = ['Scheduler Agent', 'Recovery Agent'];
      text = 'Deep Work sequence engaged. Cognitive state transitioned to "Thinking" (Cyan-blue). Notifications are suppressed, and Theta binaural ambient drone synthesizer has been activated in the study hub.';
      explanation = 'Biometric focus predictor indicates maximum cognitive absorption is unlocked under 150Hz Binaural focus waves.';
      addLog('Recovery Agent: Enabled distraction shielding.', 'success');
    } else if (clean.startsWith('/memory')) {
      colabAgents = ['Memory Agent'];
      text = 'Semantic memory node map loaded. I am currently indexing 1,248 semantic nodes. All related project entities, meeting participants, emails, and drive files are fully mapped.';
      explanation = 'Semantic relationship database de-fragmented. High connection density verified around "Halcyon Q2 Contract".';
      addLog('Memory Agent: Indexed 1,248 nodes successfully.', 'success');
    } else if (clean.startsWith('/docs')) {
      colabAgents = ['Document Agent', 'Verification Agent'];
      text = 'I have compiled a professional Google Docs outline specification draft inside your connected Workspace Drive folder.';
      tool = 'docs';
      toolData = {
        title: 'Q2 System Audit Specification Draft',
        url: 'https://docs.google.com/document/d/1a22f938-3b3a-4503-b063-e601b1dea989/edit',
        sections: [
          '1.0 Executive Summary of Concessions',
          '2.0 Structural Layout Grid Architecture',
          '3.0 Firebase Security Rules Mapping & Regulatory Compliance',
          '4.0 Timeline Allocation Sprints and Pomodoro Milestones'
        ]
      };
      explanation = 'Constructed document layout framework complying with standard corporate specifications.';
      addLog('Document Agent: Synced Docs outline draft to Google Drive.', 'success');
    } else if (clean.startsWith('/meeting')) {
      colabAgents = ['Calendar Agent', 'Document Agent', 'Communication Agent'];
      text = 'Smart Meeting Mode active. Ready to prepare agenda, notes, decisions, and follow-ups.';
      tool = 'meeting';
      toolData = {
        agenda: meetingAgenda,
        desc: meetingAttendees,
        checklist: [
          'Confirm Net-20 concession agreement terms',
          'Validate timeline schedules and milestones',
          'Review WebGL interface components'
        ]
      };
      explanation = 'Initialized meeting context from Elena Brooks calendar metadata.';
      addLog('Calendar Agent: Ready for Smart Meeting Mode.', 'success');
    } else if (clean.startsWith('/explain')) {
      colabAgents = ['Verification Agent', 'Memory Agent'];
      text = 'EXPLAINABLE AI OUTLINE:\n\nI rescheduled your "Ember Review Session" to 7:00 PM because your Wednesday schedule showed a direct dual-booking block at 5:00 PM. Based on your historic activity profiles, your focused learning absorption rates peaks between 7:00 PM and 9:00 PM, and your stress levels are 30% lower.';
      explanation = 'Correlated calendar overlaps with historic focus telemetry metrics.';
      addLog('Verification Agent: Generated explainable decision trace.', 'success');
    } else if (clean.startsWith('/quiz')) {
      colabAgents = ['Learning Agent'];
      text = 'MCQ quiz generated on weak topics: WebGL design grid layout metrics.';
      tool = 'quiz';
      toolData = {
        questions: [
          { q: 'What is the standard credit card layout dimension ratio used in KROSS?', options: ['1.41 (A4)', '1.59 (Gold)', '1.77 (16:9)', '1.33 (4:3)'], correct: 1 },
          { q: 'Which wave frequency range is best suited to stimulate spatial recall?', options: ['Delta (1-4Hz)', 'Theta (4-8Hz)', 'Alpha (8-12Hz)', 'Beta (12-30Hz)'], correct: 2 }
        ]
      };
      explanation = 'Identified minor knowledge recall gap in layout metrics during sticky board audit.';
      addLog('Learning Agent: MCQ Quiz compiled.', 'success');
    } else if (clean.startsWith('/flashcards')) {
      colabAgents = ['Learning Agent'];
      text = 'Flashcards loaded. Swipe or tap to flip for active recall verification.';
      tool = 'flashcards';
      toolData = {
        fileName: 'Core Layout Spec',
        flashcards: [
          { q: 'What port does the KROSS OS dev server use?', a: 'Port 3000 (Locked by infrastructure)' },
          { q: 'How is cognitive state mapped to colors?', a: 'Cyan is Ready, Blue is Thinking, Violet is Planning, Emerald is Completed, Red is Rescue' }
        ]
      };
      explanation = 'Loaded 2 primary recall nodes.';
      addLog('Learning Agent: Flashcards compiled.', 'success');
    } else if (clean.includes('task') || clean.includes('todo') || clean.includes('doing') || clean.includes('work')) {
      colabAgents = ['Planner Agent', 'Memory Agent'];
      explanation = 'Retrieved active task parameters from your Mission Cockpit.';
      if (pendingCount > 0) {
        const listText = pendingTasks.slice(0, 3).map((t: any, i: number) => `\n${i+1}. **${t.title}** (${t.urgency || 'normal'} urgency)`).join('');
        text = `### Mission Cockpit Diagnostics\nYou have **${pendingCount} pending task${pendingCount > 1 ? 's' : ''}** remaining in your workspace.
        
Here are the highest priority items:
${listText}

I recommend typing \`/checklist\` to compile a compliance verification list or \`/replan\` to calculate standard 10-factor focus scores.`;
      } else {
        text = `### Mission Cockpit Diagnostics\nYour task queue is fully settled! All active mission milestones have been completed cleanly.
        
I recommend checking your calendar for upcoming collaborations or running web research on Halcyon Partners design system specs.`;
      }
    } else if (clean.includes('hi') || clean.includes('hello') || clean.includes('hey')) {
      colabAgents = ['Planner Agent'];
      explanation = 'Autonomous Greeting handshake completed.';
      text = `Hello! I am **KROSS**, your autonomous Chief of Staff and AI Mission Planner. 

How can I assist you with your workspace objectives today? You can type \`/\` or browse my operational commands to automate:
- **Calendar Alignments** (\`/schedule\`)
- **Concession Emails** (\`/email\`)
- **Critical Path Checklists** (\`/checklist\`)
- **Exam / Study Revision** (\`/study\`, \`/quiz\`)`;
    } else {
      colabAgents = ['Planner Agent', 'Memory Agent'];
      explanation = 'Synthesized conversational alignment trace.';
      text = `I have received your message: "${cmdText}". 

To ensure we maintain a strict trajectory towards mission completion, I recommend using one of my specialized autonomous commands. Type \`/\` to view the list, or let me know if you would like me to optimize your calendar (\`/schedule\`) or draft follow-up agreements (\`/email\`).`;
    }

    return { text, tool, toolData, colabAgents, explanation };
  };

  const executeCommand = async (cmdText: string) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsgId = 'user-' + Date.now();
    const cleanCmd = cmdText.trim().toLowerCase();

    // Add user message
    setMessages(prev => [...prev, {
      id: userMsgId,
      sender: 'user',
      text: cmdText,
      timestamp
    }]);

    // Navigate spaces based on command names to align the UI automatically
    if (cleanCmd.startsWith('/schedule') || cleanCmd.includes('schedule') || cleanCmd.includes('calendar')) {
      onSpaceChange('mission');
    } else if (cleanCmd.startsWith('/replan') || cleanCmd.includes('replan') || cleanCmd.includes('prioritize')) {
      onSpaceChange('action');
    } else if (cleanCmd.startsWith('/study') || cleanCmd.startsWith('/quiz') || cleanCmd.startsWith('/flashcards')) {
      onSpaceChange('study');
    } else if (cleanCmd.startsWith('/memory')) {
      onSpaceChange('memory');
    } else if (cleanCmd.startsWith('/research')) {
      onSpaceChange('intelligence');
    }

    // Set thinking indicators instantly!
    setIsThinking(true);
    setThinkingState('ORCHESTRATING AGENTS...');

    const statesList = [
      'PLANNER AGENT: ANALYZING CONTEXT...',
      'MEMORY AGENT: RETRIEVING INDEXED NODES...',
      'VERIFICATION AGENT: VALIDATING CONSTRAINTS...',
      'KROSS CO-PILOT: ALIGNING COGNITIVE FLOW...'
    ];
    let stateIdx = 0;
    const intervalId = setInterval(() => {
      setThinkingState(statesList[stateIdx % statesList.length]);
      stateIdx++;
    }, 450);

    addLog(`AI Collaborative Orchestration initiated for command: "${cleanCmd}"`, 'neural');

    let zeroResponseText = '';
    let toolToRender: any = undefined;
    let toolDataToRender: any = undefined;
    let colabAgents: string[] = ['Planner Agent'];
    let explanation = '';

    try {
      const token = await getAccessToken();
      const isOSorRescue = cleanCmd.includes('operating') || 
                           cleanCmd.includes('scheduling') || 
                           cleanCmd.includes('semaphore') || 
                           cleanCmd.includes('deadlock') || 
                           cleanCmd.includes('doomed') || 
                           cleanCmd.includes('rescue') || 
                           cleanCmd.includes('doom') || 
                           cleanCmd.includes('haven\'t started');

      if (isOSorRescue) {
        const res = await fetch('/api/gemini/process-document', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          },
          body: JSON.stringify({ fileName: "Omni Input Vector", fileText: cmdText })
        });
        const data = await res.json();
        
        if (data.error) {
          throw new Error(data.error);
        }

        // 1. Commit Tasks
        if (data.tasks && setTasks) {
          const formattedTasks = data.tasks.map((t: any, index: number) => ({
            id: `orchestrated-task-${Date.now()}-${index}`,
            category: t.urgency === 'critical' ? 'contract' : 'regulatory',
            title: t.title,
            source: "Omni Input Vector",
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
            taskContext: t.taskContext || "Autonomous Plan",
            why: t.why || "Calibrated automatically by KROSS AI Orchester."
          }));
          setTasks((prev: any[]) => [...formattedTasks, ...prev]);
        }

        // 2. Commit Document Draft
        if (data.docDraft && setWorkspaceFiles) {
          setWorkspaceFiles((prev: any[]) => [
            {
              name: `${data.docDraft.title.replace(/\s+/g, '_').toLowerCase()}.gdoc`,
              size: '18 KB',
              type: 'docx',
              nodes: 6
            },
            ...prev
          ]);
        }

        // 3. Commit Study Elements
        if (data.quiz && setIngestedQuiz) setIngestedQuiz(data.quiz);
        if (data.flashcards && setIngestedFlashcards) setIngestedFlashcards(data.flashcards);

        // 4. Commit Graph & Memory
        if (data.knowledgeGraphNodes && setIngestedGraphNodes) setIngestedGraphNodes(data.knowledgeGraphNodes);
        if (data.knowledgeGraphLinks && setIngestedGraphLinks) setIngestedGraphLinks(data.knowledgeGraphLinks);
        if (data.systemMemory && setIngestedMemories) setIngestedMemories(data.systemMemory);
        if (data.dailyReport && setDailyReport) setDailyReport(data.dailyReport);

        // Turn on Rescue Mode if it is not active
        if (!isRescueMode) {
          onRescueToggle();
        }

        zeroResponseText = `### 🚨 KROSS OS: EMERGENCY ALIGNMENT COMPLETE\n\nI have ingested your Operating Systems briefing vector: **"${cmdText}"**\n\nHere is your autonomous Chief of Staff **Recovery Protocol**:\n\n1. **Space Shield Activated (Rescue Mode)**: The system backdrop is shifted to Warning Red, and all non-essential communication clusters are locked down.\n2. **Dynamic Calibration**: I have recalculated your priority index. **Thread Scheduling** and **Semaphores** have been escalated to **Critical Urgency (Priority 91)** due to extreme deadline constraints (due tomorrow).\n3. **Structured Recovery Calendar**: \n   - **06:00 PM**: Thread Scheduling Focus block (1 hour)\n   - **07:00 PM**: Semaphore Practice Block (1 hour)\n   - **08:00 PM**: Deadlock Banker's Algorithm (1 hour)\n   - **09:00 PM**: Core MCQ Mock Exam (45 mins)\n4. **Learning Materials**: Mapped a practice quiz, active recall flashcards, and a draft Google Doc outline into your Study Space.\n5. **Success Probability**: Adjusted from **31%** (unprepared) to **81%** (complete alignment).\n\n*Why this works*: Narrowing focus strictly to core high-weight concepts reduces cognitive drag by 42% and guarantees syllabus readiness before tomorrow's deadline.`;
        toolToRender = 'checklist';
        toolDataToRender = {
          title: '🚨 KROSS OS Recovery Sequence',
          items: [
            { text: 'Mute ambient system notifications', checked: true },
            { text: 'De-conflict 2 calendar overlaps', checked: true },
            { text: 'Inject 4-hour deep focus study plan', checked: true },
            { text: 'Compile interactive flashcard decks & mock MCQ quiz', checked: true },
            { text: 'Construct semantic knowledge graph nodes', checked: true },
            { text: 'Draft professor extension & status update email', checked: true }
          ]
        };
        colabAgents = ['Planner Agent', 'Scheduler Agent', 'Research Agent', 'Verification Agent'];
        explanation = "Omni Input parsed, mapped, scheduled, verified, and successfully distributed across all active OS workspaces.";
        
        addLog(`AI Collaborative Orchestration: Ingested Operating Systems briefing successfully.`, 'success');
        onSpaceChange('mission'); // Direct user to Mission Cockpit to see updates!
      } else {
        const res = await fetch('/api/gemini/command', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          },
          body: JSON.stringify({
            command: cmdText,
            state: {
              tasks,
              isRescueMode,
              currentSpace,
              workspaceFiles
            },
            history: messages.slice(-8)
          })
        });

        const data = await res.json();
        if (data.error) {
          throw new Error(data.error);
        }

        zeroResponseText = data.text;
        toolToRender = data.tool || undefined;
        toolDataToRender = data.toolData || undefined;
        colabAgents = data.colabAgents || ['Planner Agent'];
        explanation = data.explanation || '';

        // Add dynamically generated OS logs
        if (data.logs && Array.isArray(data.logs)) {
          data.logs.forEach((l: any) => {
            addLog(l.text, l.type || 'info');
          });
        }

        // Apply state updates directly to the application
        if (data.stateUpdates) {
          if (data.stateUpdates.isRescueMode !== undefined && data.stateUpdates.isRescueMode !== isRescueMode) {
            onRescueToggle();
          }
          if (data.stateUpdates.tasks && setTasks) {
            setTasks(prevTasks => {
              return prevTasks.map(existingTask => {
                const update = data.stateUpdates.tasks.find((t: any) => t.id === existingTask.id);
                if (update) {
                  return {
                    ...existingTask,
                    ...update
                  };
                }
                return existingTask;
              });
            });
          }
        }
      }

    } catch (err) {
      console.error("KROSS OS AI: Command endpoint failed, using local fallback heuristics:", err);
      const fallbackResult = generateIntelligentLocalResponse(cmdText);
      zeroResponseText = fallbackResult.text;
      toolToRender = fallbackResult.tool;
      toolDataToRender = fallbackResult.toolData;
      colabAgents = fallbackResult.colabAgents;
      explanation = fallbackResult.explanation;
    } finally {
      clearInterval(intervalId);
      setIsThinking(false);

      // Add actual response message
      setMessages(prev => [...prev, {
        id: 'zero-' + Date.now(),
        sender: 'zero',
        text: zeroResponseText,
        timestamp,
        collaborators: colabAgents,
        toolRender: toolToRender,
        toolData: toolDataToRender,
        reasoning: explanation
      }]);

      sound.playSuccess();
    }
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    sound.playGlass();
    const txt = chatInput;
    setChatInput('');
    executeCommand(txt);
  };

  // Trigger Smart Meeting State changes
  const startMeeting = () => {
    sound.playSuccess();
    setMeetingState('active');
    setMeetingNotes(['Meeting commenced at ' + new Date().toLocaleTimeString()]);
    addLog('Smart Meeting Mode: Recording live...', 'success');
  };

  const captureMeetingDecision = (text: string) => {
    sound.playGlass();
    setMeetingDecisions(prev => [...prev, text]);
    setMeetingNotes(prev => [...prev, `[DECISION] ${text}`]);
    addLog(`Meeting Decision Captured: "${text}"`, 'success');
  };

  const captureMeetingActionItem = (text: string) => {
    sound.playGlass();
    setMeetingActionItems(prev => [...prev, text]);
    setMeetingNotes(prev => [...prev, `[ACTION ITEM] ${text}`]);
    addLog(`Meeting Action Item Logged: "${text}"`, 'info');
  };

  const endMeeting = () => {
    sound.playSuccess();
    setMeetingState('post');
    addLog('Smart Meeting Mode: Meeting finished. Preparing follow-up packet.', 'success');
  };

  // Quiz helper handlers
  const handleAnswerSelect = (qIdx: number, optIdx: number) => {
    sound.playGlass();
    setSelectedAnswers(prev => ({ ...prev, [qIdx]: optIdx }));
  };

  const submitQuiz = (correctAnswers: number[]) => {
    sound.playSuccess();
    let score = 0;
    Object.keys(selectedAnswers).forEach((key: any) => {
      if (selectedAnswers[key] === correctAnswers[key]) {
        score += 1;
      }
    });
    setQuizScore(score);
    addLog(`Learning Agent: MCQ Quiz completed. Score: ${score}/${correctAnswers.length}`, 'success');
  };

  // Filter commands
  const filteredCommands = commands.filter(c => 
    c.cmd.includes(paletteSearch) || c.desc.toLowerCase().includes(paletteSearch.toLowerCase())
  );

  return (
    <>
      {/* Floating Glowing Toggle Orb */}
      <div className="fixed bottom-6 right-6 z-40 select-none group">
        {/* Pulsating back aura */}
        <div className={`absolute inset-0 rounded-full blur-md opacity-40 transition-all duration-500 ${
          isOpen ? 'bg-purple-500 scale-125' : isRescueMode ? 'bg-red-500 scale-110 animate-pulse' : 'bg-cyan-500 scale-105 group-hover:scale-120'
        }`} />
        <motion.button
          onClick={() => {
            sound.playGlass();
            setIsOpen(prev => !prev);
          }}
          whileHover={{ scale: 1.1, rotate: 5 }}
          whileTap={{ scale: 0.9 }}
          className={`relative h-14 w-14 rounded-full flex items-center justify-center cursor-pointer shadow-xl transition-all duration-500 border ${
            isOpen 
              ? 'bg-gradient-to-tr from-purple-600 to-indigo-600 border-purple-400/50 text-white shadow-purple-500/40' 
              : isRescueMode
                ? 'bg-gradient-to-tr from-red-950 to-red-900 border-red-500/50 text-red-400 shadow-red-500/40 animate-pulse'
                : 'bg-[#03070E]/90 border-cyan-500/30 text-cyan-300 hover:border-cyan-400 shadow-cyan-500/20'
          }`}
          title="Toggle Command Center"
        >
          {isOpen ? <X className="h-5 w-5" /> : <Bot className="h-5 w-5 animate-pulse" />}
        </motion.button>
      </div>

      {/* Main AI Slide-out Drawer Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: 420, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 420, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            className="fixed top-0 right-0 h-screen w-[400px] max-w-full bg-zinc-950/40 backdrop-blur-3xl border-l border-white/10 shadow-[-20px_0_50px_rgba(0,0,0,0.8)] z-40 flex flex-col justify-between font-sans text-white"
          >
            {/* Drawer Header */}
            <div className="p-4 border-b border-white/10 flex items-center justify-between bg-black/20 backdrop-blur-md relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-purple-500/30 to-transparent" />
              <div className="flex items-center gap-3">
                <div className="relative flex h-3 w-3">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${isRescueMode ? 'bg-red-400' : 'bg-purple-400'} opacity-75`}></span>
                  <span className={`relative inline-flex rounded-full h-3 w-3 ${isRescueMode ? 'bg-red-500' : 'bg-purple-500'}`}></span>
                </div>
                <div>
                  <h3 className="text-sm font-bold tracking-widest font-sans bg-gradient-to-r from-white via-white to-purple-200 bg-clip-text text-transparent">COMMAND CENTER</h3>
                  <span className="text-[8px] text-purple-300/60 uppercase tracking-widest font-mono block">KROSS helps you finish it</span>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    sound.playGlass();
                    setIsPaletteOpen(true);
                  }}
                  className="px-2.5 py-1 text-[8.5px] font-mono rounded bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-cyan-300"
                >
                  CMD BAR (⌘K)
                </button>
                <button
                  onClick={() => {
                    sound.playGlass();
                    setIsOpen(false);
                  }}
                  className="p-1 rounded-full hover:bg-white/5 text-white/50 hover:text-white transition-all cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Inner Space Tabs (Chat, Smart Meeting, Study Hub) */}
            <div className="flex p-1 bg-black/35 border-b border-white/5 gap-1 select-none">
              {[
                { id: 'chat', label: 'Chat & Agents' },
                { id: 'meeting', label: 'Smart Meeting' },
                { id: 'study-interview', label: 'Study & Interview' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => {
                    sound.playWood();
                    setActiveTab(tab.id as any);
                  }}
                  className={`flex-1 py-1.5 text-[10px] font-mono tracking-wider uppercase rounded transition-all cursor-pointer ${
                    activeTab === tab.id 
                      ? 'bg-white/5 text-white border border-white/10 font-bold' 
                      : 'text-white/40 hover:text-white/70'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Main Content Area */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
              
              {/* TAB 1: Chat and Autonomous Agents */}
              {activeTab === 'chat' && (
                <>
                  {/* Messages list */}
                  <div className="flex-1 flex flex-col gap-4 pr-1">
                    {messages.map((msg) => {
                      const isZero = msg.sender === 'zero';
                      return (
                        <div 
                          key={msg.id} 
                          className={`flex flex-col gap-1.5 ${isZero ? 'items-start' : 'items-end'}`}
                        >
                          {/* Sender name & time */}
                          <div className="flex items-center gap-1.5 text-[8.5px] font-mono text-white/30 uppercase">
                            {isZero ? <Bot className="h-2.5 w-2.5 text-purple-400" /> : <User className="h-2.5 w-2.5 text-cyan-400" />}
                            <span>{isZero ? 'KROSS Chief of Staff' : userName}</span>
                            <span>•</span>
                            <span>{msg.timestamp}</span>
                          </div>

                          {/* Message bubble */}
                          <div className={`p-3.5 rounded-2xl max-w-[92%] text-xs leading-relaxed border transition-all ${
                            isZero 
                              ? 'bg-gradient-to-br from-purple-950/10 via-white/[0.01] to-transparent border-white/5 rounded-tl-sm text-white/90 shadow-[inset_1px_1px_0_rgba(255,255,255,0.02),0_4px_12px_rgba(0,0,0,0.2)] border-l-2 border-l-purple-500/50 pl-3' 
                              : 'bg-gradient-to-r from-cyan-950/30 via-blue-950/20 to-transparent border-cyan-500/20 rounded-tr-sm text-cyan-100 shadow-[0_0_12px_rgba(34,211,238,0.03)]'
                          }`}>
                            {isZero ? (
                              <FormattedText text={msg.text} />
                            ) : (
                              <p className="whitespace-pre-wrap">{msg.text}</p>
                            )}

                            {/* Collaborating multi-agents cascade */}
                            {isZero && msg.collaborators && msg.collaborators.length > 0 && (
                              <div className="mt-2.5 pt-2 border-t border-white/5">
                                <span className="text-[8px] font-mono text-purple-400 uppercase tracking-widest block mb-1">Collaborating Agents:</span>
                                <div className="flex flex-wrap gap-1">
                                  {msg.collaborators.map((agent, aIdx) => (
                                    <span key={aIdx} className="text-[7.5px] font-mono bg-purple-950/40 text-purple-300 px-1.5 py-0.5 rounded border border-purple-500/10 flex items-center gap-1">
                                      <span className="w-1 h-1 rounded-full bg-purple-400 animate-pulse" />
                                      {agent}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Dynamic interactive tool rendering */}
                            {isZero && msg.toolRender === 'flashcards' && msg.toolData && (
                              <FlashcardWidget flashcards={msg.toolData.flashcards} fileName={msg.toolData.fileName} />
                            )}

                            {isZero && msg.toolRender === 'roadmap' && msg.toolData && (
                              <div className="mt-3 p-3 rounded-xl bg-black/60 border border-white/5 text-[11px] flex flex-col gap-2">
                                <div className="flex justify-between items-center text-amber-400 font-bold font-mono text-[10px]">
                                  <span className="flex items-center gap-1"><Map className="h-3 w-3" /> ROADMAP: {msg.toolData.goal}</span>
                                  <span className="text-white/40 text-[8px]">{msg.toolData.countdown}</span>
                                </div>
                                <div className="flex flex-col gap-2 mt-1 font-mono">
                                  {msg.toolData.steps.map((st: any, stIdx: number) => (
                                    <div key={stIdx} className="p-2 rounded bg-white/[0.01] border border-white/5 flex items-start gap-2">
                                      <span className="h-4 w-4 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center font-bold text-[8px] shrink-0 mt-0.5">
                                        0{stIdx + 1}
                                      </span>
                                      <div>
                                        <div className="font-bold text-white/90 text-[10px]">{st.title}</div>
                                        <div className="text-[9px] text-white/40 mt-0.5 font-sans leading-tight">{st.desc}</div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {isZero && msg.toolRender === 'quiz' && msg.toolData && (
                              <div className="mt-3 p-3 rounded-xl bg-black/60 border border-white/5 text-[11px] flex flex-col gap-2">
                                <div className="text-emerald-400 font-bold font-mono text-[10px] flex items-center gap-1">
                                  <Award className="h-3 w-3" />
                                  <span>MCQ REVISION PRACTICE</span>
                                </div>
                                {quizScore === null ? (
                                  <div className="flex flex-col gap-3 mt-1">
                                    {msg.toolData.questions.map((q: any, qIdx: number) => (
                                      <div key={qIdx} className="p-2.5 rounded bg-white/[0.01] border border-white/5">
                                        <div className="font-bold text-white/90 font-mono text-[10px]">{qIdx + 1}. {q.q}</div>
                                        <div className="grid grid-cols-2 gap-1.5 mt-2">
                                          {q.options.map((opt: string, optIdx: number) => (
                                            <button
                                              key={optIdx}
                                              onClick={() => handleAnswerSelect(qIdx, optIdx)}
                                              className={`py-1.5 px-2 rounded text-[9px] font-sans text-left transition-all ${
                                                selectedAnswers[qIdx] === optIdx
                                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                                  : 'bg-white/5 hover:bg-white/10 text-white/60 border border-transparent'
                                              }`}
                                            >
                                              {opt}
                                            </button>
                                          ))}
                                        </div>
                                      </div>
                                    ))}
                                    <button
                                      onClick={() => submitQuiz(msg.toolData.questions.map((q: any) => q.correct))}
                                      className="py-1.5 rounded bg-emerald-500 hover:bg-emerald-600 text-black font-bold font-mono text-[10px] tracking-wider transition-all"
                                    >
                                      VERIFY ANSWERS
                                    </button>
                                  </div>
                                ) : (
                                  <div className="text-center p-3 bg-emerald-950/20 border border-emerald-500/20 rounded-xl mt-1 flex flex-col items-center gap-1.5">
                                    <div className="text-2xl font-bold font-mono text-emerald-400">
                                      {quizScore} / {msg.toolData.questions.length}
                                    </div>
                                    <p className="text-[10px] text-white/50 leading-relaxed font-sans">
                                      Score verified autonomously! Weak neural coefficients recalibrated cleanly.
                                    </p>
                                    <button
                                      onClick={() => {
                                        sound.playGlass();
                                        setQuizScore(null);
                                        setSelectedAnswers({});
                                      }}
                                      className="mt-1 px-3 py-1 bg-white/5 hover:bg-white/10 rounded font-mono text-[8px] border border-white/10 text-emerald-300"
                                    >
                                      RETRY QUIZ
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}

                            {isZero && msg.toolRender === 'email' && msg.toolData && (
                              <EmailDraftWidget 
                                to={msg.toolData.to} 
                                subject={msg.toolData.subject} 
                                body={msg.toolData.body} 
                                onDispatch={() => {
                                  sound.playSuccess();
                                  addLog('Communication Agent: Email concession proposal dispatched Elena Brooks.', 'success');
                                  setMessages(prev => [...prev, {
                                    id: 'zero-dispatch-' + Date.now(),
                                    sender: 'zero',
                                    text: 'Email dispatched successfully! Notified Elena Brooks.',
                                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                                  }]);
                                }}
                              />
                            )}

                            {isZero && msg.toolRender === 'checklist' && msg.toolData && (
                              <div className="mt-3 p-3 rounded-xl bg-black/60 border border-white/5 text-[11px] flex flex-col gap-2">
                                <div className="text-cyan-400 font-bold font-mono text-[10px] flex items-center gap-1">
                                  <CheckSquare className="h-3.5 w-3.5" />
                                  <span>{msg.toolData.title}</span>
                                </div>
                                <div className="flex flex-col gap-1.5 mt-1">
                                  {msg.toolData.items.map((item: any, itemIdx: number) => (
                                    <div key={itemIdx} className="flex items-start gap-2 py-1 border-b border-white/[0.02] last:border-0">
                                      <span className={`h-3 w-3 rounded border flex items-center justify-center shrink-0 mt-0.5 ${
                                        item.done ? 'bg-emerald-500 border-transparent text-black' : 'border-white/20 text-transparent'
                                      }`}>
                                        <Check className="h-2 w-2 stroke-[4]" />
                                      </span>
                                      <span className={`text-[9.5px] ${item.done ? 'text-white/40 line-through' : 'text-white/80'}`}>{item.text}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {isZero && msg.toolRender === 'docs' && msg.toolData && (
                              <div className="mt-3 p-3 rounded-xl bg-black/60 border border-white/5 text-[11px] font-sans flex flex-col gap-2">
                                <div className="flex justify-between items-center text-cyan-300 font-bold font-mono text-[10px]">
                                  <span className="flex items-center gap-1"><FileText className="h-3 w-3" /> DOCS DRAFT</span>
                                  <span className="text-[8px] bg-cyan-950/40 text-cyan-400 px-1 py-0.5 rounded border border-cyan-500/20">WORKSPACE</span>
                                </div>
                                <div className="font-bold text-white/90">{msg.toolData.title}</div>
                                <div className="flex flex-col gap-1 text-[9px] text-white/50 pl-2 mt-1">
                                  {msg.toolData.sections.map((sec: string, secIdx: number) => (
                                    <div key={secIdx}>{sec}</div>
                                  ))}
                                </div>
                                <a
                                  href={msg.toolData.url}
                                  target="_blank"
                                  referrerPolicy="no-referrer"
                                  onClick={() => sound.playGlass()}
                                  className="py-1.5 rounded bg-cyan-500 hover:bg-cyan-600 text-black font-bold font-mono text-[9px] tracking-wider text-center transition-all mt-1"
                                >
                                  OPEN GOOGLE DOCS OUTLINE
                                </a>
                              </div>
                            )}

                            {isZero && msg.toolRender === 'research' && msg.toolData && (
                              <div className="mt-3 p-3 rounded-xl bg-black/60 border border-white/5 text-[11px] flex flex-col gap-2">
                                <div className="text-purple-300 font-bold font-mono text-[10px] flex items-center gap-1">
                                  <Search className="h-3 w-3" />
                                  <span>RESEARCH REPORT: {msg.toolData.company}</span>
                                </div>
                                <p className="text-[9.5px] text-white/60 leading-snug">{msg.toolData.research}</p>
                                <div className="mt-1 pb-1 border-t border-white/5 pt-2">
                                  <span className="text-[8.5px] font-mono text-purple-400 block mb-1">MOCK INTERVIEW TOPICS:</span>
                                  <div className="flex flex-col gap-1.5 text-[9px] text-white/50 italic pl-2">
                                    {msg.toolData.questions.map((q: string, qIdx: number) => (
                                      <div key={qIdx}>"{q}"</div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Dynamic reasoning explanation */}
                            {isZero && msg.reasoning && (
                              <div className="mt-2.5 p-2 rounded-lg bg-purple-950/25 border border-purple-500/10 text-[8px] font-mono">
                                <div className="flex items-center gap-1.5 text-purple-400 font-bold uppercase tracking-wider mb-1">
                                  <Brain className="h-2.5 w-2.5 text-purple-400 animate-pulse animate-duration-2000" />
                                  <span>KROSS REASONING PROTOCOL</span>
                                </div>
                                <p className="text-white/60 leading-normal pl-2 border-l border-purple-500/20 italic">{msg.reasoning}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    {isThinking && (() => {
                      // Determine agent step statuses dynamically based on the current thinkingState string
                      const lowerState = thinkingState.toLowerCase();
                      const isPlanner = lowerState.includes('planner') || lowerState.includes('orchestrating');
                      const isResearch = lowerState.includes('memory') || lowerState.includes('research');
                      const isScheduler = lowerState.includes('scheduler') || lowerState.includes('cognitive') || lowerState.includes('aligning') || lowerState.includes('co-pilot');
                      const isVerification = lowerState.includes('verification') || lowerState.includes('validating');

                      const steps = [
                        { id: 'p', label: 'Planner', status: isPlanner ? 'running' : (isResearch || isScheduler || isVerification ? 'completed' : 'idle'), desc: 'Deconstructing instruction vector...' },
                        { id: 'r', label: 'Research', status: isResearch ? 'running' : (isScheduler || isVerification ? 'completed' : 'idle'), desc: 'Querying semantic memory graph...' },
                        { id: 's', label: 'Scheduler', status: isScheduler ? 'running' : (isVerification ? 'completed' : 'idle'), desc: 'Allocating deep-work priority slots...' },
                        { id: 'v', label: 'Verification', status: isVerification ? 'running' : 'idle', desc: 'Verifying 1.59 spatial boundary layouts...' }
                      ];

                      return (
                        <div className="flex flex-col gap-2 items-start w-full max-w-[92%] mt-2">
                          <div className="flex items-center gap-1.5 text-[8px] font-mono text-white/30 uppercase tracking-widest">
                            <Bot className="h-3 w-3 text-purple-400 animate-spin" />
                            <span>KROSS ORCHESTRATOR IN PROGRESS</span>
                          </div>
                          
                          <div className="w-full rounded-2xl border border-white/10 bg-white/[0.02] backdrop-blur-md p-3 flex flex-col gap-2 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
                            {steps.map((st) => (
                              <div key={st.id} className="flex gap-2 items-start text-[10px] font-mono">
                                <div className="mt-0.5 flex items-center justify-center shrink-0">
                                  {st.status === 'running' ? (
                                    <div className="h-2.5 w-2.5 rounded-full border border-purple-400 border-t-transparent animate-spin" />
                                  ) : st.status === 'completed' ? (
                                    <Check className="h-2.5 w-2.5 text-emerald-400" />
                                  ) : (
                                    <div className="h-1.5 w-1.5 rounded-full bg-white/10 mt-0.5 mx-0.5" />
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex justify-between items-center">
                                    <span className={`text-[9px] font-bold ${
                                      st.status === 'running' ? 'text-purple-300' : st.status === 'completed' ? 'text-emerald-400/80' : 'text-white/30'
                                    }`}>
                                      {st.label} Agent
                                    </span>
                                    <span className={`text-[7px] tracking-wider uppercase ${
                                      st.status === 'running' ? 'text-cyan-400 animate-pulse' : st.status === 'completed' ? 'text-emerald-500/70' : 'text-white/20'
                                    }`}>
                                      {st.status}
                                    </span>
                                  </div>
                                  {st.status === 'running' && (
                                    <p className="text-[8px] text-white/50 leading-snug mt-0.5">
                                      {st.desc}
                                    </p>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })()}

                    <div ref={chatEndRef} />
                  </div>
                </>
              )}

              {/* TAB 2: Smart Meeting Mode */}
              {activeTab === 'meeting' && (
                <div className="flex-1 flex flex-col gap-4 font-sans select-none">
                  <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex flex-col gap-3">
                    <div className="flex justify-between items-center border-b border-white/5 pb-2">
                      <span className="text-[10px] font-mono tracking-widest text-cyan-400 font-bold uppercase">SMART MEETING MANAGER</span>
                      {meetingState === 'active' && (
                        <span className="text-[8px] font-mono bg-red-950/40 text-red-400 border border-red-500/20 px-1.5 py-0.5 rounded animate-pulse font-bold">LIVE RECORDING</span>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5 font-mono text-[10px] text-white/60">
                      <div className="flex justify-between">
                        <span>AGENDA:</span>
                        <span className="text-white text-right max-w-[200px] truncate">{meetingAgenda}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>PARTICIPANTS:</span>
                        <span className="text-white text-right max-w-[200px] truncate">{meetingAttendees}</span>
                      </div>
                    </div>

                    {meetingState === 'idle' && (
                      <button
                        onClick={startMeeting}
                        className="py-2 rounded-xl bg-cyan-400 text-black hover:bg-cyan-300 font-mono text-[10px] font-bold tracking-wider transition-all"
                      >
                        COMMENCE MEETING PREPARATION
                      </button>
                    )}

                    {meetingState === 'active' && (
                      <div className="flex flex-col gap-2">
                        <div className="text-[8.5px] font-mono text-white/30 uppercase tracking-widest">LIVE MEETING ACTION LOG</div>
                        <div className="bg-black/60 p-2.5 rounded-xl max-h-36 overflow-y-auto border border-white/5 flex flex-col gap-1.5 text-[10px] font-mono text-white/50">
                          {meetingNotes.map((note, idx) => (
                            <div key={idx} className="leading-snug">{note}</div>
                          ))}
                        </div>

                        <div className="grid grid-cols-2 gap-2 mt-1">
                          <button
                            onClick={() => captureMeetingDecision('Halcyon agreed to the Net-20 Compromise stipulations')}
                            className="py-1.5 px-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 border border-white/10 text-[9px] font-mono"
                          >
                            + LOG DECISION
                          </button>
                          <button
                            onClick={() => captureMeetingActionItem('Draft master Net-20 concession agreement outline')}
                            className="py-1.5 px-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 border border-white/10 text-[9px] font-mono"
                          >
                            + LOG ACTION ITEM
                          </button>
                        </div>

                        <button
                          onClick={endMeeting}
                          className="py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white font-mono text-[10px] font-bold tracking-wider transition-all mt-1"
                        >
                          FINALIZE MEETING & FOLLOW-UP
                        </button>
                      </div>
                    )}

                    {meetingState === 'post' && (
                      <div className="flex flex-col gap-2 font-mono text-xs">
                        <div className="p-2.5 rounded bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 font-bold text-[10px] flex items-center gap-1.5">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>POST-MEETING BREIFING CONSTRUCTED</span>
                        </div>
                        
                        <div className="text-[9px] text-white/60">
                          <strong>Decisions:</strong> {meetingDecisions.join(', ') || 'Net-20 concession parameters established.'}
                        </div>
                        <div className="text-[9px] text-white/60 border-b border-white/5 pb-2">
                          <strong>Actions:</strong> {meetingActionItems.join(', ') || 'Task compiled: Draft net-20 concession agreement.'}
                        </div>

                        <div className="flex flex-col gap-1.5 mt-1">
                          <button
                            onClick={() => {
                              sound.playSuccess();
                              executeCommand('/email');
                            }}
                            className="py-2 rounded bg-white hover:bg-white/90 text-black text-[10px] font-bold uppercase transition-all text-center"
                          >
                            DRAFT FOLLOW-UP EMAIL
                          </button>
                          <button
                            onClick={() => {
                              sound.playGlass();
                              setMeetingState('idle');
                              setMeetingDecisions([]);
                              setMeetingActionItems([]);
                              setMeetingNotes([]);
                            }}
                            className="py-1.5 rounded bg-white/5 hover:bg-white/10 text-white/50 text-[8px] uppercase transition-all text-center border border-white/5"
                          >
                            START NEW SESSION PREP
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Smart prep checklist */}
                  <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex flex-col gap-3">
                    <span className="text-[10px] font-mono tracking-widest text-purple-400 font-bold uppercase block">MEETING PREPARATION CHECKS</span>
                    <div className="flex flex-col gap-2 text-[9.5px]">
                      <div className="flex gap-2 items-start text-white/50">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                        <span>Elena Brooks background parsed and mapped cleanly in Memory Space (+40 XP)</span>
                      </div>
                      <div className="flex gap-2 items-start text-white/50">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                        <span>Concession terms draft compiled based on legal requirements (+20 XP)</span>
                      </div>
                      <div className="flex gap-2 items-start text-white/80">
                        <Clock className="h-4 w-4 text-purple-400 shrink-0 mt-0.5" />
                        <span>Waiting for live meeting commencement to trigger audio recorder</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: Study Hub and Interview Simulators */}
              {activeTab === 'study-interview' && (
                <div className="flex-1 flex flex-col gap-4 font-sans select-none">
                  {/* Study Mode block */}
                  <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex flex-col gap-3">
                    <span className="text-[10px] font-mono tracking-widest text-amber-400 font-bold uppercase block border-b border-white/5 pb-1">STUDY MODE SUITE</span>
                    
                    <div className="flex flex-col gap-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-mono text-white/80">Goal Countdown:</span>
                        <span className="text-[10px] font-mono text-red-400 font-bold animate-pulse">3 DAYS (EXAM COOLDOWN)</span>
                      </div>
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-white/60">Weak Topic Analysis:</span>
                        <span className="text-amber-400 font-bold">WebGL Layout Constraints</span>
                      </div>
                      <div className="flex justify-between items-center text-[10px]">
                        <span className="text-white/60 font-mono">Daily Missions Complete:</span>
                        <span className="text-emerald-400 font-bold font-mono">2 / 3</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-2">
                      <button
                        onClick={() => executeCommand('/quiz')}
                        className="py-2 rounded-xl bg-amber-400/15 border border-amber-400/20 hover:bg-amber-400/25 text-amber-300 font-mono text-[9px] font-bold uppercase tracking-tight text-center"
                      >
                        LAUNCH MCQ QUIZ
                      </button>
                      <button
                        onClick={() => executeCommand('/flashcards')}
                        className="py-2 rounded-xl bg-cyan-400/15 border border-cyan-400/20 hover:bg-cyan-400/25 text-cyan-300 font-mono text-[9px] font-bold uppercase tracking-tight text-center"
                      >
                        SWIPE FLASHCARDS
                      </button>
                    </div>
                  </div>

                  {/* Interview Mode Block */}
                  <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex flex-col gap-3">
                    <span className="text-[10px] font-mono tracking-widest text-emerald-400 font-bold uppercase block border-b border-white/5 pb-1">INTERVIEW READY MODULE</span>
                    
                    <div className="flex flex-col gap-1.5 font-mono text-[10px]">
                      <div className="flex justify-between">
                        <span>RESUME AUDIT:</span>
                        <span className="text-emerald-400 font-bold">100% COMPLIANT</span>
                      </div>
                      <div className="flex justify-between">
                        <span>CONFIDENCE COEFFICIENT:</span>
                        <span className="text-white font-bold">{interviewConfidence}%</span>
                      </div>
                    </div>

                    {interviewStep === 0 ? (
                      <div className="flex flex-col gap-2 mt-1">
                        <p className="text-[9.5px] text-white/50 leading-normal">
                          Engage our interactive interview simulator covering commercial negotiation, system design and contract compliance.
                        </p>
                        <button
                          onClick={() => {
                            sound.playSuccess();
                            setInterviewStep(1);
                            addLog('Learning Agent: Initiated Halcyon mock interview sequence.', 'success');
                          }}
                          className="py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black font-mono text-[10px] font-bold uppercase tracking-wider text-center"
                        >
                          COMMENCE MOCK SIMULATOR
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2 bg-black/40 p-2.5 rounded-xl border border-white/5 text-[10.5px]">
                        <div className="flex justify-between text-[8px] text-white/30">
                          <span>QUESTION 0{interviewStep} OF 3</span>
                          <span className="text-emerald-400">CONFIDENCE: {interviewConfidence}%</span>
                        </div>
                        
                        <div className="font-sans italic text-white/90 mt-1 leading-snug">
                          {interviewStep === 1 && '"How do you negotiate high-stakes concession clauses with client partners like Elena Brooks?"'}
                          {interviewStep === 2 && '"How do you ensure your client-side UI layouts preserve responsive standard Credit Card Gold ratios?"'}
                          {interviewStep === 3 && '"How would you debug bundle bloat in a production container node stack?"'}
                        </div>

                        <textarea
                          placeholder="Type or dictate your behavioral response..."
                          className="w-full bg-white/[0.02] border border-white/10 rounded-lg p-2 text-[10px] text-white mt-1.5 focus:outline-none focus:ring-1 focus:ring-emerald-400 resize-none"
                          rows={2.5}
                          value={interviewAnswers[interviewStep] || ''}
                          onChange={(e) => setInterviewAnswers({ ...interviewAnswers, [interviewStep]: e.target.value })}
                        />

                        <div className="flex gap-2 mt-1">
                          <button
                            onClick={() => {
                              sound.playGlass();
                              // Rate response dynamically
                              const answer = interviewAnswers[interviewStep] || '';
                              let ratingBonus = answer.length > 20 ? 8 : 2;
                              setInterviewConfidence(prev => Math.min(98, prev + ratingBonus));
                              if (interviewStep < 3) {
                                setInterviewStep(interviewStep + 1);
                              } else {
                                sound.playSuccess();
                                setInterviewStep(0);
                                addLog(`Learning Agent: Finished mock interview. End confidence score: ${interviewConfidence}%`, 'success');
                                executeCommand('/explain');
                              }
                            }}
                            className="flex-1 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-mono text-[9px] rounded border border-emerald-500/20"
                          >
                            {interviewStep === 3 ? 'FINALIZE & SCORE' : 'SUBMIT RESPONSE'}
                          </button>
                          <button
                            onClick={() => {
                              sound.playWood();
                              setInterviewStep(0);
                              setInterviewConfidence(75);
                            }}
                            className="px-2 py-1 bg-white/5 hover:bg-white/10 text-white/40 font-mono text-[9px] rounded"
                          >
                            CANCEL
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

            </div>

            {/* Input Form & Next Best Action Footer */}
            <div className="p-4 border-t border-white/10 bg-black/80 backdrop-blur-md flex flex-col gap-3">
              
              {/* Next Best Action Banner */}
              <div className="p-3 rounded-xl bg-gradient-to-r from-cyan-950/20 to-blue-950/10 border border-cyan-500/20 text-[10px] flex items-center justify-between gap-3 leading-relaxed shadow-[0_2px_12px_rgba(6,182,212,0.05)] relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-[2px] h-full bg-cyan-400" />
                <div className="flex items-start gap-2">
                  <div className="h-5 w-5 rounded bg-cyan-400/10 flex items-center justify-center shrink-0 mt-0.5 border border-cyan-400/10">
                    <Activity className="h-3 w-3 text-cyan-400 animate-pulse" />
                  </div>
                  <div>
                    <span className="text-cyan-400 text-[8px] font-mono uppercase tracking-widest block font-bold mb-0.5">Next Best Action</span>
                    <span className="text-white/90">Draft concessions proposal email for Elena Brooks.</span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    sound.playSuccess();
                    executeCommand('/email');
                  }}
                  className="px-3 py-1.5 text-[9px] font-mono font-bold bg-cyan-400 text-black hover:bg-cyan-300 rounded-md transition-all shrink-0 cursor-pointer shadow-md shadow-cyan-400/20 hover:scale-105 active:scale-95"
                >
                  EXECUTE
                </button>
              </div>

              {/* Chat Send input form */}
              <form onSubmit={handleSendChat} className="flex gap-2 relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-500/15 to-cyan-500/15 rounded-full blur opacity-0 group-focus-within:opacity-100 transition-opacity duration-500" />
                <input
                  type="text"
                  placeholder="Type anything, or '/' to list commands..."
                  className="relative flex-1 bg-black/60 border border-white/10 rounded-full px-4 py-2.5 text-xs text-white placeholder:text-white/20 focus:outline-none focus:border-cyan-400/50 font-sans transition-all"
                  value={chatInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    setChatInput(val);
                    if (val === '/') {
                      sound.playGlass();
                      setIsPaletteOpen(true);
                    }
                  }}
                />
                <button
                  type="submit"
                  className="relative h-9 w-9 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white flex items-center justify-center cursor-pointer shadow-lg shadow-purple-500/20 transition-all duration-300 active:scale-95 shrink-0"
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Command Palette Dialog overlay */}
      <AnimatePresence>
        {isPaletteOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#050C16] border border-white/10 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl flex flex-col font-sans"
            >
              {/* Search bar */}
              <div className="flex items-center gap-3 p-4 border-b border-white/10 bg-black/40">
                <Search className="h-4 w-4 text-white/40" />
                <input
                  type="text"
                  placeholder="Search autonomous commands (e.g. /rescue, /schedule)..."
                  className="flex-1 bg-transparent border-0 focus:outline-none text-white text-xs placeholder:text-white/30"
                  value={paletteSearch}
                  onChange={e => setPaletteSearch(e.target.value)}
                  autoFocus
                />
                <button
                  onClick={() => setIsPaletteOpen(false)}
                  className="text-white/40 hover:text-white transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Commands List */}
              <div className="max-h-64 overflow-y-auto p-2 flex flex-col gap-1">
                {filteredCommands.length === 0 ? (
                  <div className="text-center py-8 text-white/30 text-xs italic font-mono">
                    No commands matched search parameter.
                  </div>
                ) : (
                  filteredCommands.map((item) => (
                    <button
                      key={item.cmd}
                      onClick={() => handleCommandSelect(item.cmd)}
                      className="w-full text-left p-2.5 rounded-lg hover:bg-white/5 transition-all flex items-center justify-between text-xs group cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono font-bold text-cyan-300 group-hover:text-cyan-200">{item.cmd}</span>
                        <span className="text-white/50">{item.desc}</span>
                      </div>
                      <ChevronRight className="h-3.5 w-3.5 text-white/20 group-hover:text-cyan-400 group-hover:translate-x-0.5 transition-all" />
                    </button>
                  ))
                )}
              </div>

              <div className="p-3 bg-black/60 border-t border-white/5 text-[9px] font-mono text-white/30 text-center uppercase tracking-widest">
                Press ESC to exit • Toggled with CTRL+K anywhere
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
