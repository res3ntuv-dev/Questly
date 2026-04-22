-- Add SUPPORTER value to SubscriptionPlan enum
ALTER TYPE "SubscriptionPlan" ADD VALUE IF NOT EXISTS 'SUPPORTER';

-- Add new columns to Subscription table
ALTER TABLE "Subscription"
  ADD COLUMN IF NOT EXISTS "expiresAt" TIMESTAMP,
  ADD COLUMN IF NOT EXISTS "kofiEmail" TEXT,
  ADD COLUMN IF NOT EXISTS "kofiType"  TEXT;
