import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Flame, 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Trash2, 
  Pin, 
  Clock, 
  BookOpen, 
  Brain, 
  Check, 
  X,
  Music,
  Plus,
  Compass,
  Heart,
  Award,
  Trophy,
  Smile,
  RefreshCw,
  Zap,
  CheckCircle2,
  Bookmark
} from 'lucide-react';
import { sound } from '../components/ZERO/SoundEngine';

// Sound Helper for Study Hub Specific Audio Synthesizer
class StudySynth {
  private ctx: AudioContext | null = null;
  private currentSource: any = null;
  private binuaralOsc: any = null;
  private rainSource: any = null;
  private crackleSource: any = null;
  private gainNode: GainNode | null = null;
  private rainGainNode: GainNode | null = null;
  private crackleGainNode: GainNode | null = null;

  // Persisted state levels so they don't reset when switching beats
  private volLevel: number = 0.12;
  private rainLevel: number = 0.18;
  private crackleLevel: number = 0.25;

  public setVolume(val: number) {
    this.volLevel = val;
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setValueAtTime(val, this.ctx.currentTime);
    }
  }

  public setRainVolume(val: number) {
    this.rainLevel = val;
    if (this.rainGainNode && this.ctx) {
      this.rainGainNode.gain.setValueAtTime(val, this.ctx.currentTime);
    }
  }

  public setCrackleVolume(val: number) {
    this.crackleLevel = val;
    if (this.crackleGainNode && this.ctx) {
      this.crackleGainNode.gain.setValueAtTime(val, this.ctx.currentTime);
    }
  }

  public startBeat(type: 'lofi' | 'cyber' | 'theta' | 'alpha') {
    this.stop();
    try {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const ctx = this.ctx;
      this.gainNode = ctx.createGain();
      this.gainNode.gain.setValueAtTime(this.volLevel, ctx.currentTime);

      if (type === 'lofi') {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(95, ctx.currentTime);
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(99, ctx.currentTime);
        
        // Let's add a slow breathing LFO (0.08Hz) to the oscillator gains so they swell gently like breathing
        const lfo = ctx.createOscillator();
        lfo.frequency.setValueAtTime(0.08, ctx.currentTime);
        const lfoGain = ctx.createGain();
        lfoGain.gain.setValueAtTime(0.05, ctx.currentTime);
        lfo.connect(lfoGain);
        
        const droneGain = ctx.createGain();
        droneGain.gain.setValueAtTime(0.15, ctx.currentTime);
        lfoGain.connect(droneGain.gain);
        
        osc1.connect(droneGain);
        osc2.connect(droneGain);
        droneGain.connect(this.gainNode);
        
        osc1.start();
        osc2.start();
        lfo.start();
        this.currentSource = osc1;
        this.binuaralOsc = osc2;

        // Cabin Rain (filtered pink noise)
        const bufferSize = ctx.sampleRate * 2;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          output[i] = (lastOut * 0.95 + white * 0.05);
          lastOut = output[i];
        }
        
        const rainSource = ctx.createBufferSource();
        rainSource.buffer = noiseBuffer;
        rainSource.loop = true;
        
        const rainFilter = ctx.createBiquadFilter();
        rainFilter.type = 'lowpass';
        rainFilter.frequency.setValueAtTime(450, ctx.currentTime);
        
        this.rainGainNode = ctx.createGain();
        this.rainGainNode.gain.setValueAtTime(this.rainLevel, ctx.currentTime);
        
        rainSource.connect(rainFilter);
        rainFilter.connect(this.rainGainNode);
        this.rainGainNode.connect(this.gainNode);
        
        rainSource.start();
        this.rainSource = rainSource;

        // Warm Campfire/Vinyl Crackle
        const crackleBuffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
        const crackleOut = crackleBuffer.getChannelData(0);
        for (let i = 0; i < crackleBuffer.length; i++) {
          if (Math.random() < 0.00015) {
            crackleOut[i] = (Math.random() > 0.5 ? 1 : -1) * (0.3 + Math.random() * 0.5);
          } else {
            crackleOut[i] = 0;
          }
          crackleOut[i] += (Math.random() * 2 - 1) * 0.015;
        }
        
        const crackleSource = ctx.createBufferSource();
        crackleSource.buffer = crackleBuffer;
        crackleSource.loop = true;
        
        const crackleFilter = ctx.createBiquadFilter();
        crackleFilter.type = 'highpass';
        crackleFilter.frequency.setValueAtTime(1200, ctx.currentTime);
        
        this.crackleGainNode = ctx.createGain();
        this.crackleGainNode.gain.setValueAtTime(this.crackleLevel, ctx.currentTime);
        
        crackleSource.connect(crackleFilter);
        crackleFilter.connect(this.crackleGainNode);
        this.crackleGainNode.connect(this.gainNode);
        
        crackleSource.start();
        this.crackleSource = crackleSource;
      } else if (type === 'theta') {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        osc1.type = 'triangle';
        osc1.frequency.setValueAtTime(120, ctx.currentTime);
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(126, ctx.currentTime);
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(150, ctx.currentTime);
        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(this.gainNode);
        osc1.start();
        osc2.start();
        this.currentSource = osc1;
        this.binuaralOsc = osc2;
      } else if (type === 'alpha') {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(140, ctx.currentTime);
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(150, ctx.currentTime);
        osc1.connect(this.gainNode);
        osc2.connect(this.gainNode);
        osc1.start();
        osc2.start();
        this.currentSource = osc1;
        this.binuaralOsc = osc2;
      } else if (type === 'cyber') {
        const bufferSize = ctx.sampleRate * 2;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }
        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(800, ctx.currentTime);
        filter.Q.setValueAtTime(1.5, ctx.currentTime);
        whiteNoise.connect(filter);
        filter.connect(this.gainNode);
        whiteNoise.start();
        this.currentSource = whiteNoise as any;
      }
      this.gainNode.connect(ctx.destination);
    } catch (e) {
      console.warn('Synth error', e);
    }
  }

  public stop() {
    try {
      if (this.currentSource) {
        this.currentSource.stop();
        this.currentSource = null;
      }
      if (this.binuaralOsc) {
        this.binuaralOsc.stop();
        this.binuaralOsc = null;
      }
      if (this.rainSource) {
        this.rainSource.stop();
        this.rainSource = null;
      }
      if (this.crackleSource) {
        this.crackleSource.stop();
        this.crackleSource = null;
      }
      if (this.ctx) {
        this.ctx.close();
        this.ctx = null;
      }
    } catch (e) {}
  }
}

const studySynth = new StudySynth();

interface StudySpaceProps {
  isRescueMode: boolean;
  onStateChange: (state: 'white' | 'cyan' | 'blue' | 'violet' | 'emerald' | 'red') => void;
  addLog: (text: string, type: 'info' | 'success' | 'warning' | 'neural') => void;
  cognitiveState: string;
  selectedDesignId?: string;
  onDesignChange?: (id: string) => void;
  ingestedQuiz?: any[];
  ingestedFlashcards?: any[];
}

interface MatchCard {
  id: number;
  pairId: string;
  label: string;
  color: string;
  icon: any;
  isFlipped: boolean;
  isMatched: boolean;
}

interface StickyNote {
  id: string;
  text: string;
  color: 'yellow' | 'pink' | 'cyan' | 'lime';
  rotation: number;
}

export const StudySpace: React.FC<StudySpaceProps> = ({
  isRescueMode,
  onStateChange,
  addLog,
  cognitiveState,
  selectedDesignId = 'moonlight',
  onDesignChange,
  ingestedQuiz = [],
  ingestedFlashcards = []
}) => {
  // Colorful Welcoming State & XP tracking
  const [activeTab, setActiveTab] = useState<'timer' | 'match' | 'notes' | 'breathe' | 'quizzes'>('timer');
  const [xp, setXp] = useState(1240);

  // AI Generated Quizzes & Flashcards Hub States
  const [quizzesSubTab, setQuizzesSubTab] = useState<'quiz' | 'flashcards'>('quiz');
  const [currentQuizIndex, setCurrentQuizIndex] = useState<number>(0);
  const [selectedAnswerIndex, setSelectedAnswerIndex] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number>(0);
  const [quizFinished, setQuizFinished] = useState<boolean>(false);

  const [currentFlashcardIndex, setCurrentFlashcardIndex] = useState<number>(0);
  const [flashcardFlipped, setFlashcardFlipped] = useState<boolean>(false);
  const [streak, setStreak] = useState(5);
  const [level, setLevel] = useState(6);
  const [bubbleText, setBubbleText] = useState('Welcome to your cozy workspace! Let\'s fuel your mind with beautiful, calm focus energy. ✨');
  const [floatingPoints, setFloatingPoints] = useState<{ id: number; text: string; x: number; y: number }[]>([]);

  // New Cozy Accessory states
  const [fireplaceActive, setFireplaceActive] = useState<boolean>(false);
  const [coffeeActive, setCoffeeActive] = useState<boolean>(true);
  const [candleActive, setCandleActive] = useState<boolean>(false);

  // New Gratitude Jar state
  const [gratitudeText, setGratitudeText] = useState<string>('');
  const [gratitudes, setGratitudes] = useState<string[]>([
    'A quiet space to focus and write elegant code 💻',
    'Warm, immersive background audio vibes 🎧'
  ]);

  // Inspirational quotes
  const quotesList = [
    { quote: "The soul becomes dyed with the color of its thoughts.", author: "Marcus Aurelius" },
    { quote: "Simplicity is the ultimate sophistication.", author: "Leonardo da Vinci" },
    { quote: "Focus is a muscle, and you are building a temple of absolute craft.", author: "Zero OS" },
    { quote: "Design is not just what it looks like and feels like. Design is how it works.", author: "Steve Jobs" },
    { quote: "Do not seek to follow in the footsteps of the wise. Seek what they sought.", author: "Matsuo Bashō" },
    { quote: "In the midst of movement, keep stillness inside of you.", author: "Deepak Chopra" },
    { quote: "Quiet mind, quiet soul. Every pixel is a reflection of your dedication.", author: "Cozy Oracle" }
  ];
  const [currentQuoteIndex, setCurrentQuoteIndex] = useState<number>(0);

  // Dynamic theme styling matching the active background design
  const getThemeStyles = () => {
    switch (selectedDesignId) {
      case 'moonlight':
        return {
          containerBg: 'bg-indigo-950/20 backdrop-blur-2xl border border-indigo-500/15',
          textBase: 'text-indigo-100',
          textMuted: 'text-indigo-300/70',
          textHeading: 'text-white font-sans font-semibold tracking-tight',
          panelBg: 'bg-indigo-950/40 backdrop-blur-md border border-indigo-500/10 rounded-3xl',
          cardBg: 'bg-indigo-950/25 border border-indigo-500/10 rounded-2xl',
          tabActive: 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white shadow-lg shadow-indigo-500/20',
          tabInactive: 'text-indigo-300/90 hover:text-white hover:bg-indigo-500/10',
          btnPrimary: 'bg-indigo-600 hover:bg-indigo-500 text-white transition-all',
          btnSecondary: 'bg-indigo-950/50 hover:bg-indigo-900/50 text-indigo-200 border border-indigo-500/20',
          inputBg: 'bg-indigo-950/60 border border-indigo-500/15 text-indigo-100 placeholder-indigo-300/40',
          badge: 'bg-indigo-500/10 border border-indigo-500/25 text-indigo-300',
          speechBg: 'bg-indigo-950/40 border border-indigo-500/15 text-indigo-100',
          circleStroke: '#6366F1'
        };
      case 'minimal':
        return {
          containerBg: 'bg-slate-950/25 backdrop-blur-2xl border border-white/5',
          textBase: 'text-slate-100',
          textMuted: 'text-slate-400/80',
          textHeading: 'text-white font-sans font-medium tracking-tight',
          panelBg: 'bg-slate-950/40 backdrop-blur-md border border-white/5 rounded-3xl',
          cardBg: 'bg-slate-950/20 border border-white/5 rounded-2xl',
          tabActive: 'bg-white text-slate-950 font-medium shadow-lg',
          tabInactive: 'text-slate-400 hover:text-white hover:bg-white/5',
          btnPrimary: 'bg-white hover:bg-slate-100 text-slate-950 font-medium transition-all',
          btnSecondary: 'bg-slate-900/40 hover:bg-slate-800/40 text-slate-200 border border-white/5',
          inputBg: 'bg-slate-900/60 border border-white/5 text-slate-100 placeholder-slate-400/40',
          badge: 'bg-white/5 border border-white/10 text-slate-300',
          speechBg: 'bg-slate-950/40 border border-white/5 text-slate-100',
          circleStroke: '#F3F4F6'
        };
      case 'natural':
        return {
          containerBg: 'bg-emerald-950/15 backdrop-blur-2xl border border-emerald-500/10',
          textBase: 'text-emerald-100',
          textMuted: 'text-emerald-300/75',
          textHeading: 'text-emerald-50 font-sans font-semibold tracking-tight',
          panelBg: 'bg-emerald-950/30 backdrop-blur-md border border-emerald-500/10 rounded-3xl',
          cardBg: 'bg-emerald-950/20 border border-emerald-500/10 rounded-2xl',
          tabActive: 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/20',
          tabInactive: 'text-emerald-300 hover:text-white hover:bg-emerald-500/10',
          btnPrimary: 'bg-emerald-600 hover:bg-emerald-500 text-white transition-all',
          btnSecondary: 'bg-emerald-950/50 hover:bg-emerald-900/50 text-emerald-200 border border-emerald-500/20',
          inputBg: 'bg-emerald-950/60 border border-emerald-500/15 text-emerald-100 placeholder-emerald-300/40',
          badge: 'bg-emerald-500/10 border border-emerald-500/25 text-emerald-300',
          speechBg: 'bg-emerald-950/40 border border-emerald-500/15 text-emerald-100',
          circleStroke: '#10B981'
        };
      default:
        return {
          containerBg: 'bg-black/35 backdrop-blur-2xl border border-white/10',
          textBase: 'text-white/95',
          textMuted: 'text-white/40',
          textHeading: 'text-white font-sans font-semibold tracking-tight',
          panelBg: 'bg-black/45 backdrop-blur-md border border-white/5 rounded-3xl',
          cardBg: 'bg-black/25 border border-white/5 rounded-2xl',
          tabActive: 'bg-gradient-to-r from-rose-500 to-orange-400 text-white shadow-lg',
          tabInactive: 'text-white/50 hover:text-white hover:bg-white/5',
          btnPrimary: 'bg-amber-400 hover:bg-amber-500 text-slate-900 transition-all',
          btnSecondary: 'bg-white/5 hover:bg-white/10 text-white/90 border border-white/10',
          inputBg: 'bg-black/50 border border-white/15 text-white placeholder-white/30',
          badge: 'bg-white/5 border border-white/10 text-white/70',
          speechBg: 'bg-black/40 border border-white/10 text-white/95',
          circleStroke: '#F59E0B'
        };
    }
  };

  const theme = getThemeStyles();

  // Pomodoro states
  const [timerMinutes, setTimerMinutes] = useState(25);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [timerMode, setTimerMode] = useState<'work' | 'short' | 'long'>('work');
  const [totalSessions, setTotalSessions] = useState(3);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Audio beats states
  const [activeBeat, setActiveBeat] = useState<'none' | 'lofi' | 'cyber' | 'theta' | 'alpha'>('none');
  const visualizerCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Audio mixer states for custom Cozy Study Hum settings
  const [humVolume, setHumVolume] = useState(0.12);
  const [rainVolume, setRainVolume] = useState(0.18);
  const [crackleVolume, setCrackleVolume] = useState(0.25);

  useEffect(() => {
    studySynth.setVolume(humVolume);
  }, [humVolume]);

  useEffect(() => {
    studySynth.setRainVolume(rainVolume);
  }, [rainVolume]);

  useEffect(() => {
    studySynth.setCrackleVolume(crackleVolume);
  }, [crackleVolume]);

  // Memory match game state
  const [cards, setCards] = useState<MatchCard[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [matchScore, setMatchScore] = useState(0);
  const [gameWon, setGameWon] = useState(false);

  // Sticky notes state
  const [stickies, setStickies] = useState<StickyNote[]>([
    { id: '1', text: '🎨 Complete UI layout grid using exact proportions', color: 'yellow', rotation: -3 },
    { id: '2', text: '🎵 Test Cozy Lofi Beat audio stream during Pomodoros', color: 'pink', rotation: 2 },
    { id: '3', text: '🚀 Deliver Elena Brooks contract compromise proposal', color: 'cyan', rotation: -1 }
  ]);
  const [newNoteText, setNewNoteText] = useState('');
  const [noteColor, setNoteColor] = useState<'yellow' | 'pink' | 'cyan' | 'lime'>('yellow');

  // Trigger floating XP popup points animation
  const spawnXpPoints = (pointsText: string, clientX?: number, clientY?: number) => {
    const id = Date.now() + Math.random();
    const x = clientX || Math.floor(Math.random() * 200) + 100;
    const y = clientY || Math.floor(Math.random() * 100) + 50;
    setFloatingPoints(prev => [...prev, { id, text: pointsText, x, y }]);
    setTimeout(() => {
      setFloatingPoints(prev => prev.filter(p => p.id !== id));
    }, 1500);
  };

  // Helper companion reactions
  const OllieTalks = (text: string) => {
    setBubbleText(text);
  };

  // Sound Synth for visualizer (beautiful glowing waves)
  useEffect(() => {
    const canvas = visualizerCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let phase = 0;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const isPlaying = activeBeat !== 'none';
      const amp = isPlaying ? 30 : 6;
      const freqMultiplier = isPlaying ? 0.04 : 0.015;
      const speed = isPlaying ? 0.07 : 0.008;

      // Draw beautiful bright overlapping sinusoids
      const waves = [
        { color: 'rgba(255, 110, 180, 0.55)', offset: 0, ampScalar: 1.0 }, // bright pink
        { color: 'rgba(6, 182, 212, 0.45)', offset: Math.PI / 2.5, ampScalar: 0.8 }, // cyber cyan
        { color: 'rgba(251, 191, 36, 0.4)', offset: Math.PI * 1.2, ampScalar: 0.6 } // yellow amber
      ];

      waves.forEach(w => {
        ctx.beginPath();
        ctx.strokeStyle = w.color;
        ctx.lineWidth = 3;
        for (let x = 0; x < canvas.width; x++) {
          const y = canvas.height / 2 + Math.sin(x * freqMultiplier + phase + w.offset) * amp * w.ampScalar;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      phase += speed;
      animationFrameRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [activeBeat]);

  // Pomodoro Tick Engine
  useEffect(() => {
    if (timerActive) {
      timerIntervalRef.current = setInterval(() => {
        if (timerSeconds > 0) {
          setTimerSeconds(timerSeconds - 1);
        } else if (timerMinutes > 0) {
          setTimerMinutes(timerMinutes - 1);
          setTimerSeconds(59);
        } else {
          // Timer Cycle Completed!
          sound.playGlass();
          setTimerActive(false);
          const bonusXp = timerMode === 'work' ? 150 : 50;
          setXp(prev => prev + bonusXp);
          spawnXpPoints(`+${bonusXp} XP Focus Done!`);
          addLog(`Focus session successfully completed! Earned +${bonusXp} XP`, 'success');

          if (timerMode === 'work') {
            setTotalSessions(prev => prev + 1);
            setTimerMode('short');
            setTimerMinutes(5);
            OllieTalks("Amazing job! Your study sprint is finished. Time for a refreshing break! 🥛");
            onStateChange('emerald');
          } else {
            setTimerMode('work');
            setTimerMinutes(25);
            OllieTalks("Break time over. Ready to dive back in with glowing energy? Let's go! 🚀");
            onStateChange('cyan');
          }
        }
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [timerActive, timerMinutes, timerSeconds, timerMode]);

  // Init Match Game cards
  const initMatchGame = () => {
    sound.playWood();
    const gameItems = [
      { pairId: 'brain', label: 'Idea Storming', color: 'bg-rose-500 text-white shadow-rose-500/20', icon: Brain },
      { pairId: 'spark', label: 'Pixel Craft', color: 'bg-amber-400 text-slate-900 shadow-amber-400/20', icon: Sparkles },
      { pairId: 'compass', label: 'Layout Grid', color: 'bg-cyan-500 text-white shadow-cyan-500/20', icon: Compass },
      { pairId: 'heart', label: 'User Love', color: 'bg-pink-500 text-white shadow-pink-500/20', icon: Heart }
    ];

    // Duplicate list and shuffle
    const duplicated = [...gameItems, ...gameItems].map((item, index) => ({
      ...item,
      id: index,
      isFlipped: false,
      isMatched: false
    }));

    // Shuffle array
    const shuffled = duplicated.sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setSelectedIndices([]);
    setMatchScore(0);
    setGameWon(false);
    OllieTalks("Match the pairs to clear the board! It trains your spatial recall. 🧠");
  };

  useEffect(() => {
    initMatchGame();
  }, []);

  const handleCardClick = (idx: number) => {
    if (cards[idx].isFlipped || cards[idx].isMatched || selectedIndices.length >= 2) return;

    sound.playGlass();
    const newCards = [...cards];
    newCards[idx].isFlipped = true;
    setCards(newCards);

    const newIndices = [...selectedIndices, idx];
    setSelectedIndices(newIndices);

    if (newIndices.length === 2) {
      const [firstIdx, secondIdx] = newIndices;
      if (newCards[firstIdx].pairId === newCards[secondIdx].pairId) {
        // Matched!
        setTimeout(() => {
          newCards[firstIdx].isMatched = true;
          newCards[secondIdx].isMatched = true;
          setCards(newCards);
          setSelectedIndices([]);
          setMatchScore(prev => prev + 1);
          setXp(prev => prev + 40);
          spawnXpPoints("+40 XP Match!");
          sound.playGlass();
          OllieTalks("Spot on! Beautiful match! Keep matching! 🎉");

          // Check Win
          if (newCards.every(c => c.isMatched)) {
            setGameWon(true);
            setXp(prev => prev + 100);
            spawnXpPoints("+100 XP Victory Bonus!");
            sound.playGlass();
            OllieTalks("Magnificent! You conquered the board and powered your spatial logic nodes! 🏆");
            addLog("Brain Match board cleared. Calibrated memory pathways (+100 XP)", 'success');
          }
        }, 600);
      } else {
        // Mis-matched
        setTimeout(() => {
          newCards[firstIdx].isFlipped = false;
          newCards[secondIdx].isFlipped = false;
          setCards(newCards);
          setSelectedIndices([]);
          OllieTalks("Ah, almost! Keep track of where they are! 🧐");
        }, 1100);
      }
    }
  };

  // Timer Handlers
  const handleStartTimer = () => {
    sound.playAir();
    setTimerActive(!timerActive);
    if (!timerActive) {
      OllieTalks("Your study flow timer is running. Relax, keep your focus bright! 📖");
      onStateChange('blue');
    } else {
      OllieTalks("Sequence paused. Take a sip of water or stretch! 💧");
      onStateChange('white');
    }
  };

  const handleResetTimer = () => {
    sound.playWood();
    setTimerActive(false);
    setTimerSeconds(0);
    if (timerMode === 'work') {
      setTimerMinutes(25);
    } else if (timerMode === 'short') {
      setTimerMinutes(5);
    } else {
      setTimerMinutes(15);
    }
    OllieTalks("Timer reset. Ready whenever you are! Let's build amazing things.");
  };

  const selectTimerMode = (mode: 'work' | 'short' | 'long') => {
    sound.playWood();
    setTimerActive(false);
    setTimerMode(mode);
    setTimerSeconds(0);
    if (mode === 'work') {
      setTimerMinutes(25);
      onStateChange('cyan');
      OllieTalks("Set to 25-minute deep focus sprint. Perfect blocks of flow! ⚙️");
    } else if (mode === 'short') {
      setTimerMinutes(5);
      onStateChange('emerald');
      OllieTalks("5-minute rapid break mode activated. Stretch and refresh! 🍉");
    } else {
      setTimerMinutes(15);
      onStateChange('violet');
      OllieTalks("15-minute relaxation mode activated. Deep recovery. 🌌");
    }
  };

  const handleBeatChange = (beat: 'lofi' | 'cyber' | 'theta' | 'alpha') => {
    sound.playWood();
    if (activeBeat === beat) {
      studySynth.stop();
      setActiveBeat('none');
      OllieTalks("Silent study environment enabled. Absolute tranquility.");
    } else {
      studySynth.startBeat(beat);
      setActiveBeat(beat);
      OllieTalks(`Playing customized ${beat.toUpperCase()} waves to enhance alpha brain waves. 🎵`);
      
      if (beat === 'lofi') onStateChange('violet');
      if (beat === 'cyber') onStateChange('cyan');
      if (beat === 'theta') onStateChange('blue');
      if (beat === 'alpha') onStateChange('emerald');
    }
  };

  // Pin Note
  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;

    sound.playGlass();
    const newNote: StickyNote = {
      id: 'note_' + Date.now(),
      text: newNoteText,
      color: noteColor,
      rotation: Math.floor(Math.random() * 8) - 4
    };

    setStickies(prev => [newNote, ...prev]);
    setNewNoteText('');
    setXp(prev => prev + 20);
    spawnXpPoints("+20 XP Note Pinned!");
    OllieTalks("Pinned to the whiteboard! Keep track of those big goals! 🎯");
    addLog(`Pinned sticky target to whiteboard (+20 XP)`, 'info');
  };

  // Delete Note
  const handleDeleteNote = (id: string) => {
    sound.playWood();
    setStickies(prev => prev.filter(st => st.id !== id));
    OllieTalks("Cleaned up! Sticky wall is nice and organized.");
  };

  return (
    <div className={`w-full font-sans pb-12 relative max-w-5xl mx-auto transition-all duration-500 ${theme.textBase}`}>
      
      {/* Floating XP Score Popups Canvas-less overlay */}
      <AnimatePresence>
        {floatingPoints.map(p => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: p.y, x: p.x, scale: 0.8 }}
            animate={{ opacity: 1, y: p.y - 80, scale: 1.2 }}
            exit={{ opacity: 0, scale: 1.4 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className="absolute pointer-events-none z-50 bg-gradient-to-r from-amber-400 to-orange-500 text-slate-900 font-bold px-3 py-1.5 rounded-full text-xs shadow-lg flex items-center gap-1"
          >
            <Zap className="h-3 w-3 fill-current" />
            {p.text}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Main Invisible/Liquid-Glass Floating Container */}
      <div className="w-full relative flex flex-col gap-6 md:gap-8 transition-all duration-500">
        
        {/* Soft Glowing Atmosphere Background Fireplace */}
        {fireplaceActive && (
          <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-orange-500/10 via-transparent to-transparent pointer-events-none transition-all duration-700" />
        )}

        {/* Playful Decorative Top Tint Ribbon */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-pink-500/40 via-amber-400/40 to-cyan-500/40" />

        {/* Steaming Coffee accessory indicator */}
        {coffeeActive && (
          <div className="absolute top-4 right-4 hidden sm:flex items-center gap-2 bg-black/25 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/5 shadow-inner">
            <span className="text-sm select-none animate-pulse">☕</span>
            <div className="flex flex-col justify-end h-3 w-3 relative">
              {[1, 2, 3].map((i) => (
                <motion.div
                  key={i}
                  animate={{
                    y: [0, -7],
                    opacity: [0, 0.8, 0],
                    x: [0, i % 2 === 0 ? 1.5 : -1.5, 0]
                  }}
                  transition={{
                    duration: 2.2,
                    repeat: Infinity,
                    delay: i * 0.7,
                    ease: "easeInOut"
                  }}
                  className="absolute left-1/2 bottom-0 w-0.5 h-2 bg-white/30 rounded-full blur-[0.5px]"
                />
              ))}
            </div>
            <span className="text-[8px] font-mono uppercase tracking-widest text-white/60">Brewing Cozy Focus</span>
          </div>
        )}

        {/* Candle accessory indicator */}
        {candleActive && (
          <div className="absolute top-4 right-4 sm:right-40 flex items-center gap-2 bg-black/25 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/5 shadow-inner">
            <span className="text-xs select-none animate-pulse">🕯️</span>
            <motion.div
              animate={{ opacity: [0.6, 1, 0.7, 1, 0.6], scale: [0.95, 1.05, 0.98, 1.02, 0.95] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_#FBBF24]"
            />
            <span className="text-[8px] font-mono uppercase tracking-widest text-white/60">Candle Lit</span>
          </div>
        )}

        {/* 1. Header with Stats & Companion Buddy */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-white/10">
          <div>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-instrument font-light text-white leading-[0.95] tracking-tight">
              Study Hub
            </h1>
            <p className="text-xs font-medium text-zinc-500 font-sans uppercase tracking-[0.08em] mt-3">An oasis for immersive focus & cognitive companion</p>
          </div>

          {/* XP & Streak Dashboard badges */}
          <div className="flex items-center gap-3 flex-wrap">
            {/* Daily Streak */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-orange-500/10 border border-orange-500/20 text-orange-400 font-bold text-xs shadow-sm">
              <Flame className="h-4 w-4 text-orange-400 animate-pulse fill-current" />
              <span>{streak} DAY STREAK</span>
            </div>

            {/* Brain Power Level */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-400 font-bold text-xs shadow-sm">
              <Brain className="h-4 w-4 text-purple-400" />
              <span>LEVEL {level}</span>
            </div>

            {/* Current XP Score with spark animation */}
            <div className="relative group overflow-hidden bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-extrabold px-4 py-1.5 rounded-2xl text-xs shadow-md shadow-cyan-400/10">
              <span className="relative z-10 flex items-center gap-1">
                <Zap className="h-3.5 w-3.5 fill-white" />
                {xp} XP
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-amber-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </div>
          </div>
        </div>

        {/* CUTE COMPANION SPEECH BUBBLE ROW */}
        <div className={`border rounded-3xl p-4 flex flex-row items-center gap-4 shadow-sm relative transition-all duration-300 ${theme.speechBg}`}>
          <div className="relative flex-shrink-0">
            {/* Companion Visual "Ollie" Owl mascot */}
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-pink-500 flex items-center justify-center text-2.5xl shadow-md border-2 border-white/20 relative animate-bounce" style={{ animationDuration: '4s' }}>
              🦉
              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-black/30 flex items-center justify-center">
                <Smile className="h-3.5 w-3.5 text-white" />
              </div>
            </div>
          </div>
          
          <div className="flex-1 relative">
            <span className="text-zinc-500 text-[10px] font-sans font-medium tracking-wide block mb-0.5">Ollie the Study Buddy says:</span>
            <p className="text-sm font-medium leading-relaxed text-white/95">
              {bubbleText}
            </p>
          </div>
        </div>

        {/* Cozy Studio Atmosphere Accessories Toggle */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 rounded-3xl bg-white/5 border border-white/5 backdrop-blur-sm animate-fade-rise">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-400 animate-pulse" />
            <span className="text-xs font-semibold text-white/90">Personalize Cozy Atmosphere Props:</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => {
                sound.playGlass();
                setFireplaceActive(!fireplaceActive);
                OllieTalks(!fireplaceActive ? "Lit the virtual fireplace! Feel the cozy crackling warmth. 🔥" : "Extinguished the fireplace hearth.");
              }}
              className={`px-3 py-1.5 rounded-full text-[10px] font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
                fireplaceActive ? 'bg-orange-500/25 border border-orange-500/40 text-orange-300' : 'bg-white/5 hover:bg-white/10 text-white/60 border border-transparent'
              }`}
            >
              🔥 Fireplace {fireplaceActive ? 'ON' : 'OFF'}
            </button>
            <button
              onClick={() => {
                sound.playGlass();
                setCoffeeActive(!coffeeActive);
                OllieTalks(!coffeeActive ? "Piped a warm mug of focus coffee! ☕" : "Removed the coffee mug.");
              }}
              className={`px-3 py-1.5 rounded-full text-[10px] font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
                coffeeActive ? 'bg-amber-400/25 border border-amber-400/40 text-amber-300' : 'bg-white/5 hover:bg-white/10 text-white/60 border border-transparent'
              }`}
            >
              ☕ Cozy Coffee {coffeeActive ? 'ON' : 'OFF'}
            </button>
            <button
              onClick={() => {
                sound.playGlass();
                setCandleActive(!candleActive);
                OllieTalks(!candleActive ? "Lit a peaceful flickering candle. Breathe deeply! 🕯️" : "Blew out the zen candle.");
              }}
              className={`px-3 py-1.5 rounded-full text-[10px] font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
                candleActive ? 'bg-yellow-400/25 border border-yellow-400/40 text-yellow-300' : 'bg-white/5 hover:bg-white/10 text-white/60 border border-transparent'
              }`}
            >
              🕯️ Zen Candle {candleActive ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Study Space Background Art Customizer Panel (Study BG) */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 rounded-3xl bg-white/5 border border-white/5 backdrop-blur-sm -mt-3 animate-fade-rise-delay">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-cyan-400 animate-pulse" />
            <span className="text-xs font-semibold text-white/90">Cozy Study Background Art (Study BG):</span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {[
              { id: 'moonlight', name: 'Moonlight Mode 🌙' },
              { id: 'minimal', name: 'Focus/Minimal ✨' },
              { id: 'natural', name: 'Natural Mode 🌿' }
            ].map((design) => {
              const isSelected = selectedDesignId === design.id;
              return (
                <button
                  key={design.id}
                  onClick={() => {
                    sound.playGlass();
                    if (onDesignChange) {
                      onDesignChange(design.id);
                      OllieTalks(`Perfect choice! Ambient study background changed to ${design.name}. 🎨`);
                    }
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-[10px] font-bold cursor-pointer transition-all ${
                    isSelected 
                      ? 'bg-gradient-to-r from-pink-500 to-amber-400 text-slate-950 scale-102 font-extrabold shadow-md' 
                      : 'bg-white/5 hover:bg-white/10 text-white/70 border border-transparent'
                  }`}
                >
                  {design.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. BRIGHT COMPACT TAB CONTROLLER BAR */}
        <div className="flex p-1.5 bg-black/55 backdrop-blur-md rounded-full max-w-4xl mx-auto w-full gap-1.5 shadow-lg border border-white/10">
          {(['timer', 'match', 'notes', 'breathe', 'quizzes'] as const).map(tab => {
            const isActive = activeTab === tab;
            let label = 'Pomodoro Timer ⏱️';
            let activeColor = theme.tabActive;
            if (tab === 'match') {
              label = 'Brain Match 🧠';
            } else if (tab === 'notes') {
              label = 'Sticky Board 📝';
            } else if (tab === 'breathe') {
              label = 'Breathe Zen 🧘';
            } else if (tab === 'quizzes') {
              label = 'AI Study Hub 🎯';
            }

            return (
              <button
                key={tab}
                onClick={() => {
                  sound.playWood();
                  setActiveTab(tab);
                  if (tab === 'timer') OllieTalks("Back to focus mode! Track your sprints and gain high energy score XP! ⏱️");
                  if (tab === 'match') OllieTalks("Let's exercise your mind with matching game grids. Double points! 🧠");
                  if (tab === 'notes') OllieTalks("Whiteboard space. Jot down your milestones and goals here! 📝");
                  if (tab === 'breathe') OllieTalks("Inhale ... Exhale. Realign your attention with simple zen flows. 🧘");
                  if (tab === 'quizzes') OllieTalks("Welcome to your tailored study modules! Here are active-recall flashcards and practice quizzes generated directly from your uploaded briefs. 🎯");
                }}
                className={`flex-1 py-3.5 px-2 sm:px-4 rounded-full text-xs sm:text-[13px] font-bold tracking-tight transition-all cursor-pointer select-none active:scale-95 text-center truncate ${
                  isActive 
                    ? `${activeColor} scale-[1.02] shadow-md` 
                    : `${theme.tabInactive}`
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* 3. DYNAMIC CONTENT PORTAL */}
        <div className="flex-1 min-h-[440px]">
          <AnimatePresence mode="wait">
            
            {/* TAB A: Pomodoro Focus Timer */}
            {activeTab === 'timer' && (
              <motion.div
                key="timer-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
              >
                
                {/* Visual Timer Ring Column */}
                <div className={`md:col-span-5 flex flex-col items-center justify-center relative py-8 ${theme.panelBg} shadow-sm`}>
                  {/* Fireplace visual inside timer */}
                  {fireplaceActive && (
                    <div className="absolute bottom-2 flex items-end justify-center w-28 h-8 pointer-events-none overflow-hidden opacity-85">
                      <div className="flex gap-0.5 items-end">
                        {[1, 2, 3, 4, 5, 6].map((idx) => (
                          <motion.div
                            key={idx}
                            animate={{
                              height: [8, 22, 6, 18, 8],
                              opacity: [0.5, 0.9, 0.4, 0.9, 0.5]
                            }}
                            transition={{
                              duration: 0.6 + (idx % 3) * 0.2,
                              repeat: Infinity,
                              ease: "easeInOut"
                            }}
                            className={`w-1.5 rounded-t-full ${
                              idx % 2 === 0 ? 'bg-orange-500' : 'bg-red-500 animate-pulse'
                            } blur-[1px]`}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Dynamic Ring */}
                  <svg className="w-52 h-52 transform -rotate-90">
                    <circle
                      cx="104"
                      cy="104"
                      r="90"
                      stroke="rgba(255, 255, 255, 0.05)"
                      strokeWidth="8"
                      fill="transparent"
                    />
                    <circle
                      cx="104"
                      cy="104"
                      r="90"
                      stroke={
                        timerMode === 'work' 
                          ? '#EF4444' 
                          : timerMode === 'short' 
                            ? '#10B981' 
                            : '#8B5CF6'
                      }
                      strokeWidth="8"
                      fill="transparent"
                      strokeDasharray={2 * Math.PI * 90}
                      strokeDashoffset={
                        2 * Math.PI * 90 * (1 - (timerMinutes * 60 + timerSeconds) / (timerMode === 'work' ? 1500 : timerMode === 'short' ? 300 : 900))
                      }
                      className="transition-all duration-1000 ease-linear"
                      strokeLinecap="round"
                    />
                  </svg>

                  {/* Centered Numbers */}
                  <div className="absolute flex flex-col items-center justify-center text-center">
                    <span className="text-4.5xl font-black tracking-tight text-white font-mono">
                      {String(timerMinutes).padStart(2, '0')}:{String(timerSeconds).padStart(2, '0')}
                    </span>
                    <span className="text-[9px] font-mono tracking-[0.2em] text-white/50 uppercase mt-1.5 font-bold">
                      {timerMode === 'work' ? '🔥 DEEP FOCUS' : timerMode === 'short' ? '🍉 SHORT REST' : '💤 RELAX TIME'}
                    </span>
                  </div>
                </div>

                {/* Focus Controls / Sound Board Column */}
                <div className="md:col-span-7 flex flex-col gap-5">
                  
                  {/* Timer Cycle Mode select */}
                  <div className={`p-5 rounded-3xl ${theme.panelBg} shadow-sm`}>
                    <span className="text-xs font-semibold tracking-[0.02em] text-white/90 font-display">Choose Timer Sprint Cycle</span>
                    <div className="grid grid-cols-3 gap-2 mt-2">
                      <button
                        onClick={() => selectTimerMode('work')}
                        className={`py-2 px-3 rounded-2xl text-[10px] font-bold cursor-pointer transition-all ${
                          timerMode === 'work'
                            ? 'bg-rose-500/25 border border-rose-500/50 text-rose-300'
                            : 'bg-white/5 text-white/60 hover:bg-white/10 border border-transparent'
                        }`}
                      >
                        ⏱️ FOCUS (25m)
                      </button>
                      <button
                        onClick={() => selectTimerMode('short')}
                        className={`py-2 px-3 rounded-2xl text-[10px] font-bold cursor-pointer transition-all ${
                          timerMode === 'short'
                            ? 'bg-emerald-500/25 border border-emerald-500/50 text-emerald-300'
                            : 'bg-white/5 text-white/60 hover:bg-white/10 border border-transparent'
                        }`}
                      >
                        🍉 SHORT (5m)
                      </button>
                      <button
                        onClick={() => selectTimerMode('long')}
                        className={`py-2 px-3 rounded-2xl text-[10px] font-bold cursor-pointer transition-all ${
                          timerMode === 'long'
                            ? 'bg-violet-500/25 border border-violet-500/50 text-violet-300'
                            : 'bg-white/5 text-white/60 hover:bg-white/10 border border-transparent'
                        }`}
                      >
                        💤 LONG (15m)
                      </button>
                    </div>

                    <div className="flex gap-3 mt-4">
                      <button
                        onClick={handleStartTimer}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 px-5 rounded-2xl text-xs font-bold cursor-pointer transition-all duration-300 shadow-md ${
                          timerActive 
                            ? 'bg-amber-400 text-slate-900 hover:bg-amber-500 shadow-amber-400/10'
                            : 'bg-rose-500 text-white hover:bg-rose-600 shadow-rose-500/15'
                        }`}
                      >
                        {timerActive ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
                        {timerActive ? 'PAUSE FLOW' : 'START STUDY FLOW'}
                      </button>

                      <button
                        onClick={handleResetTimer}
                        className={`p-3 rounded-2xl ${theme.btnSecondary} transition-all cursor-pointer`}
                        title="Reset Timer"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Brainwave Ambient Synthesiser Board */}
                  <div className={`p-5 rounded-3xl ${theme.panelBg} shadow-sm`}>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-semibold tracking-[0.02em] text-white/90 font-display">Ambient Brainwave Generator</span>
                      {activeBeat !== 'none' && (
                        <span className="text-[9px] text-pink-400 font-mono font-bold animate-pulse">● CHANNELS LIVE</span>
                      )}
                    </div>

                    {/* Canvas Wave Visualizer */}
                    <div className="w-full h-11 bg-slate-950/70 rounded-xl overflow-hidden mb-3 relative border border-white/5">
                      <canvas ref={visualizerCanvasRef} className="w-full h-full" width={400} height={44} />
                      <div className="absolute top-1 right-2 text-[7px] font-mono text-white/20 tracking-widest font-bold">
                        DYNAMICS FEEDBACK
                      </div>
                    </div>

                    {/* Sound Cards Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { id: 'lofi', label: 'Cozy Lofi Hum', color: 'bg-violet-100' },
                        { id: 'cyber', label: 'White Wash', color: 'bg-cyan-100' },
                        { id: 'theta', label: 'Deep Theta', color: 'bg-blue-100' },
                        { id: 'alpha', label: 'Recall Alpha', color: 'bg-emerald-100' }
                      ].map(beat => {
                        const isSelected = activeBeat === beat.id;
                        return (
                          <button
                            key={beat.id}
                            onClick={() => handleBeatChange(beat.id as any)}
                            className={`p-2.5 rounded-xl text-center cursor-pointer transition-all border text-[10px] font-bold truncate ${
                              isSelected 
                                ? 'bg-white text-slate-950 border-white scale-105 shadow-md shadow-white/5' 
                                : 'bg-white/5 text-white/70 border-white/5 hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            🎵 {beat.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Cozy Study Hum Multi-Channel Mixer - Shown when activeBeat is 'lofi' */}
                    {activeBeat === 'lofi' && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-4 p-3.5 rounded-2xl bg-black/40 border border-white/5 flex flex-col gap-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-mono font-bold text-white/40 uppercase tracking-wider">COZY HUM MIXER</span>
                          <span className="text-[9px] text-violet-400 bg-violet-400/10 border border-violet-400/20 px-1.5 py-0.5 rounded-md font-mono font-bold animate-pulse">Live Synth Engine</span>
                        </div>

                        {/* Slider 1: Master Warm Hum */}
                        <div className="flex flex-col gap-1">
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="text-white/80 font-medium flex items-center gap-1">
                              🧘 Binaural Focus Drone
                            </span>
                            <span className="text-white/40 font-mono font-bold">{Math.round(humVolume * 100)}%</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="0.4"
                            step="0.01"
                            value={humVolume}
                            onChange={(e) => setHumVolume(parseFloat(e.target.value))}
                            className="w-full accent-violet-500 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
                          />
                        </div>

                        {/* Slider 2: Cabin Rain */}
                        <div className="flex flex-col gap-1">
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="text-white/80 font-medium flex items-center gap-1">
                              🌧️ Window Rain Patter
                            </span>
                            <span className="text-white/40 font-mono font-bold">{Math.round(rainVolume * 100)}%</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="0.5"
                            step="0.01"
                            value={rainVolume}
                            onChange={(e) => setRainVolume(parseFloat(e.target.value))}
                            className="w-full accent-cyan-400 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
                          />
                        </div>

                        {/* Slider 3: Fireplace / Vinyl Crackle */}
                        <div className="flex flex-col gap-1">
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="text-white/80 font-medium flex items-center gap-1">
                              🔥 Hearth Campfire Crackle
                            </span>
                            <span className="text-white/40 font-mono font-bold">{Math.round(crackleVolume * 100)}%</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="0.6"
                            step="0.01"
                            value={crackleVolume}
                            onChange={(e) => setCrackleVolume(parseFloat(e.target.value))}
                            className="w-full accent-amber-500 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
                          />
                        </div>
                      </motion.div>
                    )}
                  </div>

                </div>

              </motion.div>
            )}

            {/* TAB B: Brain-Boost Memory Match */}
            {activeTab === 'match' && (
              <motion.div
                key="match-tab"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                className="flex flex-col items-center justify-center py-2"
              >
                <div className="w-full flex justify-between items-center mb-4 px-2">
                  <div className="text-white/60 font-bold text-xs flex items-center gap-1.5">
                    <Award className="h-4 w-4 text-amber-400" />
                    <span>Clear card matrix for +100 XP study point bonus!</span>
                  </div>

                  <button
                    onClick={initMatchGame}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-white text-slate-950 hover:bg-white/90 text-[10px] font-bold tracking-tight cursor-pointer shadow"
                  >
                    <RefreshCw className="h-3 w-3 animate-spin" style={{ animationDuration: '3s' }} />
                    RESTART GRID
                  </button>
                </div>

                {/* The Interactive Flipping Card Grid */}
                {gameWon ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`${theme.panelBg} p-8 text-center max-w-md w-full flex flex-col items-center gap-4 py-12 shadow-lg`}
                  >
                    <div className="w-20 h-20 rounded-full bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-4xl animate-bounce">
                      🏆
                    </div>
                    <h3 className="text-2xl font-black text-white">Cognitive Champion!</h3>
                    <p className="text-white/70 text-sm leading-relaxed px-4">
                      Excellent focus work! You matched all design cards and synced your memory grid cells.
                    </p>
                    <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 px-4 py-2 rounded-full font-bold text-xs">
                      🎉 REWARD: +100 XP UNLOCKED
                    </div>
                    <button
                      onClick={initMatchGame}
                      className="mt-2 bg-white hover:bg-slate-100 text-slate-950 font-bold text-xs px-6 py-3 rounded-full shadow-md cursor-pointer"
                    >
                      PLAY AGAIN
                    </button>
                  </motion.div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full max-w-2xl">
                    {cards.map((card, idx) => {
                      const isFlipped = card.isFlipped || card.isMatched;
                      const IconComp = card.icon;

                      return (
                        <div 
                          key={card.id}
                          onClick={() => handleCardClick(idx)}
                          className="h-28 relative cursor-pointer"
                          style={{ perspective: '800px' }}
                        >
                          <div 
                            className="w-full h-full duration-500 preserve-3d relative transition-transform"
                            style={{
                              transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                              transformStyle: 'preserve-3d'
                            }}
                          >
                            {/* Card Front (Unflipped) */}
                            <div 
                              className="absolute inset-0 backface-hidden rounded-2xl bg-gradient-to-tr from-indigo-500/40 via-purple-500/40 to-pink-500/40 border border-white/10 shadow-sm flex items-center justify-center text-2xl font-extrabold select-none hover:scale-102 transition-transform"
                              style={{ backfaceVisibility: 'hidden' }}
                            >
                              ✨
                            </div>

                            {/* Card Back (Flipped/Revealed) */}
                            <div 
                              className={`absolute inset-0 backface-hidden rounded-2xl border border-white/15 p-3 flex flex-col items-center justify-center text-center gap-2 bg-slate-950/80 text-white`}
                              style={{ 
                                backfaceVisibility: 'hidden',
                                transform: 'rotateY(180deg)'
                              }}
                            >
                              <IconComp className="h-6 w-6 text-cyan-400" />
                              <span className="text-[9px] font-black tracking-tight uppercase leading-none text-white">{card.label}</span>
                              {card.isMatched && (
                                <div className="absolute top-1.5 right-1.5 bg-emerald-500 text-slate-950 rounded-full p-0.5 shadow">
                                  <Check className="h-2.5 w-2.5 stroke-[3.5]" />
                                </div>
                              )}
                            </div>

                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}

            {/* TAB C: Whiteboard Sticky Board & Quotes */}
            {activeTab === 'notes' && (
              <motion.div
                key="notes-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6"
              >
                {/* Note Form (Cols 4) */}
                <div className="lg:col-span-4 flex flex-col gap-4">
                  
                  {/* Sticky post form */}
                  <div className={`${theme.panelBg} p-5 shadow-sm flex flex-col gap-4`}>
                    <span className="text-xs font-semibold tracking-[0.02em] text-white/90 font-display">Add New Goal Post</span>
                    
                    <form onSubmit={handleAddNote} className="flex flex-col gap-3">
                      <textarea
                        value={newNoteText}
                        onChange={e => setNewNoteText(e.target.value)}
                        placeholder="Type a study goal or milestone..."
                        maxLength={80}
                        rows={3}
                        className={`w-full rounded-2xl p-3 text-xs outline-none transition-all resize-none ${theme.inputBg}`}
                      />

                      {/* Color chooser */}
                      <div className="flex justify-between items-center bg-black/30 p-2 rounded-2xl border border-white/5">
                        <span className="text-[9px] font-bold text-white/40 font-mono">COLOR:</span>
                        <div className="flex gap-2">
                          {(['yellow', 'pink', 'cyan', 'lime'] as const).map(color => {
                            const bgClass = color === 'yellow' ? 'bg-amber-300' : color === 'pink' ? 'bg-pink-300' : color === 'cyan' ? 'bg-cyan-300' : 'bg-lime-300';
                            const ringClass = noteColor === color ? 'ring-2 ring-white scale-110' : 'opacity-70 hover:opacity-100';
                            return (
                              <button
                                type="button"
                                key={color}
                                onClick={() => setNoteColor(color)}
                                className={`w-4 h-4 rounded-full cursor-pointer transition-all ${bgClass} ${ringClass}`}
                              />
                            );
                          })}
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 rounded-2xl bg-white hover:bg-slate-100 text-slate-950 font-bold text-xs tracking-tight flex items-center justify-center gap-2 cursor-pointer shadow-md"
                      >
                        <Plus className="h-4 w-4 stroke-[3]" />
                        PIN GOAL (+20 XP)
                      </button>
                    </form>
                  </div>

                  {/* Cozy Quote Oracle */}
                  <div className={`${theme.panelBg} p-5 shadow-sm flex flex-col gap-3 relative overflow-hidden`}>
                    <span className="text-xs font-semibold tracking-[0.02em] text-white/90 font-display">Mindful Wisdom Oracle</span>
                    
                    <div className="flex-1 flex flex-col justify-between gap-3">
                      <p className="text-xs italic font-medium text-white/90 leading-relaxed">
                        "{quotesList[currentQuoteIndex].quote}"
                      </p>
                      <span className="text-[9.5px] text-amber-400 font-bold tracking-tight block text-right">
                        — {quotesList[currentQuoteIndex].author}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-2">
                      <button
                        onClick={() => {
                          sound.playWood();
                          const nextIdx = (currentQuoteIndex + 1) % quotesList.length;
                          setCurrentQuoteIndex(nextIdx);
                        }}
                        className="py-1.5 px-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-[9px] font-bold text-white/80 transition-all border border-white/5 cursor-pointer text-center"
                      >
                        🔄 NEW WISDOM
                      </button>
                      <button
                        onClick={() => {
                          sound.playGlass();
                          const activeQ = quotesList[currentQuoteIndex];
                          const wisdomSticky: StickyNote = {
                            id: 'quote_' + Date.now(),
                            text: `✨ "${activeQ.quote}" — ${activeQ.author}`,
                            color: 'cyan',
                            rotation: Math.floor(Math.random() * 8) - 4
                          };
                          setStickies(prev => [wisdomSticky, ...prev]);
                          setXp(prev => prev + 15);
                          spawnXpPoints("+15 XP Wisdom Pinned!");
                          OllieTalks("Wisdom quote successfully pinned to your board! 🕯️");
                        }}
                        className="py-1.5 px-2.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 text-[9px] font-bold text-amber-300 transition-all border border-amber-400/30 cursor-pointer text-center"
                      >
                        📌 PIN TO BOARD
                      </button>
                    </div>
                  </div>

                </div>

                {/* Whiteboard Pin Zone */}
                <div className="lg:col-span-8 bg-black/25 rounded-[2rem] border border-white/5 p-4 min-h-[300px] flex flex-wrap gap-4 items-start content-start relative">
                  {fireplaceActive && (
                    <div className="absolute inset-0 bg-gradient-to-t from-orange-500/5 via-transparent to-transparent pointer-events-none rounded-[2rem]" />
                  )}

                  {stickies.length === 0 ? (
                    <div className="flex flex-col items-center justify-center text-center w-full h-full py-16 text-white/40 font-mono text-xs gap-2">
                      <Bookmark className="h-10 w-10 text-white/20 stroke-[1.5]" />
                      <span>WHITEBOARD IS EMPTY</span>
                      <span className="text-[9px]">Add a goal post or pin a wisdom oracle quote above!</span>
                    </div>
                  ) : (
                    stickies.map(st => {
                      let colorStyle = 'bg-yellow-300/15 border-yellow-500/30 text-yellow-100 shadow-yellow-500/5';
                      if (st.color === 'pink') colorStyle = 'bg-pink-300/15 border-pink-500/30 text-pink-100 shadow-pink-500/5';
                      if (st.color === 'cyan') colorStyle = 'bg-cyan-300/15 border-cyan-500/30 text-cyan-100 shadow-cyan-500/5';
                      if (st.color === 'lime') colorStyle = 'bg-emerald-300/15 border-emerald-500/30 text-emerald-100 shadow-emerald-500/5';

                      return (
                        <motion.div
                          key={st.id}
                          initial={{ scale: 0.9, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.85, opacity: 0 }}
                          style={{ transform: `rotate(${st.rotation}deg)` }}
                          className={`p-4 rounded-2xl border text-xs leading-relaxed relative flex flex-col justify-between w-[46%] sm:w-[30%] min-h-[110px] shadow-md group ${colorStyle}`}
                        >
                          <button
                            onClick={() => handleDeleteNote(st.id)}
                            className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 hover:opacity-100 text-white/50 hover:text-white transition-opacity p-0.5 rounded-md hover:bg-white/10 cursor-pointer"
                            type="button"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>

                          <p className="pr-4 py-1 leading-snug font-medium select-none">{st.text}</p>

                          <div className="flex justify-between items-center border-t border-white/10 pt-1 mt-2 text-[8px] font-mono font-bold opacity-50">
                            <span>COZY PIN</span>
                            <span>#0{st.color.toUpperCase()}</span>
                          </div>
                        </motion.div>
                      );
                    })
                  )}
                </div>

              </motion.div>
            )}

            {/* TAB D: Breathing Zen & Gratitude Jar */}
            {activeTab === 'breathe' && (
              <motion.div
                key="breathe-tab"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
              >
                {/* Breathing column */}
                <div className="md:col-span-6 flex flex-col items-center justify-center py-6 text-center">
                  
                  {/* Expanding Breathing Sphere */}
                  <div className="relative flex items-center justify-center w-52 h-52 bg-white/5 rounded-full border border-white/10 shadow-inner mb-6">
                    {/* Slow Expanding rings */}
                    <motion.div
                      animate={{ scale: [1, 2.2, 1] }}
                      transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                      className="absolute w-16 h-16 rounded-full bg-pink-500/10 filter blur-md"
                    />
                    <motion.div
                      animate={{ scale: [1, 1.8, 1] }}
                      transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                      className="absolute w-16 h-16 rounded-full bg-cyan-400/10 filter blur-sm"
                    />
                    
                    {/* Central dynamic solid bubble */}
                    <motion.div
                      animate={{ 
                        scale: [1, 1.35, 1],
                        backgroundColor: ['#6366F1', '#EC4899', '#10B981', '#6366F1'] 
                      }}
                      transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                      className="w-20 h-20 rounded-full shadow-xl flex items-center justify-center text-[10px] font-black text-white tracking-widest font-mono z-10"
                    >
                      BREATHE
                    </motion.div>
                  </div>

                  <div className="max-w-md px-4">
                    <motion.h3 
                      animate={{ opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                      className="text-base font-extrabold text-pink-400 uppercase tracking-widest font-mono"
                    >
                      Inhale ... Exhale
                    </motion.h3>
                    <p className="text-xs text-white/70 leading-relaxed mt-2">
                      Sit comfortably and lock your eyes on the expanding breathing sphere. Let your heart rate align with its slow pulse to calm your neural pathways and reset decision fatigue.
                    </p>
                  </div>
                </div>

                {/* Cozy Gratitude Jar column */}
                <div className="md:col-span-6 flex flex-col gap-4">
                  
                  {/* Gratitude input panel */}
                  <div className={`${theme.panelBg} p-5 shadow-sm flex flex-col gap-3`}>
                    <div className="flex items-center gap-1.5">
                      <Heart className="h-4.5 w-4.5 text-pink-400 fill-pink-400/20" />
                      <span className="text-xs font-semibold tracking-[0.02em] text-white/90 font-display">Cozy Gratitude Jar</span>
                    </div>

                    <p className="text-xs text-white/75 leading-relaxed">
                      Jotting down little positive thoughts calms brain waves. Submit an appreciation to add it to your glowing virtual jar!
                    </p>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={gratitudeText}
                        onChange={e => setGratitudeText(e.target.value)}
                        placeholder="Today I am grateful for..."
                        className={`flex-1 rounded-xl px-3 py-2 text-xs outline-none ${theme.inputBg}`}
                        onKeyDown={e => {
                          if (e.key === 'Enter') {
                            if (!gratitudeText.trim()) return;
                            sound.playSuccess();
                            setGratitudes(prev => [gratitudeText, ...prev]);
                            setGratitudeText('');
                            setXp(prev => prev + 25);
                            spawnXpPoints("+25 XP Gratitude!");
                            OllieTalks("That is beautiful! Thank you for sharing your positive energy. 🌸");
                          }
                        }}
                      />
                      <button
                        onClick={() => {
                          if (!gratitudeText.trim()) return;
                          sound.playSuccess();
                          setGratitudes(prev => [gratitudeText, ...prev]);
                          setGratitudeText('');
                          setXp(prev => prev + 25);
                          spawnXpPoints("+25 XP Gratitude!");
                          OllieTalks("Beautiful! Positivity added to your daily gratitude tracker. 🌸");
                        }}
                        className="px-3 py-2 rounded-xl bg-white text-slate-950 font-bold text-xs hover:bg-slate-100 cursor-pointer transition-all"
                      >
                        ADD
                      </button>
                    </div>
                  </div>

                  {/* Gratitude List (Frosted Jar Glass Effect) */}
                  <div className="p-4 rounded-3xl bg-white/5 border border-white/5 shadow-inner min-h-[170px] max-h-[220px] overflow-y-auto scrollbar-thin">
                    <span className="text-[11px] font-sans font-semibold tracking-wide text-pink-300 block mb-3">Your Glow Jar Log</span>
                    
                    {gratitudes.length === 0 ? (
                      <div className="text-center py-8 text-zinc-500 text-xs font-sans">
                        Jar is empty. Write an appreciation above.
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2">
                        {gratitudes.map((g, index) => (
                          <motion.div
                            key={index}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="bg-pink-500/10 border border-pink-500/10 rounded-xl p-2.5 text-xs text-pink-200 flex items-center gap-2"
                          >
                            <span className="text-xs select-none">✨</span>
                            <span className="font-medium leading-normal">{g}</span>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>

              </motion.div>
            )}

            {/* TAB E: AI Study Hub */}
            {activeTab === 'quizzes' && (
              <motion.div
                key="quizzes-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="flex flex-col gap-6"
              >
                {/* Hub Navigation (Quiz vs Flashcards) */}
                <div className="flex justify-center gap-3">
                  <button
                    onClick={() => {
                      sound.playWood();
                      setQuizzesSubTab('quiz');
                    }}
                    className={`px-6 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                      quizzesSubTab === 'quiz'
                        ? 'bg-gradient-to-r from-pink-500 to-amber-500 text-slate-950 scale-102 font-extrabold shadow-md'
                        : 'bg-white/5 hover:bg-white/10 text-white/70 border border-transparent'
                    }`}
                  >
                    📝 Practice Quizzes ({ingestedQuiz.length})
                  </button>
                  <button
                    onClick={() => {
                      sound.playWood();
                      setQuizzesSubTab('flashcards');
                    }}
                    className={`px-6 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                      quizzesSubTab === 'flashcards'
                        ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white scale-102 font-extrabold shadow-md'
                        : 'bg-white/5 hover:bg-white/10 text-white/70 border border-transparent'
                    }`}
                  >
                    🎴 Active Recall Flashcards ({ingestedFlashcards.length})
                  </button>
                </div>

                {quizzesSubTab === 'quiz' ? (
                  /* --- QUIZ SYSTEM --- */
                  ingestedQuiz.length === 0 ? (
                    <div className="flex flex-col items-center justify-center text-center p-12 bg-white/5 rounded-3xl border border-white/5 backdrop-blur-sm min-h-[300px] gap-3">
                      <div className="w-16 h-16 rounded-full bg-pink-500/10 flex items-center justify-center text-3xl mb-2 animate-pulse">
                        🎯
                      </div>
                      <h3 className="text-base font-bold text-white">No Active Practice Quizzes</h3>
                      <p className="text-xs text-white/50 max-w-md leading-relaxed">
                        Go to your **Mission Space**, upload a brief or syllabus (e.g. `Operating Systems.pdf`), and click **Approve Autonomous Workflow**. Our multi-agent orchestrator will instantly build custom exam quizzes for you here!
                      </p>
                    </div>
                  ) : quizFinished ? (
                    /* Quiz Finished Screen */
                    <div className="flex flex-col items-center justify-center text-center p-8 bg-gradient-to-b from-emerald-500/10 to-transparent rounded-3xl border border-emerald-500/20 backdrop-blur-sm min-h-[300px]">
                      <div className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center text-4xl mb-4 animate-bounce">
                        🏆
                      </div>
                      <h3 className="text-xl font-extrabold text-white">Quiz Completed Successfully!</h3>
                      <div className="mt-4 mb-6 flex flex-col items-center gap-1">
                        <span className="text-3xl font-black text-emerald-400">{quizScore} / {ingestedQuiz.length}</span>
                        <span className="text-[10px] font-mono tracking-widest text-white/50 uppercase">Score Performance index</span>
                      </div>
                      
                      <p className="text-xs text-emerald-200/80 max-w-sm mb-6 leading-relaxed">
                        Excellent visual recall training! You successfully trained your active attention buffers and earned a bonus **+150 XP** score multiplier!
                      </p>

                      <button
                        onClick={() => {
                          sound.playWood();
                          setCurrentQuizIndex(0);
                          setSelectedAnswerIndex(null);
                          setQuizSubmitted(false);
                          setQuizScore(0);
                          setQuizFinished(false);
                        }}
                        className="px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition-all shadow-lg cursor-pointer"
                      >
                        RESTART PRACTICE SESSION
                      </button>
                    </div>
                  ) : (
                    /* Active Quiz Runner Card */
                    <div className="p-6 rounded-3xl bg-white/5 border border-white/5 backdrop-blur-sm shadow-xl max-w-2xl mx-auto w-full flex flex-col gap-6">
                      {/* Progress header */}
                      <div className="flex justify-between items-center pb-3 border-b border-white/10">
                        <span className="text-[10px] font-mono tracking-wider text-pink-400 font-bold uppercase">
                          Question {currentQuizIndex + 1} of {ingestedQuiz.length}
                        </span>
                        <div className="h-1.5 w-32 bg-white/5 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-pink-500 to-amber-500 transition-all duration-300"
                            style={{ width: `${((currentQuizIndex + 1) / ingestedQuiz.length) * 100}%` }}
                          />
                        </div>
                      </div>

                      {/* Question Text */}
                      <div>
                        <h4 className="text-base sm:text-lg font-bold text-white leading-normal">
                          {ingestedQuiz[currentQuizIndex].question}
                        </h4>
                      </div>

                      {/* Options List */}
                      <div className="flex flex-col gap-3">
                        {ingestedQuiz[currentQuizIndex].options.map((opt: string, optIdx: number) => {
                          const isSelected = selectedAnswerIndex === optIdx;
                          const isCorrect = optIdx === ingestedQuiz[currentQuizIndex].correct;
                          
                          let btnStyle = "bg-white/5 border-white/5 hover:bg-white/10 text-white/80";
                          if (isSelected && !quizSubmitted) {
                            btnStyle = "bg-pink-500/10 border-pink-500/40 text-pink-300 ring-1 ring-pink-500/30";
                          } else if (quizSubmitted) {
                            if (isCorrect) {
                              btnStyle = "bg-emerald-500/20 border-emerald-500/50 text-emerald-300 font-bold ring-1 ring-emerald-500/40";
                            } else if (isSelected) {
                              btnStyle = "bg-rose-500/20 border-rose-500/50 text-rose-300 ring-1 ring-rose-500/40";
                            }
                          }

                          return (
                            <button
                              key={optIdx}
                              disabled={quizSubmitted}
                              onClick={() => {
                                sound.playGlass();
                                setSelectedAnswerIndex(optIdx);
                              }}
                              className={`w-full p-4 rounded-2xl border text-left text-xs sm:text-sm font-semibold transition-all flex justify-between items-center cursor-pointer ${btnStyle}`}
                            >
                              <span>{opt}</span>
                              {quizSubmitted && isCorrect && (
                                <span className="text-emerald-400 font-bold">✓ Correct</span>
                              )}
                              {quizSubmitted && isSelected && !isCorrect && (
                                <span className="text-rose-400 font-bold">✗ Incorrect</span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Explanation Callout */}
                      {quizSubmitted && (
                        <motion.div
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="p-4 rounded-2xl bg-white/5 border border-white/10 text-xs text-white/70 leading-relaxed"
                        >
                          <span className="font-bold text-pink-300 block mb-1">RATIONALE:</span>
                          {ingestedQuiz[currentQuizIndex].explanation}
                        </motion.div>
                      )}

                      {/* Actions Footer */}
                      <div className="flex justify-end pt-3 border-t border-white/10">
                        {!quizSubmitted ? (
                          <button
                            disabled={selectedAnswerIndex === null}
                            onClick={() => {
                              if (selectedAnswerIndex === null) return;
                              const isCorrect = selectedAnswerIndex === ingestedQuiz[currentQuizIndex].correct;
                              setQuizSubmitted(true);
                              if (isCorrect) {
                                sound.playSuccess();
                                setQuizScore(prev => prev + 1);
                                setXp(prev => prev + 50);
                                spawnXpPoints("+50 XP Correct!");
                                OllieTalks("Correct answer! Phenomenal job calibrating your knowledge nodes! 🌟");
                              } else {
                                sound.playWarning();
                                OllieTalks("Ah, not quite! Read the rationale below to strengthen the synapse loop. 🧐");
                              }
                            }}
                            className={`px-6 py-3 rounded-2xl font-bold text-xs transition-all cursor-pointer ${
                              selectedAnswerIndex === null
                                ? 'bg-white/5 text-white/30 border border-transparent cursor-not-allowed'
                                : 'bg-gradient-to-r from-pink-500 to-amber-500 text-slate-950 font-extrabold hover:shadow-lg shadow-pink-500/10'
                            }`}
                          >
                            SUBMIT ANSWER
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              sound.playWood();
                              if (currentQuizIndex + 1 < ingestedQuiz.length) {
                                setCurrentQuizIndex(prev => prev + 1);
                                setSelectedAnswerIndex(null);
                                setQuizSubmitted(false);
                              } else {
                                setQuizFinished(true);
                              }
                            }}
                            className="px-6 py-3 rounded-2xl bg-white text-slate-950 font-extrabold text-xs hover:bg-slate-100 cursor-pointer transition-all shadow-md"
                          >
                            {currentQuizIndex + 1 < ingestedQuiz.length ? 'NEXT QUESTION →' : 'FINISH PRACTICE SESSION'}
                          </button>
                        )}
                      </div>
                    </div>
                  )
                ) : (
                  /* --- FLASHCARDS SYSTEM --- */
                  ingestedFlashcards.length === 0 ? (
                    <div className="flex flex-col items-center justify-center text-center p-12 bg-white/5 rounded-3xl border border-white/5 backdrop-blur-sm min-h-[300px] gap-3">
                      <div className="w-16 h-16 rounded-full bg-cyan-500/10 flex items-center justify-center text-3xl mb-2 animate-pulse">
                        🎴
                      </div>
                      <h3 className="text-base font-bold text-white">No Active Memory Flashcards</h3>
                      <p className="text-xs text-white/50 max-w-md leading-relaxed">
                        Upload a file or syllabus in **Mission Space**, approve the autonomous scheduler pipeline, and watch our agents generate personalized active recall decks here!
                      </p>
                    </div>
                  ) : (
                    /* Active Flashcard Viewer */
                    <div className="max-w-md mx-auto w-full flex flex-col gap-6 items-center">
                      {/* Counter & Stats */}
                      <div className="flex justify-between w-full text-[10px] font-mono tracking-wider text-cyan-400 font-bold uppercase">
                        <span>Card {currentFlashcardIndex + 1} of {ingestedFlashcards.length}</span>
                        <span>Active Recall Mode</span>
                      </div>

                      {/* 3D Flipping Card Stage */}
                      <div 
                        onClick={() => {
                          sound.playGlass();
                          setFlashcardFlipped(!flashcardFlipped);
                        }}
                        className="w-full h-64 cursor-pointer relative perspective-[1000px] select-none"
                      >
                        <motion.div
                          animate={{ rotateY: flashcardFlipped ? 180 : 0 }}
                          transition={{ duration: 0.6, ease: "easeInOut" }}
                          style={{ transformStyle: "preserve-3d" }}
                          className="w-full h-full relative"
                        >
                          {/* FRONT SIDE (Term) */}
                          <div 
                            style={{ backfaceVisibility: "hidden" }}
                            className="absolute inset-0 p-6 rounded-[2rem] bg-gradient-to-br from-cyan-950/40 to-slate-900 border border-cyan-500/20 backdrop-blur-sm flex flex-col items-center justify-center text-center shadow-lg"
                          >
                            <span className="text-[9px] font-mono tracking-[0.2em] text-cyan-400/60 uppercase mb-4">TERM</span>
                            <h4 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight px-4 leading-normal">
                              {ingestedFlashcards[currentFlashcardIndex].front}
                            </h4>
                            <span className="text-[10px] text-white/40 mt-6 animate-pulse">👉 CLICK CARD TO FLIP</span>
                          </div>

                          {/* BACK SIDE (Concept) */}
                          <div 
                            style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                            className="absolute inset-0 p-6 rounded-[2rem] bg-gradient-to-br from-indigo-950/40 to-slate-900 border border-indigo-500/20 backdrop-blur-sm flex flex-col items-center justify-center text-center shadow-lg"
                          >
                            <span className="text-[9px] font-mono tracking-[0.2em] text-indigo-400/60 uppercase mb-4">CONCEPT EXPLANATION</span>
                            <p className="text-sm sm:text-base font-medium text-white px-2 leading-relaxed">
                              {ingestedFlashcards[currentFlashcardIndex].back}
                            </p>
                            <span className="text-[10px] text-white/40 mt-6">👉 CLICK TO RE-FLIP</span>
                          </div>
                        </motion.div>
                      </div>

                      {/* Navigation Controls */}
                      <div className="flex justify-between items-center w-full gap-4">
                        <button
                          disabled={currentFlashcardIndex === 0}
                          onClick={() => {
                            sound.playWood();
                            setCurrentFlashcardIndex(prev => prev - 1);
                            setFlashcardFlipped(false);
                          }}
                          className={`flex-1 py-3 px-4 rounded-2xl text-xs font-bold transition-all ${
                            currentFlashcardIndex === 0
                              ? 'bg-white/5 text-white/20 border border-transparent cursor-not-allowed'
                              : 'bg-white/5 hover:bg-white/10 text-white/80 border border-white/5 cursor-pointer'
                          }`}
                        >
                          ← PREVIOUS
                        </button>

                        <button
                          onClick={() => {
                            sound.playSuccess();
                            setXp(prev => prev + 20);
                            spawnXpPoints("+20 XP Recall!");
                            OllieTalks("Synapse reinforced! Keep up the brilliant visual memory habits. 🎓");
                            addLog(`Mastered recall card "${ingestedFlashcards[currentFlashcardIndex].front}" (+20 XP)`, 'success');
                          }}
                          className="px-5 py-3 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs transition-all shadow-lg cursor-pointer flex items-center gap-1"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          MASTERED
                        </button>

                        <button
                          disabled={currentFlashcardIndex === ingestedFlashcards.length - 1}
                          onClick={() => {
                            sound.playWood();
                            setCurrentFlashcardIndex(prev => prev + 1);
                            setFlashcardFlipped(false);
                          }}
                          className={`flex-1 py-3 px-4 rounded-2xl text-xs font-bold transition-all ${
                            currentFlashcardIndex === ingestedFlashcards.length - 1
                              ? 'bg-white/5 text-white/20 border border-transparent cursor-not-allowed'
                              : 'bg-white/5 hover:bg-white/10 text-white/80 border border-white/5 cursor-pointer'
                          }`}
                        >
                          NEXT →
                        </button>
                      </div>
                    </div>
                  )
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>

    </div>
  );
};
