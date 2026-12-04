import React, { useState, useCallback } from 'react';
import { CALENDAR_SCHEDULE } from './data/calendarSchedule';
import { useCalendarState } from './hooks/useCalendarState';
import { CalendarGrid } from './components/calendar/CalendarGrid';
import { DoorModal } from './components/calendar/DoorModal';
import { BadgeShelfModal } from './components/common/BadgeShelfModal';
import { Toast } from './components/common/Toast';
import { Snowfall } from './components/common/Snowfall';
import { FestiveBackdrop } from './components/common/FestiveBackdrop';
import { useAmbientMusic } from './hooks/useAmbientMusic';

export const App: React.FC = () => {
  const {
    state,
    testMode,
    toggleTestMode,
    isPreview,
    simulatedDay,
    isUnlocked,
    markDayCompleted,
    saveInProgress,
    clearInProgress,
    toggleSound,
    toggleMusic,
    resetAllState,
  } = useCalendarState();

  const musicEnabled = state.musicEnabled ?? true;
  useAmbientMusic(musicEnabled);

  const [activeDay, setActiveDay] = useState<number | null>(null);
  const [showBadgeShelf, setShowBadgeShelf] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 2500);
  }, []);

  const activeDayConfig = activeDay
    ? CALENDAR_SCHEDULE.find((d) => d.day === activeDay) || null
    : null;

  return (
    <div className="min-h-[100dvh] flex flex-col bg-gradient-to-b from-[#ffe4e6] via-[#fff6ec] to-[#dcfce7] text-cocoa-dark font-sans select-none antialiased relative">
      {/* Festive Christmas Backdrop & Falling Snowflakes */}
      <FestiveBackdrop />
      <Snowfall />

      {/* Wordvent Grid */}
      <CalendarGrid
        schedule={CALENDAR_SCHEDULE}
        calendarState={state}
        isUnlocked={isUnlocked}
        onOpenDoor={(day) => setActiveDay(day)}
        onOpenBadges={() => setShowBadgeShelf(true)}
        onToggleSound={toggleSound}
        onToggleMusic={toggleMusic}
        onReset={resetAllState}
        testMode={testMode}
        onToggleTestMode={toggleTestMode}
        isPreview={isPreview}
        simulatedDay={simulatedDay}
        showToast={showToast}
      />

      {/* Door Modal (Interactive Game Engine) */}
      {activeDayConfig && (
        <DoorModal
          dayConfig={activeDayConfig}
          onClose={() => setActiveDay(null)}
          calendarState={state}
          onCompleteDay={markDayCompleted}
          onSaveProgress={saveInProgress}
          onClearProgress={clearInProgress}
          onToggleSound={toggleSound}
          showToast={showToast}
        />
      )}

      {/* Collectible Badge Trophy Shelf */}
      <BadgeShelfModal
        isOpen={showBadgeShelf}
        onClose={() => setShowBadgeShelf(false)}
        schedule={CALENDAR_SCHEDULE}
        unlockedBadgeIds={state.unlockedBadges}
      />

      {/* Notification Toast */}
      <Toast message={toastMessage} />
    </div>
  );
};

export default App;
