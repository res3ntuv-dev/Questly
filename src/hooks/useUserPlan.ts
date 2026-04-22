"use client";

import { useState, useEffect } from "react";

export interface UserPlanInfo {
  plan: string;
  isFree: boolean;
  isSupporter: boolean;
  isMembership: boolean;
  taskLimit: number;
  aiLimit: number;
  freeTaskLimit: number;
  freeAiLimit: number;
  expiresAt: string | null;
  kofiType: "one_time" | "membership" | null;
  kofiTier: "basic" | "premium" | null;
}

export function useUserPlan() {
  const [planInfo, setPlanInfo] = useState<UserPlanInfo | null>(null);

  useEffect(() => {
    fetch("/api/user/plan")
      .then((r) => r.json())
      .then((d: UserPlanInfo) => setPlanInfo(d))
      .catch(() => {});
  }, []);

  return planInfo;
}
