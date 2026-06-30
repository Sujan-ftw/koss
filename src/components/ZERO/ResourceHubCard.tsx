import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BookOpen, Terminal, Github, Users, Video, Layout, ChevronRight, Share2 } from 'lucide-react';
import { sound } from './SoundEngine';

export const ResourceHubCard: React.FC = () => {
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseEnter = () => {
    setIsHovered(true);
    sound.playAir();
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const links = [
    { name: 'Documentation', desc: 'Core KROSS manuals', icon: BookOpen, href: '#' },
    { name: 'API Reference', desc: 'Secure query endpoints', icon: Terminal, href: '#' },
    { name: 'GitHub Repo', desc: 'Repository workspace', icon: Github, href: '#' },
    { name: 'Community', desc: 'Operator collective', icon: Users, href: '#' },
    { name: 'Video Guides', desc: 'Interactive walkthroughs', icon: Video, href: '#' },
    { name: 'Templates', desc: 'Standardized outlines', icon: Layout, href: '#' },
  ];

  return (
    <div 
      className="relative w-full h-[220px] rounded-2xl border border-white/10 bg-zinc-950 overflow-hidden cursor-pointer shadow-2xl select-none"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Background Subtle Grid / Ambient Glow */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />
      <div className="absolute -top-12 -left-12 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

      {/* RENDER LINKS INSIDE THE BASE LAYER (REVEALED ON HOVER) */}
      <div className="absolute inset-0 p-4 flex flex-col justify-between z-0">
        <div className="flex justify-between items-center pb-2 border-b border-white/5">
          <span className="text-[9px] font-mono tracking-[0.2em] text-cyan-400 uppercase font-bold">KROSS Resource Index</span>
          <Share2 className="h-3 w-3 text-zinc-500" />
        </div>
        
        <div className="grid grid-cols-2 gap-2.5 my-auto">
          {links.map((link, idx) => {
            const LinkIcon = link.icon;
            return (
              <motion.a
                key={idx}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  sound.playGlass();
                }}
                className="p-2 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/20 transition-all flex items-center gap-2.5 group/link overflow-hidden relative"
                whileHover={{ y: -1, scale: 1.01 }}
              >
                {/* Individual Glow Hover Effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-indigo-500/5 opacity-0 group-hover/link:opacity-100 transition-opacity duration-300" />
                
                <div className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-zinc-400 group-hover/link:text-cyan-400 group-hover/link:border-cyan-500/30 transition-all">
                  <LinkIcon className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold text-white block truncate leading-none">{link.name}</span>
                  <span className="text-[8px] text-zinc-500 block truncate mt-0.5 leading-none">{link.desc}</span>
                </div>
                <ChevronRight className="h-3 w-3 text-zinc-600 group-hover/link:text-white transition-colors shrink-0" />
              </motion.a>
            );
          })}
        </div>

        <div className="text-[8px] font-mono text-zinc-600 text-center uppercase tracking-wider">
          Double-click nodes to copy offline token
        </div>
      </div>

      {/* SPLIT SLIDING OVERLAY COVER (THE OVERLAP COVERS THAT SLIDE APART ON HOVER) */}
      {/* Left Covering Panel */}
      <motion.div
        className="absolute top-0 bottom-0 left-0 w-1/2 bg-zinc-950 border-r border-white/10 z-10 flex items-center justify-end overflow-hidden"
        initial={{ x: 0 }}
        animate={{ x: isHovered ? '-100%' : '0%' }}
        transition={{ duration: 0.35, ease: [0.25, 1, 0.5, 1] }}
      >
        <div className="absolute w-[200%] h-full right-0 top-0 bg-zinc-950">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_50%,rgba(120,119,198,0.1),rgba(255,255,255,0))]" />
          {/* Cover branding content centered across split */}
          <div className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/2 flex flex-col items-center justify-center z-20">
            <motion.div 
              className="w-11 h-11 rounded-full bg-zinc-900 border border-white/10 flex items-center justify-center shadow-lg"
              animate={{ rotate: isHovered ? 180 : 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]" />
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Right Covering Panel */}
      <motion.div
        className="absolute top-0 bottom-0 right-0 w-1/2 bg-zinc-950 border-l border-white/10 z-10 flex items-center justify-start overflow-hidden"
        initial={{ x: 0 }}
        animate={{ x: isHovered ? '100%' : '0%' }}
        transition={{ duration: 0.35, ease: [0.25, 1, 0.5, 1] }}
      >
        <div className="absolute w-[200%] h-full left-0 top-0 bg-zinc-950">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_50%,rgba(120,119,198,0.1),rgba(255,255,255,0))]" />
          {/* Cover text */}
          <div className="absolute top-[65%] left-0 -translate-x-1/2 -translate-y-1/2 text-center w-full">
            <span className="text-[10px] font-mono tracking-[0.3em] text-zinc-500 uppercase block font-bold leading-none">Resource Hub</span>
            <span className="text-[12px] font-bold font-space text-white block mt-1 tracking-tight leading-none uppercase">Knowledge Portal</span>
          </div>
        </div>
      </motion.div>

      {/* Hover Instruction */}
      <div className="absolute top-3 right-4 z-20 pointer-events-none text-[8px] font-mono text-zinc-500 uppercase tracking-widest transition-opacity duration-300">
        {!isHovered && "HOVER TO UNLOCK"}
      </div>
    </div>
  );
};
