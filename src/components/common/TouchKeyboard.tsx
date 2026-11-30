import React from 'react';
import { Delete } from 'lucide-react';
import { useSoundOrHaptics } from '../../hooks/useSoundOrHaptics';

interface TouchKeyboardProps {
  onChar: (char: string) => void;
  onEnter: () => void;
  onDelete: () => void;
  letterStatuses?: Record<string, 'correct' | 'present' | 'absent'>;
  disabled?: boolean;
  soundEnabled?: boolean;
}

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'DEL'],
];

export const TouchKeyboard: React.FC<TouchKeyboardProps> = ({
  onChar,
  onEnter,
  onDelete,
  letterStatuses = {},
  disabled = false,
  soundEnabled = true,
}) => {
  const { playTap } = useSoundOrHaptics(soundEnabled);

  // Exact NYT Wordle keyboard color scheme
  const getKeyColor = (key: string) => {
    const status = letterStatuses[key];
    if (status === 'correct') {
      return 'bg-[#6aaa64] text-white border-transparent';
    }
    if (status === 'present') {
      return 'bg-[#c9b458] text-white border-transparent';
    }
    if (status === 'absent') {
      return 'bg-[#787c7e] text-white border-transparent';
    }
    return 'bg-[#d3d6da] text-[#1a1a1b] hover:bg-[#c2c5c9] active:bg-[#b0b3b8]';
  };

  const handleKeyClick = (key: string) => {
    if (disabled) return;
    playTap();
    if (key === 'ENTER') {
      onEnter();
    } else if (key === 'DEL') {
      onDelete();
    } else {
      onChar(key);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto px-1 py-1 select-none touch-manipulation">
      {KEYBOARD_ROWS.map((row, rowIndex) => (
        <div key={rowIndex} className="flex justify-center gap-1 sm:gap-1.5 my-1">
          {row.map((key) => {
            const isWide = key === 'ENTER' || key === 'DEL';
            return (
              <button
                key={key}
                type="button"
                disabled={disabled}
                onClick={() => handleKeyClick(key)}
                className={`
                  flex items-center justify-center font-sans font-bold rounded text-xs sm:text-sm uppercase
                  active:scale-95 transition-all duration-75 select-none
                  ${isWide ? 'px-2.5 sm:px-4 py-3.5 sm:py-4 text-[11px] sm:text-xs font-bold' : 'flex-1 py-3.5 sm:py-4'}
                  ${getKeyColor(key)}
                `}
              >
                {key === 'DEL' ? (
                  <Delete className="w-4 h-4 sm:w-5 sm:h-5" />
                ) : (
                  key
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
};
