-- CreateTable
CREATE TABLE "SheetSyncState" (
    "id" TEXT NOT NULL DEFAULT 'login_events',
    "lastSyncedAt" TIMESTAMP(3),
    "lastSyncedId" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SheetSyncState_pkey" PRIMARY KEY ("id")
);
