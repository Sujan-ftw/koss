import React from 'react';
import { sound } from './SoundEngine';

interface PremiumSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  id?: string;
  label?: string;
}

export const PremiumSwitch: React.FC<PremiumSwitchProps> = ({
  checked,
  onChange,
  id = 'switch1',
  label = 'Check'
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-2">
      {label && <span className="text-[10px] uppercase tracking-widest font-bold text-white/50 mb-2 font-mono">{label}</span>}
      <div className="switch">
        <input
          className="switch-check"
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => {
            sound.playSuccess();
            onChange(e.target.checked);
          }}
        />
        <label className="switch-label" htmlFor={id}>
          {label}
          <span></span>
        </label>
      </div>
    </div>
  );
};
