-- Add KofiPaymentLog table for payment history tracking
CREATE TABLE "KofiPaymentLog" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "transactionId" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "tierName" TEXT,
  "kofiTier" TEXT,
  "amount" TEXT,
  "currency" TEXT,
  "message" TEXT,
  "notes" TEXT,
  "processedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "KofiPaymentLog_pkey" PRIMARY KEY ("id")
);

-- Create unique index on transactionId
CREATE UNIQUE INDEX "KofiPaymentLog_transactionId_key" ON "KofiPaymentLog"("transactionId");

-- Create indexes for queries
CREATE INDEX "KofiPaymentLog_userId_processedAt_idx" ON "KofiPaymentLog"("userId", "processedAt" DESC);
CREATE INDEX "KofiPaymentLog_transactionId_idx" ON "KofiPaymentLog"("transactionId");

-- Add foreign key constraint
ALTER TABLE "KofiPaymentLog" ADD CONSTRAINT "KofiPaymentLog_userId_fkey" 
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
