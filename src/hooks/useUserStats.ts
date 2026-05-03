"use client";

import { useState, useCallback, useRef, useMemo } from "react";
import { api, APIError } from "@/lib/api/client";
import { getLevel, getXPForNextLevel, getXPInCurrentLevel } from "@/lib/levels";
import type { Achievement } from "@/lib/achievements";

// Simple in-memory cache for user stats (SWR pattern)
const statsCache = {
  data: null as { totalXP: number; streakDays: number; daysSinceLastActive: number } | null,
  timestamp: 0,
  ttl: 30000, // 30 seconds
};

export interface UserStatsState {
  totalXP: number;
  level: number;
  streakDays: number;
  daysSinceLastActive: number;
  xpForNext: number;
  xpInCurrentLevel: number;
  xpProgress: number;
  freezeActive: boolean;
  stepsCompletedToday: number;
}

interface AchievementCheckResult {
  newAchievements: Achievement[];
}

interface UserStatsActions {
  fetchStats: () => Promise<void>;
  fetchFreezeStatus: () => Promise<void>;
  activateFreeze: () => Promise<boolean>;
  checkAchievements: () => Promise<AchievementCheckResult>;
  incrementStepsToday: () => void;
}


export function useUserStats(): [UserStatsState, UserStatsActions] {
  const [totalXP, setTotalXP] = useState(0);
  const [streakDays, setStreakDays] = useState(0);
  const [daysSinceLastActive, setDaysSinceLastActive] = useState(0);
  const [freezeActive, setFreezeActive] = useState(false);
  const [stepsCompletedToday, setStepsCompletedToday] = useState(0);

  const level = getLevel(totalXP);
  const xpForNext = getXPForNextLevel(level);
  const xpInCurrentLevel = getXPInCurrentLevel(totalXP);
  const xpProgress = xpInCurrentLevel;

  const isFetchingRef = useRef(false);

  const fetchStats = useCallback(async (force = false) => {
    // Return cached data if fresh
    const now = Date.now();
    if (!force && statsCache.data && (now - statsCache.timestamp) < statsCache.ttl) {
      // Background revalidation - update silently
      if (!isFetchingRef.current) {
        isFetchingRef.current = true;
        api.user.getStats()
          .then((data) => {
            statsCache.data = data;
            statsCache.timestamp = Date.now();
            // Only update state if values changed (prevent re-render)
            setTotalXP((prev) => prev !== data.totalXP ? data.totalXP : prev);
            setStreakDays((prev) => prev !== data.streakDays ? data.streakDays : prev);
            setDaysSinceLastActive((prev) => prev !== data.daysSinceLastActive ? data.daysSinceLastActive : prev);
          })
          .catch(() => {})
          .finally(() => { isFetchingRef.current = false; });
      }
      // Use cached data immediately
      const cached = statsCache.data;
      setTotalXP((prev) => prev !== cached.totalXP ? cached.totalXP : prev);
      setStreakDays((prev) => prev !== cached.streakDays ? cached.streakDays : prev);
      setDaysSinceLastActive((prev) => prev !== cached.daysSinceLastActive ? cached.daysSinceLastActive : prev);
      return;
    }

    // Fetch fresh data
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;

    try {
      const data = await api.user.getStats();
      statsCache.data = data;
      statsCache.timestamp = Date.now();
      setTotalXP(data.totalXP);
      setStreakDays(data.streakDays);
      setDaysSinceLastActive(data.daysSinceLastActive);
    } catch (error) {
      if (error instanceof APIError) {
        console.error("Failed to fetch stats:", error.message);
      }
    } finally {
      isFetchingRef.current = false;
    }
  }, []);

  const fetchFreezeStatus = useCallback(async () => {
    try {
      const data = await api.user.getStreakFreeze();
      setFreezeActive(data.active);
    } catch {
      setFreezeActive(false);
    }
  }, []);

  const activateFreeze = useCallback(async (): Promise<boolean> => {
    if (freezeActive) return false;

    try {
      const data = await api.user.activateStreakFreeze();
      if (data.ok) {
        setFreezeActive(true);
        await fetchStats();
        return true;
      }
      return false;
    } catch (error) {
      console.error("Failed to activate freeze:", error);
      return false;
    }
  }, [freezeActive, fetchStats]);

  const checkAchievements = useCallback(async (): Promise<AchievementCheckResult> => {
    try {
      const data = await api.user.checkAchievements();
      return {
        newAchievements: data.newAchievements ?? [],
      };
    } catch (error) {
      console.error("Failed to check achievements:", error);
      return { newAchievements: [] };
    }
  }, []);

  const incrementStepsToday = useCallback(() => {
    setStepsCompletedToday((n) => n + 1);
  }, []);

  const state: UserStatsState = useMemo(() => ({
    totalXP,
    level,
    streakDays,
    daysSinceLastActive,
    xpForNext,
    xpInCurrentLevel,
    xpProgress,
    freezeActive,
    stepsCompletedToday,
  }), [totalXP, level, streakDays, daysSinceLastActive, xpForNext, xpInCurrentLevel, xpProgress, freezeActive, stepsCompletedToday]);

  const actions: UserStatsActions = useMemo(() => ({
    fetchStats,
    fetchFreezeStatus,
    activateFreeze,
    checkAchievements,
    incrementStepsToday,
  }), [fetchStats, fetchFreezeStatus, activateFreeze, checkAchievements, incrementStepsToday]);

  return [state, actions];
}
