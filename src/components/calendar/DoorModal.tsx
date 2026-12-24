import React, { useState, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { ArrowLeft, HelpCircle, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { CalendarDayConfig, StoredCalendarState, DayCompletionRecord } from '../../types/puzzles';
import { getPuzzleForDay } from '../../data/puzzles';
import { WordleGame } from '../games/WordleGame';
import { ConnectionsGame } from '../games/ConnectionsGame';
import { BracketCityGame } from '../games/BracketCityGame';
import { NoillirkGame } from '../games/NoillirkGame';
import { SpellingBeeGame } from '../games/SpellingBeeGame';
import { StrandsGame } from '../games/StrandsGame';
import { KrillionGame } from '../games/KrillionGame';
import { RabbitholeGame } from '../games/RabbitholeGame';
import { HowToPlayModal } from '../common/HowToPlayModal';
import { RewardModal } from '../common/RewardModal';

interface DoorModalProps {
  dayConfig: CalendarDayConfig | null;
  onClose: () => void;
  calendarState: StoredCalendarState;
  onCompleteDay: (day: number, record?: Partial<DayCompletionRecord>, badgeName?: string) => void;
  onSaveProgress: (day: number, state: any) => void;
  onClearProgress: (day: number) => void;
  onToggleSound: () => void;
  showToast: (msg: string) => void;
}

export const DoorModal: React.FC<DoorModalProps> = ({
  dayConfig,
  onClose,
  calendarState,
  onCompleteDay,
  onSaveProgress,
  onClearProgress,
  onToggleSound,
  showToast,
}) => {
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showReward, setShowReward] = useState(false);
  const [gameKey, setGameKey] = useState(0);
  const [lastStats, setLastStats] = useState<{
    won?: boolean;
    guessesTaken?: number;
    score?: number;
    extraMessage?: string;
  }>({});

  const activeDayNumber = dayConfig?.day ?? null;
  const activeBadgeName = dayConfig?.cuteBadgeName;

  const handleSaveState = useCallback(
    (state: any) => {
      if (activeDayNumber !== null) {
        onSaveProgress(activeDayNumber, state);
      }
    },
    [activeDayNumber, onSaveProgress]
  );

  const handleGameComplete = useCallback(
    (stats: {
      won?: boolean;
      guessesTaken?: number;
      score?: number;
      extraMessage?: string;
    }) => {
      const isWin = stats.won !== false;
      setLastStats(stats);
      if (isWin && activeDayNumber !== null) {
        onCompleteDay(activeDayNumber, stats, activeBadgeName);
      }
      setShowReward(true);
    },
    [activeDayNumber, activeBadgeName, onCompleteDay]
  );

  if (!dayConfig) return null;

  const puzzleData = getPuzzleForDay(dayConfig.day);
  const savedState = calendarState.inProgress[dayConfig.day];
  const isAlreadyCompleted = Boolean(calendarState.completedDays[dayConfig.day]);

  const handleRetry = () => {
    setShowReward(false);
    setLastStats({});
    onClearProgress(dayConfig.day);
    setGameKey((prev) => prev + 1);
  };

  const renderGameEngine = () => {
    switch (dayConfig.gameType) {
      case 'wordle':
        return (
          <WordleGame
            key={`wordle-${dayConfig.day}-${gameKey}`}
            puzzle={puzzleData}
            onComplete={handleGameComplete}
            savedState={savedState}
            onSaveState={handleSaveState}
            onRetry={handleRetry}
            showToast={showToast}
            soundEnabled={calendarState.soundEnabled}
          />
        );
      case 'connections':
        return (
          <ConnectionsGame
            key={`connections-${dayConfig.day}-${gameKey}`}
            puzzle={puzzleData}
            onComplete={handleGameComplete}
            savedState={savedState}
            onSaveState={handleSaveState}
            onRetry={handleRetry}
            showToast={showToast}
            soundEnabled={calendarState.soundEnabled}
          />
        );
      case 'bracket-city':
        return (
          <BracketCityGame
            key={`bracket-city-${dayConfig.day}-${gameKey}`}
            puzzle={puzzleData}
            onComplete={handleGameComplete}
            savedState={savedState}
            onSaveState={handleSaveState}
            showToast={showToast}
            soundEnabled={calendarState.soundEnabled}
          />
        );
      case 'noillirk':
        return (
          <NoillirkGame
            key={`noillirk-${dayConfig.day}-${gameKey}`}
            puzzle={puzzleData}
            onComplete={handleGameComplete}
            savedState={savedState}
            onSaveState={handleSaveState}
            showToast={showToast}
            soundEnabled={calendarState.soundEnabled}
          />
        );
      case 'spelling-bee':
        return (
          <SpellingBeeGame
            key={`spelling-bee-${dayConfig.day}-${gameKey}`}
            puzzle={puzzleData}
            onComplete={handleGameComplete}
            savedState={savedState}
            onSaveState={handleSaveState}
            showToast={showToast}
            soundEnabled={calendarState.soundEnabled}
          />
        );
      case 'strands':
        return (
          <StrandsGame
            key={`strands-${dayConfig.day}-${gameKey}`}
            puzzle={puzzleData}
            onComplete={handleGameComplete}
            savedState={savedState}
            onSaveState={handleSaveState}
            showToast={showToast}
            soundEnabled={calendarState.soundEnabled}
          />
        );
      case 'krillion':
        return (
          <KrillionGame
            key={`krillion-${dayConfig.day}-${gameKey}`}
            puzzle={puzzleData}
            onComplete={handleGameComplete}
            savedState={savedState}
            onSaveState={handleSaveState}
            showToast={showToast}
            soundEnabled={calendarState.soundEnabled}
          />
        );
      case 'rabbithole':
        return (
          <RabbitholeGame
            key={`rabbithole-${dayConfig.day}-${gameKey}`}
            puzzle={puzzleData}
            onComplete={handleGameComplete}
            savedState={savedState}
            onSaveState={handleSaveState}
            showToast={showToast}
            soundEnabled={calendarState.soundEnabled}
          />
        );
      default:
        return (
          <div className="flex flex-col items-center justify-center py-12 text-center px-4">
            <span className="text-4xl mb-3">🎁</span>
            <h3 className="font-display font-bold text-lg text-cocoa-dark mb-1">
              Day {dayConfig.day} Teaser
            </h3>
            <p className="text-xs text-cocoa-light mb-4 max-w-xs">
              This engine ({dayConfig.gameType}) unlocks during Sprint 2! Try solving the teaser:
            </p>
            <WordleGame
              puzzle={puzzleData}
              onComplete={handleGameComplete}
              showToast={showToast}
              soundEnabled={calendarState.soundEnabled}
            />
          </div>
        );
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-40 bg-cream-100 flex flex-col overflow-y-auto">
        {/* Safe area padding wrapper */}
        <div className="w-full max-w-xl mx-auto flex-1 flex flex-col px-3 py-3 pb-8">
          {/* Top Navigation Bar */}
          <header className="flex items-center justify-between py-2 border-b border-cream-300 mb-3">
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1.5 py-1.5 px-3 bg-white hover:bg-cream-200 border border-cream-300 rounded-xl text-cocoa-dark font-display font-semibold text-xs shadow-xs transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Wordvent</span>
            </button>

            <div className="text-center px-2">
              <span className="font-display font-bold text-xs uppercase text-frosting-rose tracking-wider block">
                Day {dayConfig.day}
              </span>
              <h2 className="font-display font-bold text-sm sm:text-base text-cocoa-dark truncate max-w-[180px] sm:max-w-xs">
                {dayConfig.title}
              </h2>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onToggleSound}
                className="p-2 bg-white hover:bg-cream-200 border border-cream-300 rounded-xl text-cocoa-dark shadow-xs transition-colors"
              >
                {calendarState.soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-matcha-dark" />
                ) : (
                  <VolumeX className="w-4 h-4 text-stone-400" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowHowToPlay(true)}
                className="p-2 bg-white hover:bg-cream-200 border border-cream-300 rounded-xl text-cocoa-dark shadow-xs transition-colors"
              >
                <HelpCircle className="w-4 h-4 text-honey-amber" />
              </button>
            </div>
          </header>

          {/* If already completed, show completed notification banner */}
          {isAlreadyCompleted && (
            <div className="w-full mb-3 p-2.5 bg-matcha-light/60 border border-matcha-base/40 rounded-xl flex items-center justify-between text-xs font-semibold text-matcha-dark">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Day {dayConfig.day} Badge Already Earned!
              </span>
              <button
                onClick={() => setShowReward(true)}
                className="underline font-bold text-xs text-matcha-dark hover:text-emerald-900"
              >
                View Badge
              </button>
            </div>
          )}

          {/* Active Engine Container */}
          <main className="flex-1 flex flex-col items-center justify-center w-full my-auto">
            {renderGameEngine()}
          </main>
        </div>

        {/* How to play modal */}
        <HowToPlayModal
          isOpen={showHowToPlay}
          onClose={() => setShowHowToPlay(false)}
          gameType={dayConfig.gameType}
        />

        {/* Outcome modal (victory or retry on failure) */}
        <RewardModal
          isOpen={showReward}
          onClose={() => {
            setShowReward(false);
            onClose();
          }}
          onRetry={handleRetry}
          dayConfig={dayConfig}
          stats={lastStats}
        />
      </div>
    </AnimatePresence>
  );
};
