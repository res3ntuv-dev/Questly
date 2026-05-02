-- AlterTable: add feature field to AIUsageLog
ALTER TABLE "AIUsageLog" ADD COLUMN IF NOT EXISTS "feature" TEXT NOT NULL DEFAULT 'general';

-- CreateIndex
CREATE INDEX IF NOT EXISTS "AIUsageLog_userId_feature_createdAt_idx" ON "AIUsageLog"("userId", "feature", "createdAt" DESC);
