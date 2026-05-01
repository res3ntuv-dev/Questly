"use client";

import { useState, useEffect } from "react";

interface LandingStats {
  activeToday: number | null;
  count: number | null;
}

let cachedStats: LandingStats | null = null;
let fetchPromise: Promise<LandingStats> | null = null;

function fetchLandingStats(): Promise<LandingStats> {
  if (cachedStats) return Promise.resolve(cachedStats);
  if (fetchPromise) return fetchPromise;

  fetchPromise = fetch("/api/stats/users")
    .then((r) => (r.ok ? r.json() : { activeToday: null, count: null }))
    .then((d) => {
      cachedStats = { activeToday: d.activeToday ?? null, count: d.count ?? null };
      return cachedStats;
    })
    .catch(() => ({ activeToday: null, count: null }));

  return fetchPromise;
}

export function useLandingStats() {
  const [stats, setStats] = useState<LandingStats>({ activeToday: null, count: null });

  useEffect(() => {
    fetchLandingStats().then(setStats);
  }, []);

  return stats;
}
