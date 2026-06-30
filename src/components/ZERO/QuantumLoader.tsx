import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Cpu, RefreshCw, Layers } from 'lucide-react';

interface QuantumLoaderProps {
  size?: 'sm' | 'md' | 'lg' | 'fullscreen';
  operationText?: string;
  onComplete?: () => void;
}

export const QuantumLoader: React.FC<QuantumLoaderProps> = ({
  size = 'md',
  operationText,
  onComplete
}) => {
  const [progress, setProgress] = useState(0);
  const [statusIdx, setStatusIdx] = useState(0);

  const operations = [
    'Analyzing Mission Parameters',
    'Grounding Context Sources',
    'Building Trajectory Timeline',
    'Running Cognitive Simulations',
    'Calibrating Study Planner',
    'Synchronizing Secure Nodes'
  ];

  // If a custom operation is provided, we can prepend/append or use it
  const currentOperationText = operationText || operations[statusIdx];

  useEffect(() => {
    // Progress counter animation
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          if (onComplete) onComplete();
          return 100;
        }
        // Random incremental steps for ultra-realistic feeling
        const increment = Math.floor(Math.random() * 8) + 4;
        return Math.min(100, prev + increment);
      });
    }, 250);

    return () => clearInterval(interval);
  }, [onComplete]);

  useEffect(() => {
    // Status text cycle animation
    const interval = setInterval(() => {
      setStatusIdx((prev) => (prev + 1) % operations.length);
    }, 1200);

    return () => clearInterval(interval);
  }, []);

  const isFullscreen = size === 'fullscreen';

  const containerClasses = isFullscreen
    ? 'absolute inset-0 bg-black/90 backdrop-blur-2xl z-50 flex flex-col items-center justify-center p-8'
    : 'relative flex flex-col items-center justify-center p-6 bg-zinc-950/60 border border-white/5 rounded-2xl backdrop-blur-md overflow-hidden';

  return (
    <div className={containerClasses}>
      {/* Background ambient radial glow */}
      <div className="absolute w-64 h-64 bg-cyan-500/5 rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute w-48 h-48 bg-purple-500/5 rounded-full blur-[60px] pointer-events-none" />

      {/* Quantum Sync Engine Logo / Title */}
      {isFullscreen && (
        <div className="mb-8 text-center">
          <span className="text-[10px] font-mono tracking-[0.25em] text-cyan-400 uppercase font-black block">KROSS PROTOCOL ACTIVE</span>
          <h3 className="text-lg font-bold font-space text-white mt-1 tracking-tight">Quantum Synchronization Engine</h3>
        </div>
      )}

      {/* Orbital Rings Stage */}
      <div className="relative w-32 h-32 flex items-center justify-center">
        {/* Particle Trail Ring (Outer Orbital Ring) */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
          className="absolute inset-0 rounded-full border border-dashed border-cyan-500/20"
        />
        
        {/* Glow point revolving on outer orbital ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
          className="absolute inset-0 rounded-full"
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-cyan-400 rounded-full shadow-[0_0_12px_#22d3ee] pointer-events-none" />
        </motion.div>

        {/* Inner Orbital Ring */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
          className="absolute inset-4 rounded-full border border-double border-indigo-500/30 border-t-indigo-400/80 border-b-purple-400/80"
        />

        {/* Glow point revolving on inner orbital ring */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
          className="absolute inset-4 rounded-full"
        >
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2 h-2 bg-purple-400 rounded-full shadow-[0_0_10px_#c084fc] pointer-events-none" />
        </motion.div>

        {/* Central AI Core */}
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            boxShadow: [
              '0 0 20px rgba(6,182,212,0.15)',
              '0 0 35px rgba(168,85,247,0.35)',
              '0 0 20px rgba(6,182,212,0.15)'
            ]
          }}
          transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
          className="w-12 h-12 rounded-full bg-gradient-to-tr from-cyan-950 via-zinc-900 to-indigo-950 border border-white/10 flex items-center justify-center relative z-10"
        >
          <Cpu className="h-5 w-5 text-cyan-400" />
        </motion.div>
      </div>

      {/* Progress metrics and status details */}
      <div className="mt-8 text-center max-w-[260px] relative z-10">
        <div className="font-mono text-xs font-bold text-white tracking-widest">
          {progress}% <span className="text-zinc-500">SYNCED</span>
        </div>

        {/* Live progress mini tracker bar */}
        <div className="w-48 h-[3px] bg-zinc-900/80 rounded-full mx-auto mt-2.5 overflow-hidden border border-white/5">
          <motion.div
            className="h-full bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500 rounded-full"
            style={{ width: `${progress}%` }}
            transition={{ ease: 'easeOut' }}
          />
        </div>

        {/* Operation text switch with a clean slide-up transition */}
        <div className="h-8 mt-4 overflow-hidden relative flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.span
              key={currentOperationText}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="text-[10px] font-mono uppercase tracking-[0.15em] text-cyan-300 block leading-tight font-bold text-center"
            >
              {currentOperationText}
            </motion.span>
          </AnimatePresence>
        </div>

        <p className="text-[9px] font-mono text-zinc-500 mt-1 uppercase tracking-wider block">
          Node telemetry streaming live
        </p>
      </div>
    </div>
  );
};
