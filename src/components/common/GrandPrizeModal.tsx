import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Sparkles, Heart, Ticket, X, Check } from 'lucide-react';
import { CuteDino } from './CuteDino';

export interface GrandPrizeCoupon {
  id: string;
  emoji: string;
  title: string;
  subtitle: string;
}

export const GRAND_PRIZE_COUPONS: GrandPrizeCoupon[] = [
  {
    id: 'treat-run',
    emoji: '☕',
    title: 'Coffee / Sweet Treat Run',
    subtitle: 'My treat whenever you want a pick-me-up',
  },
  {
    id: 'dinner-pick',
    emoji: '🍽️',
    title: 'Dinner Pick',
    subtitle: 'Your restaurant or takeout choice, zero debates',
  },
  {
    id: 'massage',
    emoji: '💆‍♀️',
    title: '20-Min Massage',
    subtitle: 'Back, shoulder, or foot massage anytime',
  },
  {
    id: 'movie-night',
    emoji: '🎬',
    title: 'Cozy Movie / Show Night',
    subtitle: 'Your pick on the screen + snacks stocked',
  },
];

interface GrandPrizeModalProps {
  isOpen: boolean;
  onClose: () => void;
  redeemedIds?: string[];
  onToggleCoupon?: (couponId: string) => void;
}

export const GrandPrizeModal: React.FC<GrandPrizeModalProps> = ({
  isOpen,
  onClose,
  redeemedIds = [],
  onToggleCoupon,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    confetti({
      particleCount: 110,
      spread: 85,
      origin: { y: 0.55 },
      colors: ['#FB7185', '#F59E0B', '#4ADE80', '#FDE2E4', '#FBBF24', '#EC4899'],
    });
    const timer = window.setTimeout(() => {
      confetti({
        particleCount: 70,
        spread: 70,
        origin: { y: 0.45 },
        colors: ['#FB7185', '#F59E0B', '#FDE2E4', '#FBBF24'],
      });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
        <motion.div
          initial={{ scale: 0.84, opacity: 0, y: 24 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.88, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 20, stiffness: 260 }}
          className="bg-cream-50 rounded-3xl max-w-md w-full p-6 shadow-door border-2 border-honey-base relative overflow-hidden text-center max-h-[90vh] flex flex-col"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Grand Prize"
            className="absolute top-4 right-4 p-2 text-cocoa-light/60 hover:text-cocoa-dark hover:bg-cream-200 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="flex justify-center items-center gap-1.5 text-frosting-rose mb-1">
            <Sparkles className="w-4 h-4 animate-pulse" />
            <span className="font-display font-bold text-xs tracking-wider uppercase">
              24 / 24 Gifts Collected!
            </span>
            <Sparkles className="w-4 h-4 animate-pulse" />
          </div>

          <h2 className="text-2xl font-display font-bold text-cocoa-dark leading-tight mb-1">
            Your Grand Prize Pack!
          </h2>
          <p className="text-xs text-cocoa-light mb-2">
            You finished every puzzle! Here are <strong>4 cozy coupons</strong> just for the two of us (tap any to mark redeemed).
          </p>

          <div className="flex justify-center -my-1">
            <CuteDino type="trex-santa" size={50} />
          </div>

          {/* 4 Mini-Coupons List */}
          <div className="my-2.5 overflow-y-auto space-y-2 pr-0.5 text-left">
            {GRAND_PRIZE_COUPONS.map((coupon) => {
              const isRedeemed = redeemedIds.includes(coupon.id);
              return (
                <button
                  key={coupon.id}
                  type="button"
                  onClick={() => onToggleCoupon?.(coupon.id)}
                  style={{ touchAction: 'manipulation' }}
                  className={[
                    'w-full p-3 rounded-2xl border-2 border-dashed flex items-center gap-3 transition-all text-left',
                    isRedeemed
                      ? 'bg-matcha-light/30 border-matcha-base/60 opacity-75'
                      : 'bg-gradient-to-r from-rose-50/90 via-amber-50/70 to-white border-frosting-pink hover:scale-[1.01] shadow-xs',
                  ].join(' ')}
                >
                  <div className="w-10 h-10 rounded-xl bg-white border border-amber-200 flex items-center justify-center text-xl shrink-0">
                    {coupon.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Ticket className="w-3.5 h-3.5 text-frosting-rose shrink-0" />
                      <span
                        className={`font-display font-bold text-sm truncate ${
                          isRedeemed ? 'line-through text-cocoa-light' : 'text-cocoa-dark'
                        }`}
                      >
                        {coupon.title}
                      </span>
                    </div>
                    <p className="text-[11px] text-cocoa-light leading-snug mt-0.5">
                      {coupon.subtitle}
                    </p>
                  </div>
                  <div
                    className={[
                      'px-2 py-1 rounded-full text-[10px] font-bold font-mono shrink-0 flex items-center gap-1',
                      isRedeemed
                        ? 'bg-matcha-base text-white'
                        : 'bg-white text-frosting-rose border border-rose-200',
                    ].join(' ')}
                  >
                    {isRedeemed ? (
                      <>
                        <Check className="w-3 h-3" />
                        <span>Used</span>
                      </>
                    ) : (
                      <span>Valid</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="mt-2 w-full py-3 px-4 bg-frosting-pink hover:bg-frosting-rose text-white border-b-4 border-rose-600 active:border-b-0 active:translate-y-1 rounded-xl font-display font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 shrink-0"
          >
            <Heart className="w-4 h-4 fill-white" />
            <span>Save My Coupons!</span>
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
