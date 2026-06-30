import React from 'react';
import { sound } from './SoundEngine';

interface WheelSelectorProps {
  value: 'value-1' | 'value-2' | 'value-3';
  onChange: (value: 'value-1' | 'value-2' | 'value-3') => void;
}

export const WheelSelector: React.FC<WheelSelectorProps> = ({ value, onChange }) => {
  const handleSelect = (newValue: 'value-1' | 'value-2' | 'value-3') => {
    sound.playWood();
    onChange(newValue);
  };

  return (
    <div className="wheel-selector select-none scale-90">
      <div className="hint-pop">TAP OPTION TO SPIN</div>
      
      <div className="radio-input">
        <div className="glass-overlay"></div>
        
        {/* Next Trigger labels for easy clicking */}
        <label 
          onClick={() => handleSelect('value-2')}
          className="next-trigger" 
          style={{ zIndex: value === 'value-1' ? 100 : -1 }}
        ></label>
        <label 
          onClick={() => handleSelect('value-3')}
          className="next-trigger" 
          style={{ zIndex: value === 'value-2' ? 100 : -1 }}
        ></label>
        <label 
          onClick={() => handleSelect('value-1')}
          className="next-trigger" 
          style={{ zIndex: value === 'value-3' ? 100 : -1 }}
        ></label>

        {/* Option 1: PRIME */}
        <input
          value="value-1"
          name="value-radio"
          id="value-1"
          type="radio"
          checked={value === 'value-1'}
          readOnly
        />
        <label 
          className="wheel-label" 
          htmlFor="value-1" 
          style={{ '--angle': '-30deg' } as React.CSSProperties}
          onClick={() => handleSelect('value-1')}
        >
          <span className="num font-mono">01</span>
          <span className="label font-display">PRIME</span>
        </label>

        {/* Option 2: SELECT */}
        <input 
          value="value-2" 
          name="value-radio" 
          id="value-2" 
          type="radio" 
          checked={value === 'value-2'}
          readOnly
        />
        <label 
          className="wheel-label" 
          htmlFor="value-2" 
          style={{ '--angle': '0deg' } as React.CSSProperties}
          onClick={() => handleSelect('value-2')}
        >
          <span className="num font-mono">02</span>
          <span className="label font-display">SELECT</span>
        </label>

        {/* Option 3: ULTRA */}
        <input 
          value="value-3" 
          name="value-radio" 
          id="value-3" 
          type="radio" 
          checked={value === 'value-3'}
          readOnly
        />
        <label 
          className="wheel-label" 
          htmlFor="value-3" 
          style={{ '--angle': '30deg' } as React.CSSProperties}
          onClick={() => handleSelect('value-3')}
        >
          <span className="num font-mono">03</span>
          <span className="label font-display">ULTRA</span>
        </label>
      </div>
    </div>
  );
};
