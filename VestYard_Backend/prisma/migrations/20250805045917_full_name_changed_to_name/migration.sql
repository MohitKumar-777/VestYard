/*
  Warnings:

  - You are about to drop the column `full_name` on the `userbase` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "userbase" DROP COLUMN "full_name",
ADD COLUMN     "name" TEXT;
