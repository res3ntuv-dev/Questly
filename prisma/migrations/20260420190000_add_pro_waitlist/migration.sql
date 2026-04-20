-- Create ProWaitlist table
CREATE TABLE "ProWaitlist" (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index for ordering by createdAt desc
CREATE INDEX "ProWaitlist_createdAt_sort_Desc_idx" ON "ProWaitlist" ("createdAt" DESC);
