import React, { useState, useRef } from 'react';
import { sound } from './SoundEngine';
import { motion } from 'motion/react';

interface GlassSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  className?: string;
  id?: string;
  hoverSound?: 'wood' | 'glass' | 'air' | 'none';
  clickSound?: 'wood' | 'glass' | 'success' | 'none';
  intensity?: 'light' | 'normal' | 'dark' | 'red';
  hasNoise?: boolean;
  hasSpotlight?: boolean;
  hasGrid?: boolean;
  spotlightColor?: string;
  layout?: boolean | "position" | "size" | "skew";
  layoutId?: string;
}

export const GlassSurface: React.FC<GlassSurfaceProps> = ({
  children,
  className = '',
  id,
  hoverSound = 'wood',
  clickSound = 'glass',
  intensity = 'normal',
  hasNoise = false,
  hasSpotlight = true,
  hasGrid = true,
  spotlightColor = 'rgba(88, 216, 255, 0.08)',
  onClick,
  onMouseEnter,
  onMouseMove,
  onMouseLeave,
  layout,
  layoutId,
  ...props
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const getIntensityClass = () => {
    switch (intensity) {
      case 'light':
        return 'bg-white/[0.05] backdrop-blur-[28px] border border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.4)] shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]';
      case 'dark':
        return 'bg-[#0b0c10]/75 backdrop-blur-[28px] border border-white/[0.06] shadow-[0_20px_60px_rgba(0,0,0,0.55)] shadow-[inset_0_1.5px_1.5px_rgba(255,255,255,0.04)]';
      case 'red':
        return 'bg-red-950/[0.12] border border-rose-500/15 backdrop-blur-[28px] shadow-[0_20px_50px_rgba(0,0,0,0.4)] shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]';
      case 'normal':
      default:
        return 'bg-[#12161e]/60 backdrop-blur-[28px] border border-white/[0.07] shadow-[0_20px_55px_rgba(0,0,0,0.5)] shadow-[inset_0_1.2px_1.2px_rgba(255,255,255,0.05)]';
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
    if (onMouseMove) onMouseMove(e);
  };

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsHovered(true);
    if (hoverSound === 'wood') {
      sound.playWood();
    } else if (hoverSound === 'glass') {
      sound.playGlass();
    } else if (hoverSound === 'air') {
      sound.playAir();
    }
    if (onMouseEnter) {
      onMouseEnter(e);
    }
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsHovered(false);
    if (onMouseLeave) onMouseLeave(e);
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (clickSound === 'wood') {
      sound.playWood();
    } else if (clickSound === 'glass') {
      sound.playGlass();
    } else if (clickSound === 'success') {
      sound.playSuccess();
    }
    if (onClick) {
      onClick(e);
    }
  };

  // Modern spring behavior
  const hoverSpring = {
    type: "spring",
    stiffness: 160,
    damping: 18,
    mass: 0.8
  };

  const tapSpring = {
    type: "spring",
    stiffness: 400,
    damping: 24
  };

  return (
    <motion.div
      ref={cardRef}
      id={id}
      layout={layout}
      layoutId={layoutId}
      whileHover={{ 
        y: -7,
        scale: 1.012,
        borderColor: "rgba(255, 255, 255, 0.14)",
        boxShadow: "0 25px 65px rgba(0, 0, 0, 0.65), 0 0 40px rgba(63, 216, 255, 0.05)",
      }}
      whileTap={{ 
        scale: 0.985,
        y: -2,
        boxShadow: "0 10px 30px rgba(0,0,0,0.5)"
      }}
      transition={isHovered ? hoverSpring : tapSpring}
      className={`
        relative overflow-hidden group
        ${getIntensityClass()} 
        ${hasNoise ? 'noise-overlay' : ''} 
        transition-colors duration-500 ease-out 
        cursor-pointer
        ${className}
      `}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      {...(props as any)}
    >
      {/* Premium Glass Diagonal Glare Reflection (Linear-like sweep) */}
      <div 
        className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.025] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 z-[1]"
        style={{
          transform: `translate(${coords.x - 200}px, ${coords.y - 200}px)`,
          background: `radial-gradient(350px circle at ${coords.x}px ${coords.y}px, rgba(255,255,255,0.06), transparent 80%)`
        }}
      />

      {/* Interactive Hover Spotlight Glow */}
      {hasSpotlight && isHovered && (
        <div
          className="pointer-events-none absolute -inset-px rounded-[inherit] transition-opacity duration-500 opacity-100 z-[1]"
          style={{
            background: `radial-gradient(320px circle at ${coords.x}px ${coords.y}px, ${spotlightColor}, transparent 80%)`
          }}
        />
      )}

      {/* Cybernetic Dot Matrix Pattern */}
      {hasGrid && (
        <div 
          className="absolute inset-0 pointer-events-none opacity-[0.04] bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_80%,transparent_100%)] z-0" 
        />
      )}

      {/* Pure depth inner border lines */}
      <div className="absolute inset-[1px] rounded-[inherit] border border-white/[0.02] pointer-events-none z-[1]" />

      {/* Actual Content Wrapper */}
      <div className="relative z-10 w-full h-full">
        {children}
      </div>
    </motion.div>
  );
};
