import React from 'react';
import { motion } from 'framer-motion';
import { Lock, Check, Sparkles, Wrench } from 'lucide-react';
import { CalendarDayConfig } from '../../types/puzzles';

interface DoorCardProps {
  dayConfig: CalendarDayConfig;
  isUnlocked: boolean;
  isCompleted: boolean;
  isImplemented: boolean;
  testMode: boolean;
  onOpen: (day: number) => void;
  onLockedClick?: (day: number) => void;
}

export const DoorCard: React.FC<DoorCardProps> = ({
  dayConfig,
  isUnlocked,
  isCompleted,
  isImplemented,
  testMode,
  onOpen,
  onLockedClick,
}) => {
  const handleClick = () => {
    if (isUnlocked && isImplemented) {
      onOpen(dayConfig.day);
    } else {
      onLockedClick?.(dayConfig.day);
    }
  };

  const isWIP = testMode && !isImplemented;

  return (
    <motion.button
      type="button"
      whileHover={isUnlocked ? { scale: 1.04, y: -2 } : { scale: 0.98 }}
      whileTap={isUnlocked ? { scale: 0.96 } : { scale: 0.95 }}
      onClick={handleClick}
      aria-label={
        isCompleted
          ? `Day ${dayConfig.day}: ${dayConfig.cuteBadgeName}, completed`
          : isUnlocked
          ? `Day ${dayConfig.day}: unlocked`
          : `Day ${dayConfig.day}: locked until December ${dayConfig.day}`
      }
      className={`
        relative aspect-square w-full min-w-0 rounded-2xl flex flex-col items-center justify-between p-2 sm:p-2.5
        border-2 transition-all duration-300 select-none overflow-hidden
        ${
          isCompleted
            ? 'bg-gradient-to-b from-matcha-light/60 to-cream-50 border-matcha-base/80 shadow-cute'
            : isUnlocked
            ? 'bg-white hover:bg-cream-50 border-frosting-pink shadow-door animate-gentle-bounce'
            : isWIP
            ? 'bg-stone-100/90 border-dashed border-stone-300 cursor-not-allowed opacity-60'
            : 'bg-stone-100/80 hover:bg-stone-200/60 border-stone-300/80 cursor-pointer shadow-inner'
        }
      `}
    >
      {/* Top row: Day Number + Status Icon */}
      <div className="w-full flex items-center justify-between">
        <span
          className={`
            font-display font-bold text-base sm:text-lg leading-none
            ${isCompleted ? 'text-matcha-dark' : isUnlocked ? 'text-frosting-rose' : 'text-stone-400'}
          `}
        >
          {dayConfig.day}
        </span>

        {isCompleted ? (
          <div className="w-5 h-5 rounded-full bg-matcha-base text-white flex items-center justify-center shadow-xs">
            <Check className="w-3 h-3 stroke-[3]" />
          </div>
        ) : isUnlocked ? (
          <Sparkles className="w-4 h-4 text-honey-base animate-pulse" />
        ) : isWIP ? (
          <div className="w-5 h-5 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center">
            <Wrench className="w-3 h-3" />
          </div>
        ) : (
          <div className="w-5 h-5 rounded-full bg-stone-200 text-stone-400 flex items-center justify-center">
            <Lock className="w-3 h-3 text-stone-500" />
          </div>
        )}
      </div>

      {/* Center illustration */}
      <div className="my-auto w-full flex flex-col items-center justify-center min-w-0">
        {isCompleted ? (
          <div className="flex flex-col items-center w-full min-w-0">
            <span className="text-2xl sm:text-3xl leading-none select-none filter drop-shadow-xs">
              {dayConfig.cuteBadgeEmoji}
            </span>
            <span className="w-full px-0.5 text-center text-[10px] sm:text-[11px] font-bold text-cocoa-light mt-1 leading-[1.15] line-clamp-2 break-words">
              {dayConfig.cuteBadgeName}
            </span>
          </div>
        ) : isUnlocked ? (
          <div className="flex flex-col items-center">
            <span className="text-2xl sm:text-3xl select-none filter drop-shadow-xs">
              🎁
            </span>
            <span className="text-[10px] font-semibold text-frosting-rose mt-1">
              Open!
            </span>
          </div>
        ) : isWIP ? (
          <div className="flex flex-col items-center text-stone-400">
            <span className="text-xl sm:text-2xl select-none opacity-40">
              🚧
            </span>
            <span className="text-[9px] font-bold text-amber-800 bg-amber-100/90 px-1.5 py-0.5 rounded-full mt-1">
              Sprint 2
            </span>
          </div>
        ) : (
          <div className="flex flex-col items-center text-stone-400">
            <span className="text-xl sm:text-2xl select-none opacity-50">
              ❄️
            </span>
            <span className="text-[10px] font-medium text-stone-400 mt-1">
              Dec {dayConfig.day}
            </span>
          </div>
        )}
      </div>

      {/* Bottom tag: When locked or WIP, NEVER show game type! */}
      <div className="w-full text-center">
        {isCompleted || (isUnlocked && isImplemented) ? (
          <span
            className={`
              text-[9px] sm:text-[10px] font-bold uppercase tracking-wider block truncate
              ${isCompleted ? 'text-matcha-dark' : 'text-cocoa-light'}
            `}
          >
            {dayConfig.gameType.replace('-', ' ')}
          </span>
        ) : isWIP ? (
          <span className="text-[9px] font-semibold text-stone-400 block truncate">
            In Progress
          </span>
        ) : (
          <span className="text-[9px] font-medium text-stone-400 block truncate">
            Locked
          </span>
        )}
      </div>
    </motion.button>
  );
};
