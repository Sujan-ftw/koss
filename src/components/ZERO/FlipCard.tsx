import React from 'react';
import { motion } from 'motion/react';

interface FlipCardProps {
  isFlipped: boolean;
  front: React.ReactNode;
  back: React.ReactNode;
  className?: string;
}

export const FlipCard: React.FC<FlipCardProps> = ({
  isFlipped,
  front,
  back,
  className = ''
}) => {
  return (
    <div 
      className={`relative w-full h-full ${className}`}
      style={{ perspective: '1600px' }}
    >
      <motion.div
        className="relative w-full h-full"
        style={{ transformStyle: 'preserve-3d' }}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{
          type: 'spring',
          stiffness: 120,
          damping: 18,
          mass: 1
        }}
      >
        {/* Front Side */}
        <div 
          className="w-full h-full backface-hidden"
          style={{ 
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
          }}
        >
          {front}
        </div>

        {/* Back Side */}
        <div 
          className="w-full h-full backface-hidden absolute inset-0"
          style={{ 
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)'
          }}
        >
          {back}
        </div>
      </motion.div>
    </div>
  );
};
