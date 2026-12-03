import React, { useState, useEffect, useMemo } from 'react';
import { Clock, Sparkles } from 'lucide-react';
import { CalendarDayConfig } from '../../types/puzzles';

interface UnlockCountdownProps {
  schedule: CalendarDayConfig[];
  isUnlocked: (day: number) => boolean;
  simulatedDay: number | null;
}

export const UnlockCountdown: React.FC<UnlockCountdownProps> = ({
  schedule,
  isUnlocked,
  simulatedDay,
}) => {
  // Find the next locked day
  const nextLockedDay = useMemo(() => {
    const locked = schedule.find((item) => !isUnlocked(item.day));
    return locked ? locked.day : null;
  }, [schedule, isUnlocked]);

  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    totalMs: number;
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: 0 });

  useEffect(() => {
    if (!nextLockedDay) return;

    const calculateTimeRemaining = () => {
      const now = simulatedDay !== null
        ? new Date(2026, 11, simulatedDay, 12, 0, 0) // Midday of simulated day
        : new Date();

      const target = new Date(2026, 11, nextLockedDay, 0, 0, 0);
      const diff = target.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: 0 });
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      setTimeLeft({ days, hours, minutes, seconds, totalMs: diff });
    };

    calculateTimeRemaining();
    const interval = setInterval(calculateTimeRemaining, 1000);
    return () => clearInterval(interval);
  }, [nextLockedDay, simulatedDay]);

  if (!nextLockedDay) {
    return (
      <div className="w-full bg-white/80 backdrop-blur-sm border border-emerald-300 rounded-2xl p-2.5 mb-3 flex items-center justify-center gap-2 text-xs font-bold text-emerald-800 shadow-sm">
        <Sparkles className="w-4 h-4 text-emerald-600" />
        <span>All 24 Winter Doors Unlocked! Happy Wordvent! 🎄🦖</span>
      </div>
    );
  }

  return (
    <div className="w-full bg-white/85 backdrop-blur-sm border-2 border-sky-200/90 rounded-2xl p-3 mb-3 shadow-cute flex items-center justify-between text-xs">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-xl bg-sky-100 flex items-center justify-center text-sky-600">
          <Clock className="w-4 h-4 animate-spin-slow" />
        </div>
        <div>
          <span className="font-display font-bold text-cocoa-dark block leading-tight">
            Door {nextLockedDay} Countdown
          </span>
          <span className="text-[10px] text-cocoa-light font-medium">
            Opens Dec {nextLockedDay}, 2026 at midnight
          </span>
        </div>
      </div>

      {/* Countdown pill */}
      <div className="flex items-center gap-1 font-display font-bold text-sky-950 bg-sky-50 border border-sky-200 px-3 py-1.5 rounded-xl shadow-xs">
        {timeLeft.days > 0 && <span>{timeLeft.days}d </span>}
        <span>
          {String(timeLeft.hours).padStart(2, '0')}h :{' '}
          {String(timeLeft.minutes).padStart(2, '0')}m :{' '}
          <span className="text-frosting-rose">{String(timeLeft.seconds).padStart(2, '0')}s</span>
        </span>
      </div>
    </div>
  );
};
