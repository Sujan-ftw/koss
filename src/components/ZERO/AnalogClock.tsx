import React, { useState, useEffect } from 'react';

export const AnalogClock: React.FC = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 100);
    return () => clearInterval(timer);
  }, []);

  const seconds = time.getSeconds();
  const minutes = time.getMinutes();
  const hours = time.getHours();

  // Dynamic hand rotation angles
  const secondDeg = seconds * 6;
  const minuteDeg = minutes * 6 + seconds * 0.1;
  const hourDeg = (hours % 12) * 30 + minutes * 0.5;

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <div className="face relative">
        <p className="v-index">II</p>
        <p className="h-index">II</p>
        
        <div className="clock-hand-container">
          {/* Hour Hand */}
          <div 
            className="hour absolute bg-[#aaa] rounded-full transition-transform"
            style={{ 
              transform: `rotate(${hourDeg}deg)`,
              transformOrigin: '50% 85%',
              width: '4px',
              height: '35px',
              left: '68px',
              top: '35px',
              boxShadow: '0 0 4px rgba(0,0,0,0.5)'
            }}
          />
          
          {/* Minute Hand */}
          <div 
            className="minute absolute bg-[#ccc] rounded-full transition-transform"
            style={{ 
              transform: `rotate(${minuteDeg}deg)`,
              transformOrigin: '50% 85%',
              width: '3px',
              height: '48px',
              left: '68.5px',
              top: '22px',
              boxShadow: '0 0 4px rgba(0,0,0,0.5)'
            }}
          />
          
          {/* Second Hand */}
          <div 
            className="second absolute bg-red-500 rounded-full transition-transform flex items-center justify-center"
            style={{ 
              transform: `rotate(${secondDeg}deg)`,
              transformOrigin: '50% 50%',
              width: '8px',
              height: '8px',
              left: '66px',
              top: '66px',
              boxShadow: '0 0 5px rgba(255,0,0,0.5)'
            }}
          >
            {/* Extended needle indicator */}
            <div 
              className="absolute bg-red-500" 
              style={{
                width: '1px',
                height: '55px',
                bottom: '4px',
                left: '3.5px'
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
export default AnalogClock;
