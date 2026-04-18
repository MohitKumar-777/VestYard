/*
  Warnings:

  - A unique constraint covering the columns `[username]` on the table `userbase` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "userbase_username_key" ON "userbase"("username");
