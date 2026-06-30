import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, ShieldCheck, Cpu, Database, Eye, Compass, RotateCw, Calendar, Users, Activity } from 'lucide-react';
import { motion } from 'motion/react';

const CARD_VIDEOS = [
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260506_030111_a9e15665-d379-4a7f-8116-695bbe452ad1.mp4',
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260429_171347_f640c30d-ec21-426a-98bc-77e07c2c60cb.mp4',
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260503_104800_bc43ae09-f494-43e3-97d7-2f8c1692cfd7.mp4',
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260423_161253_c72b1869-400f-45ed-ac0c-52f68c2ed5bd.mp4',
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260418_115655_b4d9cd77-feed-43cd-a198-af78ebdf1f7a.mp4',
];

const CARD_DETAILS = [
  { 
    id: 'memory',
    title: 'Mission Memory', 
    desc: 'KROSS securely synchronizes and stores all contextual knowledge from documents, calendars, and emails.',
    number: '0010 4920 8820 4892', 
    name: 'MISSION.MEMORY.OS', 
    cvv: '984',
    icon: Database,
    color: '#00D2FF'
  },
  { 
    id: 'decision',
    title: 'Decision Engine', 
    desc: 'Deep reasoning loop: Observe, Understand, Predict, Plan, Execute, Verify, Learn.',
    number: '0281 9932 4410 5124', 
    name: 'DECISION.ENGINE.OS', 
    cvv: '109',
    icon: Cpu,
    color: '#8B5CF6'
  },
  { 
    id: 'calendar',
    title: 'Calendar Intelligence', 
    desc: 'Proactive conflict detection, automatic scheduling adjustments, and optimal focus space calibration.',
    number: '0938 1224 8831 9035', 
    name: 'CALENDAR.INTELLIGENCE.OS', 
    cvv: '764',
    icon: Calendar,
    color: '#10B981'
  },
  { 
    id: 'orchestra',
    title: 'Multi-Agent Orchestra', 
    desc: 'Coordination between Planner, Scheduler, Memory, Verification, Research, and Communication Agents.',
    number: '4441 5567 1223 2468', 
    name: 'MULTI.AGENT.OS', 
    cvv: '491',
    icon: Users,
    color: '#EF4444'
  },
  { 
    id: 'monitor',
    title: 'Execution Monitor', 
    desc: 'Maintains real-time visual streams of active pipelines, approvals, completed automations, and verification checks.',
    number: '5375 8891 2234 7713', 
    name: 'EXECUTION.MONITOR.OS', 
    cvv: '255',
    icon: Activity,
    color: '#EC4899'
  },
];

export const CylinderCarousel: React.FC = () => {
  const cardCount = CARD_DETAILS.length;
  const cardsRefs = useRef<(HTMLDivElement | null)[]>([]);
  const frameId = useRef<number>(0);
  
  // Continuous target scroll progress for snapping / smooth scrolling
  const progressTarget = useRef<number>(0);
  const progressCurrent = useRef<number>(0);

  const [activeCardIndex, setActiveCardIndex] = useState(0);

  // Track mouse coordinates for interactive 3D parallax tilt with inertia damping
  const mouse = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

  // Fixed dimensions for the inline widget space
  const metrics = {
    cardW: 280,
    cardH: 176, // 1.59 standard credit card ratio
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const rx = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
      const ry = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
      mouse.current.targetX = Math.max(-1, Math.min(1, rx));
      mouse.current.targetY = Math.max(-1, Math.min(1, ry));
    };

    const handleMouseLeave = () => {
      mouse.current.targetX = 0;
      mouse.current.targetY = 0;
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  const handleNext = () => {
    progressTarget.current += 1.0;
  };

  const handlePrev = () => {
    progressTarget.current -= 1.0;
  };

  // Compute positions, rotations, and visual rules at 60fps
  const renderLoop = () => {
    // Gentle auto-spin if not recently interacted (increment slowly)
    progressTarget.current += 0.0004;

    // Damp current progress towards target progress
    progressCurrent.current += (progressTarget.current - progressCurrent.current) * 0.1;

    // Smoothly interpolate current mouse variables towards target
    mouse.current.x += (mouse.current.targetX - mouse.current.x) * 0.08;
    mouse.current.y += (mouse.current.targetY - mouse.current.y) * 0.08;

    const cards = cardsRefs.current;
    const { cardH } = metrics;

    const continuousProgress = progressCurrent.current;
    
    // Calculate matching active card index for metadata display
    const rawIndex = Math.round(continuousProgress) % cardCount;
    const resolvedIndex = rawIndex < 0 ? rawIndex + cardCount : rawIndex;
    if (resolvedIndex !== activeCardIndex) {
      setActiveCardIndex(resolvedIndex);
    }

    const roundedIndex = Math.round(continuousProgress);
    const diffFromRound = continuousProgress - roundedIndex;
    
    // Eased magnetic step logic for premium pauses
    const easedDiff = Math.sign(diffFromRound) * Math.pow(Math.abs(diffFromRound) * 2, 4.2) / 2;
    const virtualActiveIndex = roundedIndex + easedDiff;

    for (let i = 0; i < cardCount; i++) {
      const card = cards[i];
      if (!card) continue;

      let offset = i - virtualActiveIndex;
      const halfCount = cardCount / 2;
      while (offset > halfCount) offset -= cardCount;
      while (offset < -halfCount) offset += cardCount;

      const absOffset = Math.abs(offset);
      const sign = Math.sign(offset);

      if (absOffset > 2.5) {
        card.style.visibility = 'hidden';
        continue;
      } else {
        card.style.visibility = 'visible';
      }

      const gap = 24;
      const D = 1000; // Perspective distance

      let y = 0;
      let z = 0;
      let rot = 0;

      if (absOffset <= 1) {
        const t = absOffset;
        const easedT = t * t * (3 - 2 * t);
        const targetY = cardH + gap;
        y = -sign * (easedT * targetY);
        z = 350 + easedT * (180 - 350);
        rot = easedT * 120;
      } else {
        const t = Math.min(absOffset - 1, 1);
        const easedT = t * t * (3 - 2 * t);
        const yStart = cardH + gap;
        const zStart = 180;
        const rotStart = 120;
        const zEnd = -100;
        const rotEnd = 165;

        y = -sign * (yStart + easedT * 180);
        z = zStart + easedT * (zEnd - zStart);
        rot = rotStart + easedT * (rotEnd - rotStart);
      }

      const localCardRotation = -sign * rot;
      const centerFactor = Math.max(0, 1 - absOffset);

      const maxTiltY = 12;
      const maxTiltX = 10;

      const activeTiltX = -mouse.current.y * maxTiltX * centerFactor;
      const activeTiltY = mouse.current.x * maxTiltY * centerFactor;

      const totalRotX = localCardRotation + activeTiltX;
      const totalRotY = activeTiltY;

      card.style.zIndex = Math.round(z).toString();
      card.style.opacity = (1 - Math.min(1, absOffset * 0.35)).toString();
      card.style.transform = `translateY(${y.toFixed(2)}px) translateZ(${z.toFixed(2)}px) rotateX(${totalRotX.toFixed(2)}deg) rotateY(${totalRotY.toFixed(2)}deg) rotateZ(-2deg)`;
    }
  };

  useEffect(() => {
    const tick = () => {
      renderLoop();
      frameId.current = requestAnimationFrame(tick);
    };

    frameId.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId.current);
  }, [activeCardIndex]);

  const thicknessLayers = [-1.47, -0.73, 0, 0.73, 1.47];
  const activeDetails = CARD_DETAILS[activeCardIndex];
  const ActiveIcon = activeDetails.icon;

  return (
    <div className="flex flex-col lg:flex-row gap-8 items-center justify-between w-full p-4 lg:p-6 min-h-[440px]">
      
      {/* Active Meta Panel */}
      <div className="w-full lg:w-2/5 flex flex-col gap-4 text-left order-2 lg:order-1">
        <div className="flex items-center gap-3">
          <div 
            className="p-3 rounded-xl transition-all duration-500"
            style={{ 
              backgroundColor: `${activeDetails.color}15`, 
              color: activeDetails.color,
              boxShadow: `0 0 15px ${activeDetails.color}15`
            }}
          >
            <ActiveIcon className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-white/40 block">INTELLIGENT RECOGNITION</span>
            <h4 className="text-lg font-medium text-white transition-all duration-300">{activeDetails.title}</h4>
          </div>
        </div>

        <p className="text-xs text-white/60 leading-relaxed min-h-[48px] transition-all duration-300">
          {activeDetails.desc}
        </p>

        <div className="h-[1px] w-full bg-white/5 my-1" />

        {/* Diagnostic Metadata */}
        <div className="grid grid-cols-2 gap-4 font-mono text-[10px]">
          <div>
            <span className="text-white/30 block mb-1">SYSTEM STATE</span>
            <span className="text-emerald-400 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
              SYNCHRONIZED
            </span>
          </div>
          <div>
            <span className="text-white/30 block mb-1">PROBABILITY MATCH</span>
            <span className="text-cyan-400">99.82% TRUE</span>
          </div>
        </div>

        {/* Premium Manual Snap Controls */}
        <div className="flex items-center gap-3 mt-4">
          <button
            onClick={handlePrev}
            className="p-2.5 rounded-xl border border-white/10 hover:border-white/30 hover:bg-white/5 active:scale-95 transition-all cursor-pointer text-white/80 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          
          <span className="text-xs font-mono text-white/50">
            Node {activeCardIndex + 1} of {cardCount}
          </span>

          <button
            onClick={handleNext}
            className="p-2.5 rounded-xl border border-white/10 hover:border-white/30 hover:bg-white/5 active:scale-95 transition-all cursor-pointer text-white/80 hover:text-white"
          >
            <ArrowRight className="h-4 w-4" />
          </button>

          <span className="text-[10px] font-mono text-cyan-400/70 ml-auto flex items-center gap-1">
            <RotateCw className="h-3 w-3 animate-spin" style={{ animationDuration: '6s' }} />
            SLIDE AUTOMATION ACTIVE
          </span>
        </div>
      </div>

      {/* 3D Cylinder Space */}
      <div className="w-full lg:w-3/5 flex items-center justify-center min-h-[300px] lg:min-h-[380px] order-1 lg:order-2 relative overflow-hidden">
        
        {/* Atmosphere back glows */}
        <div 
          className="absolute h-48 w-48 rounded-full blur-[80px] opacity-20 pointer-events-none transition-all duration-1000"
          style={{ backgroundColor: activeDetails.color }}
        />

        {/* 3D Viewport Camera */}
        <div
          className="relative flex items-center justify-center pointer-events-none"
          style={{
            perspective: '1000px',
            width: `${metrics.cardW}px`,
            height: `${metrics.cardH}px`,
          }}
        >
          {/* Dynamic 3D Coord Root */}
          <div
            className="absolute"
            style={{
              width: `${metrics.cardW}px`,
              height: `${metrics.cardH}px`,
              transformStyle: 'preserve-3d',
            }}
          >
            {Array.from({ length: cardCount }).map((_, i) => (
              <div
                key={i}
                ref={(el) => { cardsRefs.current[i] = el; }}
                className="absolute inset-0 transition-opacity duration-300"
                style={{
                  width: `${metrics.cardW}px`,
                  height: `${metrics.cardH}px`,
                  transformStyle: 'preserve-3d',
                  backfaceVisibility: 'visible',
                }}
              >
                {thicknessLayers.map((zOffset, layerIdx) => {
                  const isFrontFace = layerIdx === thicknessLayers.length - 1;
                  const isBackFace = layerIdx === 0;

                  const videoSrc = CARD_VIDEOS[i % CARD_VIDEOS.length];
                  const details = CARD_DETAILS[i % CARD_DETAILS.length];

                  // Volumetric Core Spacer Slices
                  if (!isFrontFace && !isBackFace) {
                    return (
                      <div
                        key={layerIdx}
                        className="absolute inset-0 rounded-[16px] border border-[#ffffff10] pointer-events-none overflow-hidden"
                        style={{
                          backgroundColor: '#202020',
                          transform: `translateZ(${zOffset}px)`,
                        }}
                      />
                    );
                  }

                  // Front Face Slice
                  if (isFrontFace) {
                    return (
                      <div
                        key={layerIdx}
                        className="absolute inset-0 rounded-[16px] border border-white/10 pointer-events-none overflow-hidden"
                        style={{
                          backgroundColor: '#0a0a0a',
                          transform: `translateZ(${zOffset}px)`,
                          backfaceVisibility: 'hidden',
                          boxShadow: 'inset 0 1px 1.5px rgba(255,255,255,0.15), 0 10px 30px rgba(0,0,0,0.5)',
                        }}
                      >
                        {/* Autoplay Loop Visualizer */}
                        <video
                          src={videoSrc}
                          autoPlay
                          loop
                          muted
                          playsInline
                          className="absolute inset-0 w-full h-full object-cover rounded-[16px]"
                        />
                        
                        {/* Micro Glass Inner Ambient Tint */}
                        <div 
                          className="absolute inset-0 opacity-40 mix-blend-color" 
                          style={{ backgroundColor: details.color }}
                        />

                        {/* Metallic Shimmer and Glass Reflection */}
                        <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/10" />

                        {/* Contact Chip Overlay */}
                        <div className="absolute left-5 top-1/2 -translate-y-1/2 opacity-90">
                          <svg
                            className="w-7 h-7"
                            viewBox="0 0 60 60"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              fillRule="evenodd"
                              clipRule="evenodd"
                              d="M20 8H40V14C40.0016 14.5299 40.2128 15.0377 40.5875 15.4125C40.9623 15.7872 41.4701 15.9984 42 16H59V24H42C41.4701 24.0016 40.9623 24.2128 40.5875 24.5875C40.2128 24.9623 40.0016 25.4701 40 26V52H20V8ZM18 8H8.00039C4.47435 8 1.56576 10.6083 1.08 14H18V8ZM1 16V24V26V34V36V44H18V36H1V34H18V26H1V24H18V16H1ZM1.08 46C1.56576 49.3917 4.47435 52 8.00039 52H18V46H1.08ZM42 14V8H52.0004C55.5264 8 58.4342 10.6084 58.92 14H42ZM59 26H42V34H59V26ZM59 36H42V44H59V36ZM52.0004 52H42V46H58.92C58.4342 49.3916 55.5264 52 52.0004 52Z"
                              fill="url(#goldGrad)"
                            />
                            <defs>
                              <linearGradient id="goldGrad" x1="30" y1="8" x2="30" y2="52" gradientUnits="userSpaceOnUse">
                                <stop stopColor="white" />
                                <stop offset="1" stopColor="#808080" />
                              </linearGradient>
                            </defs>
                          </svg>
                        </div>

                        {/* Top Right JWT Logo / Title Badge */}
                        <div className="absolute right-4 top-4 flex items-center gap-1.5 opacity-90">
                          <details.icon className="h-3 w-3 text-white" />
                          <span className="text-[8px] font-mono tracking-widest text-white uppercase">{details.id}</span>
                        </div>

                        {/* Bottom Right Brand Mark */}
                        <div className="absolute right-4 bottom-4 flex -space-x-2 items-center opacity-80">
                          <div className="w-4.5 h-4.5 rounded-full bg-white/10 backdrop-blur-[1px] border border-white/10" />
                          <div className="w-4.5 h-4.5 rounded-full bg-white/20 backdrop-blur-[1px] border border-white/10" />
                        </div>
                      </div>
                    );
                  }

                  // Back Face Slice
                  if (isBackFace) {
                    return (
                      <div
                        key={layerIdx}
                        className="absolute inset-0 rounded-[16px] border border-white/10 pointer-events-none overflow-hidden"
                        style={{
                          backgroundColor: '#070707',
                          transform: `translateZ(${zOffset}px) rotateY(180deg)`,
                          backfaceVisibility: 'hidden',
                          boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                        }}
                      >
                        {/* Blur Background */}
                        <div className="absolute inset-0 filter blur-md scale-[1.2] pointer-events-none opacity-40">
                          <video
                            src={videoSrc}
                            autoPlay
                            loop
                            muted
                            playsInline
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                        </div>

                        {/* Magnetic Stripe */}
                        <div className="absolute left-0 right-0 top-4 h-6 bg-black/90" />

                        {/* Info details */}
                        <div className="absolute left-4 bottom-4 flex flex-col gap-0.5 text-left font-mono">
                          <div className="text-[9px] font-medium tracking-[0.12em] text-white/90">
                            {details.number}
                          </div>
                          <div className="text-[6px] text-white/50 tracking-wider flex items-center gap-1.5">
                            <span className="uppercase">{details.name}</span>
                            <span>•</span>
                            <span>CVV {details.cvv}</span>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  return null;
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
};
