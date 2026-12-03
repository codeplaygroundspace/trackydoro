'use client';

import { useEffect } from 'react';

export type SoundType = 'complete' | 'start' | 'reset';

interface UseAudioReturn {
  playSound: (soundType: SoundType) => void;
  /** Plays a sound at a wall-clock time (ms). Returns a cancel function. */
  scheduleSound: (soundType: SoundType, atMs: number) => () => void;
}

const SOURCES: Record<SoundType, string> = {
  complete: '/sounds/UI_pomodoro_finish.wav',
  start: '/sounds/UI_pomodoro_start.wav',
  reset: '/sounds/UI_pomodoro_reset.wav',
};

/*
 * Sounds play through the Web Audio API rather than <audio> elements:
 *
 * - Browsers only allow sound after the user has interacted with the page.
 *   The timer's finish sound is never started by a click, so Safari and iOS
 *   blocked it. We unlock one shared AudioContext on the first tap or key
 *   press; after that it can play at any time, including when the timer ends.
 * - Each play gets a fresh source, so a sound can overlap itself. An <audio>
 *   element ignores play() while it is still playing, which silenced quick
 *   pause/resume taps.
 *
 * Shared at module level so every component using the hook reuses one
 * context and one set of decoded sounds.
 */

type AudioContextCtor = typeof AudioContext;

let context: AudioContext | null = null;
const rawFiles: Partial<Record<SoundType, Promise<ArrayBuffer>>> = {};
const decoded: Partial<Record<SoundType, Promise<AudioBuffer | null>>> = {};
let unlockListening = false;

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null;
  return (
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext ??
    null
  );
}

function getContext(): AudioContext | null {
  if (context) return context;
  const Ctor = getAudioContextCtor();
  if (!Ctor) return null;
  context = new Ctor();
  return context;
}

/** Downloads the files early, without creating an AudioContext before a gesture. */
function prefetch() {
  for (const type of Object.keys(SOURCES) as SoundType[]) {
    rawFiles[type] ??= fetch(SOURCES[type]).then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.arrayBuffer();
    });
    // A failed download can be retried on the next play.
    rawFiles[type]!.catch(() => delete rawFiles[type]);
  }
}

function getBuffer(ctx: AudioContext, type: SoundType): Promise<AudioBuffer | null> {
  decoded[type] ??= (async () => {
    try {
      prefetch();
      // decodeAudioData takes ownership of the buffer, so decode a copy.
      const data = (await rawFiles[type]!).slice(0);
      return await ctx.decodeAudioData(data);
    } catch (error) {
      console.error(`Error loading ${type} sound:`, error);
      delete decoded[type];
      return null;
    }
  })();
  return decoded[type]!;
}

function unlock() {
  const ctx = getContext();
  if (!ctx) return;
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  // iOS only fully unlocks once something plays inside the gesture: a 1-sample silent buffer.
  const silent = ctx.createBufferSource();
  silent.buffer = ctx.createBuffer(1, 1, 22050);
  silent.connect(ctx.destination);
  silent.start(0);
  // Decode now, so the first real sound plays without a delay.
  for (const type of Object.keys(SOURCES) as SoundType[]) void getBuffer(ctx, type);
}

const UNLOCK_EVENTS = ['pointerdown', 'keydown', 'touchend'] as const;

function listenForUnlock() {
  if (unlockListening || typeof window === 'undefined') return;
  unlockListening = true;
  const handler = () => {
    unlock();
    if (context?.state === 'running') {
      UNLOCK_EVENTS.forEach((e) => window.removeEventListener(e, handler, true));
      unlockListening = false;
    }
  };
  UNLOCK_EVENTS.forEach((e) => window.addEventListener(e, handler, true));
}

function playWithElement(type: SoundType) {
  new Audio(SOURCES[type]).play().catch((error) => {
    console.error(`Error playing ${type} sound:`, error);
  });
}

/*
 * Scheduled sounds. Browsers slow down timers in background tabs (Chrome runs
 * them as rarely as once a minute), so the timer can notice it has finished
 * late, and the finish sound would come late too. The audio clock is not
 * slowed down, so the finish sound is booked on it for the exact end time.
 */
interface ScheduledSound {
  type: SoundType;
  cancelled: boolean;
  source: AudioBufferSourceNode | null;
  /** Start time on the AudioContext clock (seconds). */
  startAt: number;
}

const scheduled = new Set<ScheduledSound>();

async function book(entry: ScheduledSound, atMs: number) {
  const ctx = getContext();
  if (!ctx) return;
  // Waits for the first tap or key press if audio isn't unlocked yet.
  if (ctx.state !== 'running') await ctx.resume().catch(() => {});
  if (entry.cancelled || ctx.state !== 'running') return;
  const buffer = await getBuffer(ctx, entry.type);
  if (!buffer || entry.cancelled) return;
  const delay = (atMs - Date.now()) / 1000;
  // Too close or already past: the timer's own finish handler plays it.
  if (delay < 0.1) return;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  entry.startAt = ctx.currentTime + delay;
  source.start(entry.startAt);
  entry.source = source;
}

function scheduleSound(type: SoundType, atMs: number): () => void {
  const entry: ScheduledSound = { type, cancelled: false, source: null, startAt: Infinity };
  scheduled.add(entry);
  void book(entry, atMs);
  return () => {
    entry.cancelled = true;
    scheduled.delete(entry);
    // Stop it only if it hasn't started yet (paused or reset early). Never cut
    // off a sound that is already playing.
    if (entry.source && context && context.currentTime < entry.startAt) {
      entry.source.stop();
    }
  };
}

/** True when a booked sound of this type has already started (or is about to). */
function alreadyPlayedBySchedule(type: SoundType): boolean {
  if (!context) return false;
  for (const entry of scheduled) {
    if (entry.type === type && entry.source && context.currentTime >= entry.startAt - 0.5) {
      return true;
    }
  }
  return false;
}

async function playSound(type: SoundType) {
  // The booked finish sound has already played on time: don't play it twice.
  if (alreadyPlayedBySchedule(type)) return;
  const ctx = getContext();
  if (!ctx) {
    playWithElement(type);
    return;
  }
  // Safari can suspend or interrupt the context (for example in a background tab).
  if (ctx.state !== 'running') {
    await ctx.resume().catch(() => {});
  }
  if (ctx.state !== 'running') {
    console.error(`Error playing ${type} sound: audio is blocked until the page is clicked.`);
    return;
  }
  const buffer = await getBuffer(ctx, type);
  if (!buffer) return;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  source.start();
}

export function useAudio(): UseAudioReturn {
  useEffect(() => {
    prefetch();
    listenForUnlock();
  }, []);

  return { playSound: (type) => void playSound(type), scheduleSound };
}
