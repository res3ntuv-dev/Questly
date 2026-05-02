CREATE TABLE "AccountabilityPair" (
    "id" TEXT NOT NULL,
    "requesterId" TEXT NOT NULL,
    "partnerId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AccountabilityPair_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "AccountabilityPair_requesterId_partnerId_key" ON "AccountabilityPair"("requesterId", "partnerId");
CREATE INDEX "AccountabilityPair_requesterId_idx" ON "AccountabilityPair"("requesterId");
CREATE INDEX "AccountabilityPair_partnerId_idx" ON "AccountabilityPair"("partnerId");

ALTER TABLE "AccountabilityPair" ADD CONSTRAINT "AccountabilityPair_requesterId_fkey" FOREIGN KEY ("requesterId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AccountabilityPair" ADD CONSTRAINT "AccountabilityPair_partnerId_fkey" FOREIGN KEY ("partnerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
