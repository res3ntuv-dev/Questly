-- Add kofiTier column to Subscription table
ALTER TABLE "Subscription"
  ADD COLUMN IF NOT EXISTS "kofiTier" TEXT;
