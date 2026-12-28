-- CreateTable
CREATE TABLE "AssistantChatLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "answer" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AssistantChatLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AssistantChatLog_userId_createdAt_idx" ON "AssistantChatLog"("userId", "createdAt");

-- AddForeignKey
ALTER TABLE "AssistantChatLog" ADD CONSTRAINT "AssistantChatLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
