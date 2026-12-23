import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * useSimulationClock - a play / pause / restart / scrub clock for any
 * time-based simulation. Shared by every topic that animates.
 *
 *   const clock = useSimulationClock({ duration: 2.4 });
 *   clock.time      current time in seconds (0 .. duration)
 *   clock.playing   true while the animation is running
 *   clock.play()    start, or resume; if already at the end, starts over
 *   clock.pause()
 *   clock.restart() jump to 0 and play
 *   clock.seek(t)   jump to time t and pause (used by the time slider)
 *
 * `playbackRate` slows down (<1) or speeds up (>1) the animation.
 * The clock stops by itself when it reaches `duration`.
 */
export default function useSimulationClock({ duration, playbackRate = 1 }) {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);

  // Refs let the animation loop read the latest values without restarting.
  const timeRef = useRef(0);
  const durationRef = useRef(duration);
  const rateRef = useRef(playbackRate);
  durationRef.current = duration;
  rateRef.current = playbackRate;

  const setBoth = useCallback((t) => {
    timeRef.current = t;
    setTime(t);
  }, []);

  useEffect(() => {
    if (!playing) return undefined;
    let frame;
    let last = null;

    const tick = (now) => {
      if (last !== null) {
        const elapsed = ((now - last) / 1000) * rateRef.current;
        const next = Math.min(timeRef.current + elapsed, durationRef.current);
        setBoth(next);
        if (next >= durationRef.current) {
          setPlaying(false);
          return;
        }
      }
      last = now;
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, setBoth]);

  // If the duration shrinks below the current time, pull the clock back.
  useEffect(() => {
    if (timeRef.current > duration) setBoth(Math.max(duration, 0));
  }, [duration, setBoth]);

  const restart = useCallback(() => {
    setBoth(0);
    setPlaying(true);
  }, [setBoth]);

  const play = useCallback(() => {
    if (timeRef.current >= durationRef.current) setBoth(0);
    setPlaying(true);
  }, [setBoth]);

  const pause = useCallback(() => setPlaying(false), []);

  const seek = useCallback(
    (t) => {
      setBoth(Math.min(Math.max(t, 0), durationRef.current));
      setPlaying(false);
    },
    [setBoth],
  );

  return { time, playing, play, pause, restart, seek };
}
