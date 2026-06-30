import React, { useEffect, useState } from 'react';
import { CognitiveState } from './LivingBackground';

interface CursorGlowProps {
  state: CognitiveState;
}

export const CursorGlow: React.FC<CursorGlowProps> = ({ state }) => {
  const [position, setPosition] = useState({ x: -200, y: -200 });
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
      if (!isVisible) setIsVisible(true);
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [isVisible]);

  // Determine glow color based on the cognitive state
  const getGlowColor = () => {
    switch (state) {
      case 'white':
        return 'rgba(255, 255, 255, 0.06)';
      case 'cyan':
        return 'rgba(224, 247, 250, 0.12)';
      case 'blue':
        return 'rgba(0, 210, 255, 0.15)';
      case 'violet':
        return 'rgba(139, 92, 246, 0.18)';
      case 'emerald':
        return 'rgba(16, 185, 129, 0.12)';
      case 'red':
        return 'rgba(239, 68, 68, 0.22)';
    }
  };

  const getCoreColor = () => {
    switch (state) {
      case 'white':
        return 'bg-white';
      case 'cyan':
        return 'bg-[#E0F7FA] shadow-[0_0_10px_rgba(224,247,250,0.6)]';
      case 'blue':
        return 'bg-[#00D2FF] shadow-[0_0_12px_rgba(0,210,255,0.7)]';
      case 'violet':
        return 'bg-[#8B5CF6] shadow-[0_0_14px_rgba(139,92,246,0.7)]';
      case 'emerald':
        return 'bg-[#10B981] shadow-[0_0_10px_rgba(16,185,129,0.6)]';
      case 'red':
        return 'bg-[#EF4444] shadow-[0_0_16px_rgba(239,68,68,0.8)]';
    }
  };

  if (!isVisible) return null;

  return (
    <>
      {/* Dynamic Cursor Light Glow - Large ambient aura */}
      <div
        id="cursor-aura"
        className="pointer-events-none fixed top-0 left-0 w-[450px] h-[450px] rounded-full -translate-x-1/2 -translate-y-1/2 z-[0] blur-[80px] transition-all duration-700 ease-out"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          background: `radial-gradient(circle, ${getGlowColor()} 0%, rgba(0,0,0,0) 70%)`,
        }}
      />

      {/* Tiny active core dot following mouse with lag */}
      <div
        id="cursor-core"
        className={`pointer-events-none fixed w-2.5 h-2.5 rounded-full -translate-x-1/2 -translate-y-1/2 z-[9999] transition-colors duration-500 ${getCoreColor()}`}
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
          // Add smooth lag feel using spring-like style properties
          transition: 'left 0.1s cubic-bezier(0.25, 1, 0.5, 1), top 0.1s cubic-bezier(0.25, 1, 0.5, 1), background-color 0.5s ease',
        }}
      />
    </>
  );
};
