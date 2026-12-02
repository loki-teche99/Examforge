'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

interface UseTimerOptions {
  duration: number; // in seconds
  onExpire?: () => void;
  onWarning?: (remainingSeconds: number) => void;
  warningThresholds?: number[]; // seconds at which to trigger warnings
  autoStart?: boolean;
}

interface UseTimerReturn {
  remainingSeconds: number;
  isRunning: boolean;
  isExpired: boolean;
  formattedTime: string;
  start: () => void;
  pause: () => void;
  resume: () => void;
  reset: () => void;
  percentage: number;
}

export function useTimer({
  duration,
  onExpire,
  onWarning,
  warningThresholds = [300, 60], // 5 min and 1 min warnings
  autoStart = false,
}: UseTimerOptions): UseTimerReturn {
  const [remainingSeconds, setRemainingSeconds] = useState(duration);
  const [isRunning, setIsRunning] = useState(autoStart);
  const [isExpired, setIsExpired] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const onExpireRef = useRef(onExpire);
  const onWarningRef = useRef(onWarning);
  const triggeredWarnings = useRef<Set<number>>(new Set());

  // Keep callbacks up to date without restarting timer
  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    onWarningRef.current = onWarning;
  }, [onWarning]);

  // Main timer logic
  useEffect(() => {
    if (!isRunning || isExpired) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = setInterval(() => {
      setRemainingSeconds((prev) => {
        const next = prev - 1;

        // Check warnings
        for (const threshold of warningThresholds) {
          if (next <= threshold && !triggeredWarnings.current.has(threshold)) {
            triggeredWarnings.current.add(threshold);
            onWarningRef.current?.(next);
          }
        }

        // Check expiry
        if (next <= 0) {
          setIsExpired(true);
          setIsRunning(false);
          onExpireRef.current?.();
          return 0;
        }

        return next;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isRunning, isExpired, warningThresholds]);

  const start = useCallback(() => {
    setIsRunning(true);
    setIsExpired(false);
  }, []);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const resume = useCallback(() => {
    if (!isExpired) {
      setIsRunning(true);
    }
  }, [isExpired]);

  const reset = useCallback(() => {
    setRemainingSeconds(duration);
    setIsRunning(false);
    setIsExpired(false);
    triggeredWarnings.current.clear();
  }, [duration]);

  // Format time as HH:MM:SS or MM:SS
  const formattedTime = (() => {
    const hours = Math.floor(remainingSeconds / 3600);
    const minutes = Math.floor((remainingSeconds % 3600) / 60);
    const seconds = remainingSeconds % 60;

    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes
        .toString()
        .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${seconds
      .toString()
      .padStart(2, '0')}`;
  })();

  const percentage = ((duration - remainingSeconds) / duration) * 100;

  return {
    remainingSeconds,
    isRunning,
    isExpired,
    formattedTime,
    start,
    pause,
    resume,
    reset,
    percentage,
  };
}
