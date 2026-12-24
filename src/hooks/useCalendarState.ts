import { useState, useEffect, useCallback, useMemo } from 'react';
import { StoredCalendarState, DayCompletionRecord } from '../types/puzzles';
import { isDayImplemented } from '../data/puzzles';

const STORAGE_KEY = 'advent_calendar_state_v1';
const TEST_MODE_KEY = 'advent_test_mode_active';

const DEFAULT_STATE: StoredCalendarState = {
  completedDays: {},
  inProgress: {},
  unlockedBadges: [],
  hasSeenIntro: false,
  hasClaimedGrandPrize: false,
  redeemedGrandPrizes: [],
  soundEnabled: true,
  musicEnabled: true,
};

function getQueryParams() {
  if (typeof window === 'undefined') {
    return { preview: false, simulatedDay: null };
  }
  const params = new URLSearchParams(window.location.search);
  const preview = params.get('preview') === 'true' || params.get('test') === 'true';
  const dayParam = params.get('day');
  const simulatedDay = dayParam ? parseInt(dayParam, 10) : null;
  return { preview, simulatedDay };
}

export function useCalendarState() {
  const [state, setState] = useState<StoredCalendarState>(() => {
    if (typeof window === 'undefined') return DEFAULT_STATE;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_STATE, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.error('Error loading advent state from localStorage', e);
    }
    return DEFAULT_STATE;
  });

  const queryParams = useMemo(() => getQueryParams(), []);

  // Test mode flag: enabled via query param or localStorage toggle
  const [testMode, setTestMode] = useState<boolean>(() => {
    if (queryParams.preview) return true;
    if (typeof window !== 'undefined') {
      return localStorage.getItem(TEST_MODE_KEY) === 'true';
    }
    return false;
  });

  // Save state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.error('Error saving advent state', e);
    }
  }, [state]);

  // Save testMode
  useEffect(() => {
    try {
      localStorage.setItem(TEST_MODE_KEY, String(testMode));
    } catch {}
  }, [testMode]);

  // Determine if a door is unlocked
  const isUnlocked = useCallback((day: number): boolean => {
    // In test mode: all implemented days are unlocked for testing!
    if (testMode || queryParams.preview) {
      return isDayImplemented(day);
    }

    if (queryParams.simulatedDay !== null) {
      return day <= queryParams.simulatedDay;
    }

    const now = new Date();
    // Wordvent target year: 2026, Month 11 (December)
    const targetDate = new Date(2026, 11, day, 0, 0, 0);
    return now >= targetDate;
  }, [testMode, queryParams.preview, queryParams.simulatedDay]);

  const toggleTestMode = useCallback(() => {
    setTestMode((prev) => !prev);
  }, []);

  const markDayCompleted = useCallback((
    day: number,
    record: Partial<DayCompletionRecord> = {},
    badgeId?: string
  ) => {
    setState((prev) => {
      const updatedCompleted = {
        ...prev.completedDays,
        [day]: {
          completedAt: new Date().toISOString(),
          ...record,
        },
      };

      const updatedBadges = badgeId && !prev.unlockedBadges.includes(badgeId)
        ? [...prev.unlockedBadges, badgeId]
        : prev.unlockedBadges;

      const newInProgress = { ...prev.inProgress };
      delete newInProgress[day];

      return {
        ...prev,
        completedDays: updatedCompleted,
        unlockedBadges: updatedBadges,
        inProgress: newInProgress,
      };
    });
  }, []);

  const saveInProgress = useCallback((day: number, puzzleState: any) => {
    setState((prev) => ({
      ...prev,
      inProgress: {
        ...prev.inProgress,
        [day]: puzzleState,
      },
    }));
  }, []);

  const clearInProgress = useCallback((day: number) => {
    setState((prev) => {
      const newInProgress = { ...prev.inProgress };
      delete newInProgress[day];
      return {
        ...prev,
        inProgress: newInProgress,
      };
    });
  }, []);

  const toggleSound = useCallback(() => {
    setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const toggleMusic = useCallback(() => {
    setState((prev) => ({ ...prev, musicEnabled: !(prev.musicEnabled ?? true) }));
  }, []);

  const setHasSeenIntro = useCallback((seen: boolean) => {
    setState((prev) => ({ ...prev, hasSeenIntro: seen }));
  }, []);

  const markGrandPrizeClaimed = useCallback(() => {
    setState((prev) => ({ ...prev, hasClaimedGrandPrize: true }));
  }, []);

  const toggleGrandPrizeCoupon = useCallback((couponId: string) => {
    setState((prev) => {
      const current = prev.redeemedGrandPrizes ?? [];
      const next = current.includes(couponId)
        ? current.filter((id) => id !== couponId)
        : [...current, couponId];
      return { ...prev, redeemedGrandPrizes: next };
    });
  }, []);

  const resetAllState = useCallback(() => {
    if (window.confirm('Reset all advent calendar progress and unlocked treats?')) {
      setState(DEFAULT_STATE);
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  return {
    state,
    testMode,
    toggleTestMode,
    isPreview: queryParams.preview,
    simulatedDay: queryParams.simulatedDay,
    isUnlocked,
    markDayCompleted,
    saveInProgress,
    clearInProgress,
    toggleSound,
    toggleMusic,
    setHasSeenIntro,
    markGrandPrizeClaimed,
    toggleGrandPrizeCoupon,
    resetAllState,
  };
}
