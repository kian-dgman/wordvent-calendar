import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Sparkles, CheckCircle2, X, RotateCcw } from 'lucide-react';
import { CalendarDayConfig } from '../../types/puzzles';
import { CuteDino } from './CuteDino';

interface RewardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRetry?: () => void;
  dayConfig: CalendarDayConfig;
  stats?: {
    won?: boolean;
    guessesTaken?: number;
    score?: number;
    extraMessage?: string;
  };
}

export const RewardModal: React.FC<RewardModalProps> = ({
  isOpen,
  onClose,
  onRetry,
  dayConfig,
  stats,
}) => {
  const isWin = stats?.won !== false;

  useEffect(() => {
    if (isOpen && isWin) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FB7185', '#F59E0B', '#4ADE80', '#A855F7', '#FDE2E4', '#93C5FD'],
      });
    }
  }, [isOpen, isWin]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ scale: 0.85, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.85, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 22, stiffness: 280 }}
          className="bg-cream-50 rounded-3xl max-w-sm w-full p-5 sm:p-6 shadow-door border-2 border-cocoa-light relative overflow-y-auto max-h-[90dvh] text-center"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            aria-label="Close reward modal"
            className="absolute top-4 right-4 p-2 text-cocoa-light/60 hover:text-cocoa-dark hover:bg-cream-200 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {isWin ? (
            <>
              {/* Sparkles header */}
              <div className="flex justify-center items-center gap-2 text-frosting-rose mb-1">
                <Sparkles className="w-5 h-5 animate-pulse" />
                <span className="font-display font-bold text-sm tracking-wide uppercase">
                  Day {dayConfig.day} Completed!
                </span>
                <Sparkles className="w-5 h-5 animate-pulse" />
              </div>

              <h2 className="text-2xl font-display font-bold text-cocoa-dark mb-3">
                Dino Victory!
              </h2>

              {/* Badge Display */}
              <div className="relative mx-auto w-28 h-28 mb-3">
                <div className="absolute inset-0 bg-gradient-to-tr from-honey-light via-frosting-soft to-matcha-light rounded-2xl rotate-6 border border-amber-200/50" />
                <div className="relative w-full h-full bg-white rounded-2xl border-2 border-honey-base flex flex-col items-center justify-center shadow-cute px-1.5">
                  <span className="text-4xl select-none">{dayConfig.cuteBadgeEmoji}</span>
                  <span className="text-[11px] font-bold text-cocoa-light mt-1 leading-tight text-center line-clamp-2 break-words">
                    {dayConfig.cuteBadgeName}
                  </span>
                </div>
                <div className="absolute -top-2 -right-2 bg-matcha-base text-white p-1 rounded-full shadow-sm">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>

              {/* Dino Mascot celebrating */}
              <div className="flex justify-center -my-1">
                <CuteDino type="trex-santa" size={48} />
              </div>

              {/* Reward Note */}
              {dayConfig.rewardNote && (
                <p className="text-xs sm:text-sm text-cocoa-light/90 italic font-medium px-3 py-2.5 my-3 bg-cream-200/60 rounded-xl border border-cream-300">
                  "{dayConfig.rewardNote}"
                </p>
              )}

              {/* Stats if available */}
              {stats?.extraMessage && (
                <p className="text-xs font-semibold text-cocoa-dark mb-3">
                  {stats.extraMessage}
                </p>
              )}

              {/* Actions */}
              <div className="mt-3">
                <button
                  onClick={onClose}
                  className="w-full py-3.5 px-4 bg-frosting-pink hover:bg-frosting-rose text-white border-b-4 border-rose-600 active:border-b-0 active:translate-y-1 rounded-xl font-display font-bold text-sm shadow-md transition-all flex items-center justify-center mx-auto"
                >
                  Back to Calendar
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex justify-center items-center gap-2 text-stone-500 mb-1">
                <span className="font-display font-bold text-xs tracking-wide uppercase">
                  Day {dayConfig.day} • Out of Tries
                </span>
              </div>

              <h2 className="text-2xl font-display font-bold text-cocoa-dark mb-3">
                So Close!
              </h2>

              <div className="flex justify-center my-2">
                <CuteDino type="brachio-scarf" size={56} />
              </div>

              <p className="text-xs sm:text-sm text-cocoa-light font-medium px-3 py-2.5 my-3 bg-cream-200/60 rounded-xl border border-cream-300">
                {stats?.extraMessage || 'You ran out of tries this round. Give it another shot to earn the badge!'}
              </p>

              <div className="mt-4 flex flex-col gap-2">
                {onRetry && (
                  <button
                    onClick={onRetry}
                    className="w-full py-3.5 px-4 bg-frosting-pink hover:bg-frosting-rose text-white border-b-4 border-rose-600 active:border-b-0 active:translate-y-1 rounded-xl font-display font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Try Again</span>
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="w-full py-3 px-4 bg-cream-200 hover:bg-cream-300 border border-cream-300 text-cocoa-dark rounded-xl font-display font-semibold text-sm transition-colors"
                >
                  Back to Calendar
                </button>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
