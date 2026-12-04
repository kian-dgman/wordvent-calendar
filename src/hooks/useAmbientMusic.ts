import { useEffect, useRef } from 'react';

interface NoteStep {
  freq: number; // 0 = rest
  beats: number;
  bass?: number;
}

// Note frequencies (Hz) for a warm C-major / F-major music-box medley
const N = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
};

// Gentle Christmas music-box medley: "We Wish You a Merry Christmas" + "Jingle Bells" + "Silent Night"
const MEDLEY: NoteStep[] = [
  // "We Wish You a Merry Christmas" (soft music-box)
  { freq: N.G4, beats: 1, bass: N.C4 },
  { freq: N.C5, beats: 1 },
  { freq: N.C5, beats: 0.5 },
  { freq: N.D5, beats: 0.5 },
  { freq: N.C5, beats: 0.5 },
  { freq: N.B4, beats: 0.5 },
  { freq: N.A4, beats: 1, bass: N.F4 },
  { freq: N.A4, beats: 1 },
  { freq: N.A4, beats: 1 },
  { freq: N.D5, beats: 1, bass: N.G4 },
  { freq: N.D5, beats: 0.5 },
  { freq: N.E5, beats: 0.5 },
  { freq: N.D5, beats: 0.5 },
  { freq: N.C5, beats: 0.5 },
  { freq: N.B4, beats: 1, bass: N.E4 },
  { freq: N.G4, beats: 1 },
  { freq: N.G4, beats: 1 },
  { freq: N.E5, beats: 1, bass: N.A4 },
  { freq: N.E5, beats: 0.5 },
  { freq: N.F5, beats: 0.5 },
  { freq: N.E5, beats: 0.5 },
  { freq: N.D5, beats: 0.5 },
  { freq: N.C5, beats: 1, bass: N.F4 },
  { freq: N.A4, beats: 1 },
  { freq: N.G4, beats: 0.5 },
  { freq: N.G4, beats: 0.5 },
  { freq: N.A4, beats: 1, bass: N.G4 },
  { freq: N.D5, beats: 1 },
  { freq: N.B4, beats: 1 },
  { freq: N.C5, beats: 2, bass: N.C4 },
  { freq: 0, beats: 1 },

  // "Jingle Bells" (gentle celesta chorus)
  { freq: N.E5, beats: 1, bass: N.C4 },
  { freq: N.E5, beats: 1 },
  { freq: N.E5, beats: 2 },
  { freq: N.E5, beats: 1, bass: N.C4 },
  { freq: N.E5, beats: 1 },
  { freq: N.E5, beats: 2 },
  { freq: N.E5, beats: 1, bass: N.G4 },
  { freq: N.G5, beats: 1 },
  { freq: N.C5, beats: 1.5 },
  { freq: N.D5, beats: 0.5 },
  { freq: N.E5, beats: 3, bass: N.C4 },
  { freq: 0, beats: 1 },
  { freq: N.F5, beats: 1, bass: N.F4 },
  { freq: N.F5, beats: 1 },
  { freq: N.F5, beats: 1.5 },
  { freq: N.F5, beats: 0.5 },
  { freq: N.F5, beats: 1, bass: N.C4 },
  { freq: N.E5, beats: 1 },
  { freq: N.E5, beats: 1 },
  { freq: N.E5, beats: 0.5 },
  { freq: N.E5, beats: 0.5 },
  { freq: N.G5, beats: 1, bass: N.G4 },
  { freq: N.G5, beats: 1 },
  { freq: N.F5, beats: 1 },
  { freq: N.D5, beats: 1 },
  { freq: N.C5, beats: 3, bass: N.C4 },
  { freq: 0, beats: 1.5 },

  // "Silent Night" (opening phrase)
  { freq: N.G4, beats: 1.5, bass: N.C4 },
  { freq: N.A4, beats: 0.5 },
  { freq: N.G4, beats: 1 },
  { freq: N.E4, beats: 3 },
  { freq: N.G4, beats: 1.5, bass: N.C4 },
  { freq: N.A4, beats: 0.5 },
  { freq: N.G4, beats: 1 },
  { freq: N.E4, beats: 3 },
  { freq: N.D5, beats: 2, bass: N.G4 },
  { freq: N.D5, beats: 1 },
  { freq: N.B4, beats: 3 },
  { freq: N.C5, beats: 2, bass: N.C4 },
  { freq: N.C5, beats: 1 },
  { freq: N.G4, beats: 3 },
  { freq: 0, beats: 2 },
];

const BEAT_MS = 430; // ~139 bpm eighth/quarter feel -> gentle cozy music box

/**
 * Plays a gentle, zero-asset Web Audio Christmas music-box loop when enabled.
 * Starts automatically on the first user gesture to comply with browser autoplay policies.
 */
export function useAmbientMusic(enabled: boolean) {
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const timerRef = useRef<number | null>(null);
  const stepIndexRef = useRef(0);
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  useEffect(() => {
    const clearTimer = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    const playMusicBoxNote = (freq: number, durationSec: number, volume: number) => {
      const ctx = ctxRef.current;
      const master = masterGainRef.current;
      if (!ctx || !master || ctx.state !== 'running') return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      const overtoneGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      // Soft celesta/music-box octave shimmer
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, now);
      overtoneGain.gain.setValueAtTime(0.14, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.35, durationSec * 1.4));

      osc.connect(gain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(master);

      const stopAt = now + Math.max(0.4, durationSec * 1.45);
      osc.start(now);
      overtone.start(now);
      osc.stop(stopAt);
      overtone.stop(stopAt);
    };

    const scheduleNext = () => {
      clearTimer();
      if (!enabledRef.current || document.hidden) return;
      const ctx = ctxRef.current;
      if (!ctx || ctx.state !== 'running') return;

      const step = MEDLEY[stepIndexRef.current % MEDLEY.length];
      stepIndexRef.current = (stepIndexRef.current + 1) % MEDLEY.length;

      const stepMs = step.beats * BEAT_MS;
      const durationSec = stepMs / 1000;

      if (step.freq > 0) {
        playMusicBoxNote(step.freq, durationSec, 0.11);
      }
      if (step.bass) {
        playMusicBoxNote(step.bass, durationSec * 1.5, 0.05);
      }

      timerRef.current = window.setTimeout(scheduleNext, stepMs);
    };

    const ensureStarted = (fromGesture: boolean) => {
      if (!enabledRef.current || document.hidden) return;
      if (!ctxRef.current) {
        if (!fromGesture) return; // Wait for a real user gesture before creating AudioContext
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 2600;

        const master = ctx.createGain();
        master.gain.value = 0.9;
        master.connect(filter);
        filter.connect(ctx.destination);

        ctxRef.current = ctx;
        masterGainRef.current = master;
      }

      const ctx = ctxRef.current;
      if (ctx.state === 'suspended') {
        ctx
          .resume()
          .then(() => {
            if (enabledRef.current && !document.hidden && timerRef.current === null && ctx.state === 'running') {
              scheduleNext();
            }
          })
          .catch(() => {});
        return;
      }

      if (timerRef.current === null && ctx.state === 'running') {
        scheduleNext();
      }
    };

    if (!enabled) {
      clearTimer();
      if (ctxRef.current && ctxRef.current.state === 'running') {
        ctxRef.current.suspend().catch(() => {});
      }
      return;
    }

    const handleGesture = () => {
      ensureStarted(true);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        clearTimer();
      } else if (enabledRef.current) {
        ensureStarted(false);
      }
    };

    window.addEventListener('click', handleGesture, { capture: true, passive: true });
    window.addEventListener('touchend', handleGesture, { capture: true, passive: true });
    window.addEventListener('pointerdown', handleGesture, { capture: true, passive: true });
    window.addEventListener('keydown', handleGesture, { capture: true, passive: true });
    document.addEventListener('visibilitychange', handleVisibility);

    // Resume immediately if AudioContext was already created & unlocked
    ensureStarted(false);

    return () => {
      clearTimer();
      window.removeEventListener('click', handleGesture, { capture: true });
      window.removeEventListener('touchend', handleGesture, { capture: true });
      window.removeEventListener('pointerdown', handleGesture, { capture: true });
      window.removeEventListener('keydown', handleGesture, { capture: true });
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [enabled]);
}
