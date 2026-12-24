import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Award, Lock, Gift } from 'lucide-react';
import { CalendarDayConfig } from '../../types/puzzles';

interface BadgeShelfModalProps {
  isOpen: boolean;
  onClose: () => void;
  schedule: CalendarDayConfig[];
  unlockedBadgeIds: string[];
  allGiftsCollected?: boolean;
  onOpenGrandPrize?: () => void;
}

export const BadgeShelfModal: React.FC<BadgeShelfModalProps> = ({
  isOpen,
  onClose,
  schedule,
  unlockedBadgeIds,
  allGiftsCollected = false,
  onOpenGrandPrize,
}) => {
  if (!isOpen) return null;

  const totalUnlocked = unlockedBadgeIds.length;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="bg-cream-50 rounded-3xl max-w-md w-full p-6 shadow-door border-2 border-cocoa-light relative max-h-[85vh] flex flex-col"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-cocoa-light/60 hover:text-cocoa-dark rounded-full"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 text-honey-amber mb-1">
            <Award className="w-5 h-5" />
            <span className="font-display font-bold text-xs uppercase tracking-wider">Trophy Shelf</span>
          </div>

          <h2 className="text-2xl font-display font-bold text-cocoa-dark mb-1">
            Dino & Treats Sticker Shelf
          </h2>
          <p className="text-xs text-cocoa-light/80 mb-4">
            Unlocked: <span className="font-bold text-matcha-dark">{totalUnlocked} / 24</span> winter badges collected
          </p>

          {/* Badge Grid */}
          <div className="overflow-y-auto pr-1 grid grid-cols-3 sm:grid-cols-4 gap-3 py-2">
            {schedule.map((item) => {
              const isUnlocked = unlockedBadgeIds.includes(item.cuteBadgeName) || unlockedBadgeIds.includes(item.puzzleId);
              return (
                <div
                  key={item.day}
                  className={`
                    flex flex-col items-center justify-center p-2.5 rounded-2xl border text-center transition-all
                    ${
                      isUnlocked
                        ? 'bg-white border-honey-base shadow-sm scale-100'
                        : 'bg-cream-200/50 border-cream-300 opacity-50'
                    }
                  `}
                >
                  <div className="relative w-12 h-12 flex items-center justify-center text-2xl select-none mb-1">
                    {isUnlocked ? (
                      item.cuteBadgeEmoji
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-stone-300/60 flex items-center justify-center text-stone-500">
                        <Lock className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] font-bold text-cocoa-dark leading-tight line-clamp-2">
                    {isUnlocked ? item.cuteBadgeName : `Day ${item.day}`}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex flex-col gap-2">
            {allGiftsCollected && onOpenGrandPrize && (
              <button
                type="button"
                onClick={onOpenGrandPrize}
                className="w-full py-3 bg-frosting-pink hover:bg-frosting-rose text-white rounded-xl font-display font-bold text-sm shadow-sm transition-colors flex items-center justify-center gap-2"
              >
                <Gift className="w-4 h-4" />
                <span>View Grand Prize Coupons</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="w-full py-3 bg-cream-200 hover:bg-cream-300 border border-cream-300 text-cocoa-dark rounded-xl font-display font-semibold text-sm transition-colors"
            >
              Close Shelf
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
