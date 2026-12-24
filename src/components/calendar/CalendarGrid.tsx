import React from 'react';
import { Award, Volume2, VolumeX, Music, Sparkles, RefreshCw, Gift } from 'lucide-react';
import { CalendarDayConfig, StoredCalendarState } from '../../types/puzzles';
import { DoorCard } from './DoorCard';
import { UnlockCountdown } from './UnlockCountdown';
import { CuteDino } from '../common/CuteDino';
import { isDayImplemented } from '../../data/puzzles';

interface CalendarGridProps {
  schedule: CalendarDayConfig[];
  calendarState: StoredCalendarState;
  isUnlocked: (day: number) => boolean;
  onOpenDoor: (day: number) => void;
  onOpenBadges: () => void;
  onOpenGrandPrize?: () => void;
  allGiftsCollected?: boolean;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  onReset: () => void;
  testMode: boolean;
  onToggleTestMode: () => void;
  isPreview: boolean;
  simulatedDay: number | null;
  showToast: (msg: string) => void;
}

export const CalendarGrid: React.FC<CalendarGridProps> = ({
  schedule,
  calendarState,
  isUnlocked,
  onOpenDoor,
  onOpenBadges,
  onOpenGrandPrize,
  allGiftsCollected = false,
  onToggleSound,
  onToggleMusic,
  onReset,
  testMode,
  isPreview,
  simulatedDay,
  showToast,
}) => {
  const completedCount = Object.keys(calendarState.completedDays).length;

  const handleLockedClick = (day: number) => {
    if (testMode && !isDayImplemented(day)) {
      showToast(`🚧 Day ${day} engine is in progress for Sprint 2!`);
    } else {
      showToast(`❄️ Door ${day} opens on Dec ${day}! Stay cozy with the dinos.`);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto px-4 py-3 flex flex-col items-center relative z-10">
      {/* Top Header / Snowy Dino Banner */}
      <header className="w-full flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {/* Animated Santa Dino Mascot */}
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-100 to-white border-2 border-sky-200 flex items-center justify-center shadow-cute overflow-hidden">
            <CuteDino type="trex-santa" size={42} />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="font-display font-bold text-lg sm:text-xl text-cocoa-dark leading-tight">
                Wordvent Calendar
              </h1>
              <span className="text-xs">❄️</span>
            </div>
            <p className="text-[11px] text-cocoa-light font-semibold">
              24-Day Winter Puzzle Quest
            </p>
          </div>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1.5">
          {/* Ambient Christmas Music Toggle */}
          <button
            type="button"
            onClick={onToggleMusic}
            aria-label="Toggle Christmas Music"
            title={(calendarState.musicEnabled ?? true) ? 'Pause Christmas Music' : 'Play Christmas Music'}
            className={`p-2 rounded-xl border shadow-xs transition-colors ${
              (calendarState.musicEnabled ?? true)
                ? 'bg-rose-50 hover:bg-rose-100 border-rose-200 text-rose-600'
                : 'bg-white hover:bg-stone-50 border-stone-200 text-stone-400'
            }`}
          >
            <Music className="w-4 h-4" />
          </button>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            aria-label="Toggle Sound"
            title={calendarState.soundEnabled ? 'Mute Sound Effects' : 'Enable Sound Effects'}
            className="p-2 rounded-xl bg-white hover:bg-stone-50 border border-stone-200 text-stone-700 shadow-xs transition-colors"
          >
            {calendarState.soundEnabled ? (
              <Volume2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <VolumeX className="w-4 h-4 text-stone-400" />
            )}
          </button>

          {/* Badges Drawer Button */}
          <button
            type="button"
            onClick={onOpenBadges}
            className="flex items-center gap-1 py-1.5 px-3 rounded-xl bg-white hover:bg-stone-50 border border-stone-200 text-stone-800 font-display font-bold text-xs shadow-xs transition-colors"
          >
            <Award className="w-4 h-4 text-honey-base" />
            <span>{calendarState.unlockedBadges.length} Badges</span>
          </button>
        </div>
      </header>

      {/* Countdown to Next Day Lock */}
      <UnlockCountdown
        schedule={schedule}
        isUnlocked={isUnlocked}
        simulatedDay={simulatedDay}
      />

      {/* Test / Preview Mode Banner */}
      {(testMode || isPreview || simulatedDay !== null) && (
        <div className="w-full mb-3 p-2 bg-amber-50 border border-amber-200 rounded-xl text-xs font-semibold text-amber-900 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            {testMode
              ? 'Test Mode ON: All implemented puzzles unlocked!'
              : isPreview
              ? 'Preview Mode Active'
              : `Simulating Dec ${simulatedDay}, 2026`}
          </span>
          <button
            onClick={onReset}
            title="Reset progress"
            className="p-1 text-amber-700 hover:text-amber-950 flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" />
            <span className="text-[10px]">Reset</span>
          </button>
        </div>
      )}

      {/* Progress pill */}
      <div className="w-full bg-white/70 backdrop-blur-xs rounded-2xl p-2.5 mb-3.5 border border-sky-100 flex items-center justify-between text-xs font-semibold text-stone-800 shadow-xs">
        <div className="flex items-center gap-2">
          <span>Sticker Progress:</span>
          <span className="font-display font-bold text-rose-600">
            {completedCount} / 24 Badges
          </span>
        </div>
        <div className="w-24 bg-stone-100 h-2 rounded-full overflow-hidden border border-stone-200">
          <div
            className="bg-gradient-to-r from-rose-400 to-amber-400 h-full transition-all duration-500 rounded-full"
            style={{ width: `${Math.round((completedCount / 24) * 100)}%` }}
          />
        </div>
      </div>

      {/* Grand Prize Voucher Banner once all 24 gifts are collected */}
      {allGiftsCollected && onOpenGrandPrize && (
        <button
          type="button"
          onClick={onOpenGrandPrize}
          className="w-full mb-3.5 p-3 rounded-2xl bg-gradient-to-r from-rose-100 via-amber-100 to-rose-100 border-2 border-frosting-pink shadow-cute flex items-center justify-between text-left hover:scale-[1.01] transition-transform"
        >
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-white border border-rose-200 flex items-center justify-center text-frosting-rose shrink-0">
              <Gift className="w-5 h-5" />
            </span>
            <div>
              <span className="font-display font-bold text-xs sm:text-sm text-cocoa-dark block">
                All 24 Gifts Collected! Grand Prize Unlocked
              </span>
              <span className="text-[11px] text-frosting-rose font-semibold">
                Tap to open your 4 cozy coupons 💖
              </span>
            </div>
          </div>
          <Sparkles className="w-4 h-4 text-honey-amber shrink-0 animate-pulse" />
        </button>
      )}

      {/* 24-Door Grid (Locked doors hide game type!) */}
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 sm:gap-3 w-full pb-8">
        {schedule.map((dayConfig) => (
          <DoorCard
            key={dayConfig.day}
            dayConfig={dayConfig}
            isUnlocked={isUnlocked(dayConfig.day)}
            isCompleted={Boolean(calendarState.completedDays[dayConfig.day])}
            isImplemented={isDayImplemented(dayConfig.day)}
            testMode={testMode}
            onOpen={onOpenDoor}
            onLockedClick={handleLockedClick}
          />
        ))}
      </div>
    </div>
  );
};
