import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  History, 
  CheckCircle2, 
  FileText, 
  User, 
  ExternalLink,
  Sparkle,
  Clock,
  Network,
  Info,
  Calendar,
  Mail,
  Lightbulb,
  CheckSquare,
  Search,
  Activity
} from 'lucide-react';
import { GlassSurface } from '../components/ZERO/GlassSurface';
import { sound } from '../components/ZERO/SoundEngine';

interface MemorySpaceProps {
  isRescueMode: boolean;
  logs: Array<{ text: string; timestamp: string; type: string }>;
  ingestedGraphNodes?: any[];
  ingestedGraphLinks?: any[];
  ingestedMemories?: any[];
}

export const MemorySpace: React.FC<MemorySpaceProps> = ({ 
  isRescueMode, 
  logs,
  ingestedGraphNodes = [],
  ingestedGraphLinks = [],
  ingestedMemories = []
}) => {
  const [activeTab, setActiveTab] = useState<'audit' | 'graph'>('audit');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // Connected Knowledge Graph Nodes Data
  const graphNodes = [
    { id: 'p1', label: 'Project: Q2 Core Audit', type: 'project', x: 260, y: 150, color: 'text-cyan-400', stroke: '#22D3EE', icon: History, size: 14, info: 'The main umbrella initiative directing security validation and contract compliance.' },
    { id: 't1', label: 'Task: Elena Brooks Contract', type: 'task', x: 120, y: 100, color: 'text-sky-400', stroke: '#38BDF8', icon: CheckSquare, size: 10, info: 'Critical path item to settle Net-20 concessions with Halcyon legal team.' },
    { id: 'm1', label: 'Meeting: London Brand Synod', type: 'meeting', x: 390, y: 100, color: 'text-purple-400', stroke: '#C084FC', icon: Calendar, size: 10, info: 'Stakeholder alignment sync representing calendar dual-bookings.' },
    { id: 'd1', label: 'Document: academic_briefing.pdf', type: 'doc', x: 80, y: 220, color: 'text-emerald-400', stroke: '#34D399', icon: FileText, size: 8, info: 'Academic guidelines uploaded into the Mission Brief Ingestor.' },
    { id: 'e1', label: 'Email: Concession Draft', type: 'email', x: 230, y: 60, color: 'text-pink-400', stroke: '#F472B6', icon: Mail, size: 8, info: 'Compromise terms emailed directly to Elena Brooks to accelerate signoff.' },
    { id: 'c1', label: 'Calendar: Overlap Slot Wednesday', type: 'calendar', x: 440, y: 200, color: 'text-amber-400', stroke: '#FBBF24', icon: Clock, size: 8, info: 'Detected collision slot resolved via AI scheduler auto-fix parameters.' },
    { id: 'i1', label: 'Idea: Unified Token Engine', type: 'idea', x: 280, y: 260, color: 'text-amber-500', stroke: '#F59E0B', icon: Lightbulb, size: 8, info: 'Architectural layout solution recorded into focus whiteboard space.' },
    { id: 'r1', label: 'Research: Regulatory Compliance v2', type: 'research', x: 130, y: 290, color: 'text-indigo-400', stroke: '#818CF8', icon: Search, size: 8, info: 'Dynamic web scan confirming compliance protocols against standard specifications.' },
    { id: 'dl1', label: 'Deadline: July 1st Signoff', type: 'deadline', x: 400, y: 280, color: 'text-red-400', stroke: '#F87171', icon: Info, size: 8, info: 'Strict temporal limit enforcing action compression and Rescue Mode activation.' }
  ];

  if (ingestedGraphNodes && ingestedGraphNodes.length > 0) {
    ingestedGraphNodes.forEach((node, idx) => {
      if (!graphNodes.some(n => n.id === node.id)) {
        const angle = (idx * 2 * Math.PI) / ingestedGraphNodes.length;
        const radius = 95;
        const centerX = 260;
        const centerY = 160;
        graphNodes.push({
          id: node.id,
          label: node.label,
          type: node.type || 'doc',
          x: Math.round(centerX + radius * Math.cos(angle)),
          y: Math.round(centerY + radius * Math.sin(angle)),
          color: node.color || 'text-purple-400',
          stroke: node.stroke || '#C084FC',
          icon: node.type === 'doc' ? FileText : Network,
          size: node.size || 10,
          info: node.info || 'Dynamically parsed conceptual node.'
        });
      }
    });
  }

  const graphLinks = [
    { source: 'p1', target: 't1', explanation: 'KROSS linked this contract draft as the high-priority critical path action of the Q2 Core Audit project.' },
    { source: 'p1', target: 'm1', explanation: 'KROSS scheduled this meeting synod as a core milestone review for Q2 Core Audit.' },
    { source: 't1', target: 'd1', explanation: 'KROSS linked academic_briefing.pdf to the contract task because both share Net-20 concession clauses.' },
    { source: 't1', target: 'e1', explanation: 'KROSS drafted this compromise email to resolve active friction regarding Elena Brooks contract terms.' },
    { source: 'm1', target: 'e1', explanation: 'KROSS auto-drafted follow-up emails for Elena Brooks immediately following London Brand Synod calendar overlaps.' },
    { source: 'm1', target: 'c1', explanation: 'KROSS flag-detected a dual-booking conflict for the Wednesday slot and suggested autonomous reschedule.' },
    { source: 'p1', target: 'i1', explanation: 'KROSS captured this Unified Token Engine idea during notes ingestion on study workspace whiteboard.' },
    { source: 'd1', target: 'r1', explanation: 'KROSS cross-checked academic regulatory standards against compliance requirements.' },
    { source: 't1', target: 'dl1', explanation: 'KROSS calculated a 45-minute countdown boundary on the Elena Brooks contract task to protect the July 1st signoff.' }
  ];

  if (ingestedGraphLinks && ingestedGraphLinks.length > 0) {
    ingestedGraphLinks.forEach(link => {
      if (!graphLinks.some(l => l.source === link.source && l.target === link.target)) {
        graphLinks.push({
          source: link.source,
          target: link.target,
          explanation: link.explanation || 'Semantic compliance association.'
        });
      }
    });
  }

  const baseMemories = [
    ...(ingestedMemories || []),
    {
      time: '10:45 AM',
      title: 'Resolved temporal calendar conflict',
      desc: 'Discovered overlapping meeting times with Elena Brooks on July 1st. Rescheduled to July 3rd 2:00 PM and notified client.',
      type: 'calendar',
      impact: 'Avoided double-booking and saved 1 hour'
    },
    {
      time: '09:12 AM',
      title: 'Drafted Net-20 concession agreement',
      desc: 'Synthesized contractual compromise based on Halcyon client feedback. Legal terminology terminology validated at 100%.',
      type: 'doc',
      impact: 'Accelerated contract signoff rate by 45%'
    },
    {
      time: 'Yesterday',
      title: 'Synchronized workspace layout references',
      desc: 'Dispatched compiled software tool marquee references to local cached memory storage.',
      type: 'system',
      impact: 'Reduced browser paint load times by 120ms'
    }
  ];

  const selectedNode = graphNodes.find(n => n.id === selectedNodeId);
  const selectedConnections = selectedNodeId 
    ? graphLinks.filter(l => l.source === selectedNodeId || l.target === selectedNodeId)
    : [];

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
          <span className="text-xs uppercase tracking-widest text-[#8B5CF6] font-mono">Semantic Memory</span>
          <h2 className="text-2xl sm:text-3xl font-normal mt-1">Memory Space</h2>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-white/50 bg-white/5 px-3 py-1.5 rounded-full border border-white/5">
          <History className="h-4 w-4 text-[#8B5CF6]" />
          <span>INDEXED NODES: 1,248</span>
        </div>
      </div>

      {/* Tab Selectors */}
      <div className="flex gap-2.5 mb-6">
        <button
          onClick={() => {
            sound.playWood();
            setActiveTab('audit');
          }}
          className={`px-4 py-2 rounded-full font-mono text-xs tracking-wider transition-all cursor-pointer ${
            activeTab === 'audit'
              ? 'bg-white/10 text-white border border-white/20 shadow-md font-bold'
              : 'text-white/40 hover:text-white/70 border border-transparent'
          }`}
        >
          CHRONOLOGICAL AUDIT TRAIL
        </button>
        <button
          onClick={() => {
            sound.playWood();
            setActiveTab('graph');
          }}
          className={`px-4 py-2 rounded-full font-mono text-xs tracking-wider transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'graph'
              ? 'bg-[#8B5CF6]/20 text-purple-300 border border-[#8B5CF6]/40 shadow-[0_0_12px_rgba(139,92,246,0.2)] font-bold'
              : 'text-white/40 hover:text-white/70 border border-transparent'
          }`}
        >
          <Network className="h-3.5 w-3.5 text-purple-400 animate-pulse" />
          KNOWLEDGE GRAPH NETWORK
        </button>
      </div>

      <AnimatePresence mode="wait">
        {/* TAB A: Chronological Audit Trail */}
        {activeTab === 'audit' && (
          <motion.div
            key="audit-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-5"
          >
            {/* Left Column: Chronological Action Timeline */}
            <div className="lg:col-span-8 flex flex-col gap-4">
              <GlassSurface 
                intensity={isRescueMode ? 'red' : 'dark'}
                className="p-6 rounded-2xl bg-black"
              >
                <h3 className="text-lg font-medium text-white mb-6 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-cyan-400" />
                  Chronological Audit Trail
                </h3>

                {/* Timeline List */}
                <div className="relative border-l border-white/10 pl-6 ml-3 flex flex-col gap-8 py-2">
                  {baseMemories.map((mem, index) => (
                    <div key={index} className="relative group">
                      {/* Glowing dot on timeline */}
                      <span className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-black border-2 border-cyan-400 flex items-center justify-center shadow-[0_0_8px_rgba(0,210,255,0.6)] group-hover:scale-125 transition-transform duration-300">
                        <Sparkle className="h-1.5 w-1.5 text-cyan-400" />
                      </span>

                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-2">
                        <span className="text-xs font-semibold text-white/90 font-mono bg-white/5 px-2 py-0.5 rounded border border-white/10">{mem.time}</span>
                        <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest">{mem.impact}</span>
                      </div>

                      <h4 className="text-sm font-semibold text-white group-hover:text-cyan-300 transition-colors">{mem.title}</h4>
                      <p className="text-xs text-white/60 leading-relaxed mt-1.5 max-w-2xl">{mem.desc}</p>
                    </div>
                  ))}

                  {/* Dynamic Live Timeline Entry */}
                  {logs.length > 0 && (
                    <div className="relative group">
                      <span className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-black border-2 border-purple-500 flex items-center justify-center shadow-[0_0_8px_rgba(139,92,246,0.6)] animate-pulse">
                        <Sparkle className="h-1.5 w-1.5 text-purple-400" />
                      </span>

                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-2">
                        <span className="text-xs font-semibold text-white/90 font-mono bg-purple-950/40 px-2 py-0.5 rounded border border-purple-500/20">Just Now</span>
                        <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest">Active Neural Logging</span>
                      </div>

                      <h4 className="text-sm font-semibold text-white">Synthesized Latest Session Metrics</h4>
                      <p className="text-xs text-white/60 leading-relaxed mt-1.5 max-w-2xl">
                        KROSS logged: "{logs[logs.length - 1].text}"
                      </p>
                    </div>
                  )}
                </div>
              </GlassSurface>
            </div>

            {/* Right Column: Key Completions Widget */}
            <div className="lg:col-span-4 flex flex-col gap-4">
              <GlassSurface 
                intensity={isRescueMode ? 'red' : 'dark'}
                className="p-6 rounded-2xl bg-black flex-1 flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-lg font-medium text-white mb-2 flex items-center gap-2">
                    <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />
                    Completed Actions
                  </h3>
                  <p className="text-xs text-white/50 leading-relaxed">
                    A quantitative audit of tasks completed autonomously by KROSS, demonstrating competent performance.
                  </p>
                </div>

                <div className="flex flex-col gap-4 my-6">
                  {/* Task 1 */}
                  <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-semibold text-white">Elena Brooks Agreement</span>
                      <span className="text-[10px] text-emerald-400 font-mono bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/20">RESOLVED</span>
                    </div>
                    <p className="text-[11px] text-white/50 leading-normal">
                      Net-20 compromised clause structured and synchronized inside master workspace.
                    </p>
                  </div>

                  {/* Task 2 */}
                  <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-semibold text-white">Marquee Frame Assets</span>
                      <span className="text-[10px] text-emerald-400 font-mono bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/20">RESOLVED</span>
                    </div>
                    <p className="text-[11px] text-white/50 leading-normal">
                      Daily software scrolling icons dynamically generated in vector formats.
                    </p>
                  </div>

                  {/* Task 3 */}
                  <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-semibold text-white">Calendar Shielding</span>
                      <span className="text-[10px] text-emerald-400 font-mono bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/20">RESOLVED</span>
                    </div>
                    <p className="text-[11px] text-white/50 leading-normal">
                      Identified dual-booked events and negotiated conflict-free schedules automatically.
                    </p>
                  </div>
                </div>

                <div className="text-center font-mono text-[10px] text-white/30">
                  KROSS MEMORY DE-FRAGMENTED DAILY
                </div>
              </GlassSurface>
            </div>
          </motion.div>
        )}

        {/* TAB B: Connected Knowledge Graph Network */}
        {activeTab === 'graph' && (
          <motion.div
            key="graph-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-5"
          >
            {/* Interactive SVG Network Map */}
            <div className="lg:col-span-8">
              <GlassSurface 
                intensity={isRescueMode ? 'red' : 'dark'}
                className="p-6 rounded-2xl bg-black overflow-hidden flex flex-col h-[520px]"
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium text-white flex items-center gap-2">
                    <Network className="h-4 w-4 text-purple-400 animate-pulse" />
                    Semantic Relation Map
                  </h3>
                  <span className="text-[9.5px] font-mono text-white/40 uppercase tracking-widest">
                    Interactive Nodes • Click to Inspect
                  </span>
                </div>

                {/* SVG Graph Box */}
                <div className="flex-1 bg-black/40 border border-white/5 rounded-2xl relative overflow-hidden flex items-center justify-center">
                  <svg 
                    viewBox="0 0 520 360" 
                    className="w-full h-full max-h-[420px]"
                  >
                    <defs>
                      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="5" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                      </filter>
                    </defs>

                    {/* SVG Links */}
                    {graphLinks.map((link, idx) => {
                      const fromNode = graphNodes.find(n => n.id === link.source);
                      const toNode = graphNodes.find(n => n.id === link.target);
                      if (!fromNode || !toNode) return null;

                      const isSelected = selectedNodeId === link.source || selectedNodeId === link.target;

                      return (
                        <g key={idx}>
                          <line
                            x1={fromNode.x}
                            y1={fromNode.y}
                            x2={toNode.x}
                            y2={toNode.y}
                            stroke={isSelected ? '#C084FC' : 'rgba(255, 255, 255, 0.06)'}
                            strokeWidth={isSelected ? 1.8 : 1}
                            className="transition-all duration-300"
                            style={{ filter: isSelected ? 'url(#glow)' : 'none' }}
                          />
                        </g>
                      );
                    })}

                    {/* SVG Nodes */}
                    {graphNodes.map((node) => {
                      const IconComp = node.icon;
                      const isSelected = selectedNodeId === node.id;
                      const isConnected = selectedConnections.some(l => l.source === node.id || l.target === node.id);

                      return (
                        <g 
                          key={node.id}
                          className="cursor-pointer group select-none"
                          onClick={() => {
                            sound.playGlass();
                            setSelectedNodeId(node.id === selectedNodeId ? null : node.id);
                          }}
                        >
                          {/* Pulsing Back Glow */}
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r={node.size + 4}
                            fill={node.stroke}
                            opacity={isSelected ? 0.25 : 0.0}
                            className="transition-all duration-500 animate-ping"
                          />

                          {/* Main node bubble */}
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r={node.size}
                            fill={isSelected ? '#050B14' : 'rgba(15, 23, 42, 0.8)'}
                            stroke={isSelected ? '#C084FC' : node.stroke}
                            strokeWidth={isSelected ? 2 : 1.2}
                            className="transition-all duration-300 group-hover:scale-110"
                            style={{ filter: isSelected ? 'url(#glow)' : 'none' }}
                          />

                          {/* Node label */}
                          <text
                            x={node.x}
                            y={node.y + node.size + 14}
                            textAnchor="middle"
                            fill={isSelected ? '#E9D5FF' : isConnected ? '#F3E8FF' : 'rgba(255, 255, 255, 0.45)'}
                            className="text-[8px] font-mono uppercase tracking-tight transition-colors"
                          >
                            {node.label.split(':')[1] || node.label}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </GlassSurface>
            </div>

            {/* Sidebar Semantic Relationship Explanation Drawer */}
            <div className="lg:col-span-4 flex flex-col gap-4">
              <GlassSurface 
                intensity={isRescueMode ? 'red' : 'dark'}
                className="p-6 rounded-2xl bg-black flex-1 flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-lg font-medium text-white mb-2 flex items-center gap-2">
                    <Activity className="h-4.5 w-4.5 text-[#8B5CF6]" />
                    Explainable AI Trace
                  </h3>
                  <p className="text-xs text-white/50 leading-relaxed border-b border-white/5 pb-4">
                    KROSS automatically builds semantic connections across calendars, emails, task priorities and documents. Click any node to audit relationship rationales.
                  </p>
                </div>

                <div className="flex-1 my-4 flex flex-col gap-4 justify-center">
                  {selectedNode ? (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex flex-col gap-3"
                    >
                      <div className="flex items-center gap-2">
                        <span className={`p-1.5 rounded-lg bg-white/5 border border-white/10 ${selectedNode.color}`}>
                          <selectedNode.icon className="h-4 w-4" />
                        </span>
                        <div>
                          <h4 className="text-sm font-bold text-white">{selectedNode.label}</h4>
                          <span className="text-[8px] font-mono uppercase tracking-widest text-purple-400 block mt-0.5">
                            Entity Type: {selectedNode.type}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-white/70 leading-relaxed font-sans bg-white/[0.01] border border-white/5 p-3 rounded-xl italic">
                        {selectedNode.info}
                      </p>

                      <div className="border-t border-white/5 pt-2 mt-1">
                        <span className="text-[8px] font-mono text-purple-300 tracking-wider uppercase block mb-2">Connected Relationships:</span>
                        <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
                          {selectedConnections.map((con, idx) => {
                            const otherId = con.source === selectedNodeId ? con.target : con.source;
                            const otherNode = graphNodes.find(n => n.id === otherId);
                            if (!otherNode) return null;

                            return (
                              <div key={idx} className="p-2.5 rounded bg-white/[0.01] border border-white/[0.03] text-[10.5px] leading-snug">
                                <div className="font-mono text-[9px] text-[#8B5CF6] uppercase mb-1">
                                  🔗 LINK TO: {otherNode.label.split(':')[1] || otherNode.label}
                                </div>
                                <p className="text-white/60 font-sans">{con.explanation}</p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="text-center py-12 text-white/30 font-mono text-xs italic flex flex-col items-center gap-2">
                      <Network className="h-10 w-10 text-white/10 stroke-[1.2] animate-pulse" />
                      <span>No Node Selected</span>
                      <span className="text-[9.5px]">Select any coordinate node on the Semantic Relation Map to audit semantic logic threads.</span>
                    </div>
                  )}
                </div>

                <div className="text-center font-mono text-[9px] text-[#8B5CF6] tracking-wider uppercase">
                  Semantic index synchronized autonomously
                </div>
              </GlassSurface>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
