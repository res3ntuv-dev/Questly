"use client";

import { useState, useEffect, useRef, useCallback } from "react";

export interface TimerState {
  minutes: number;
  secondsLeft: number;
  isRunning: boolean;
  isDone: boolean;
  progress: number;
}

export interface TimerActions {
  start: () => void;
  pause: () => void;
  toggle: () => void;
  reset: () => void;
  setPreset: (minutes: number) => void;
  close: () => void;
}

const DEFAULT_MINUTES = 25;

export function useTimer(
  onComplete?: () => void
): [TimerState, TimerActions] {
  const [minutes, setMinutes] = useState(DEFAULT_MINUTES);
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_MINUTES * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const onCompleteRef = useRef(onComplete);

  // Keep callback ref up to date
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const totalSeconds = minutes * 60;
  const progress = ((totalSeconds - secondsLeft) / totalSeconds) * 100;

  const clearTimerInterval = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((s) => {
          if (s <= 1) {
            clearTimerInterval();
            setIsRunning(false);
            setIsDone(true);
            onCompleteRef.current?.();
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    } else {
      clearTimerInterval();
    }

    return () => clearTimerInterval();
  }, [isRunning, clearTimerInterval]);

  const start = useCallback(() => setIsRunning(true), []);
  const pause = useCallback(() => setIsRunning(false), []);

  const toggle = useCallback(() => {
    if (isDone) {
      setSecondsLeft(minutes * 60);
      setIsDone(false);
      setIsRunning(false);
    } else {
      setIsRunning((r) => !r);
    }
  }, [isDone, minutes]);

  const reset = useCallback(() => {
    clearTimerInterval();
    setSecondsLeft(minutes * 60);
    setIsRunning(false);
    setIsDone(false);
  }, [minutes, clearTimerInterval]);

  const setPreset = useCallback((mins: number) => {
    setMinutes(mins);
    setSecondsLeft(mins * 60);
    setIsRunning(false);
    setIsDone(false);
  }, []);

  const close = useCallback(() => {
    clearTimerInterval();
    setMinutes(DEFAULT_MINUTES);
    setSecondsLeft(DEFAULT_MINUTES * 60);
    setIsRunning(false);
    setIsDone(false);
  }, [clearTimerInterval]);

  const state: TimerState = {
    minutes,
    secondsLeft,
    isRunning,
    isDone,
    progress,
  };

  const actions: TimerActions = {
    start,
    pause,
    toggle,
    reset,
    setPreset,
    close,
  };

  return [state, actions];
}
