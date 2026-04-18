/*
  Warnings:

  - You are about to drop the column `phone_number` on the `userbase` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "userbase_phone_number_key";

-- AlterTable
ALTER TABLE "userbase" DROP COLUMN "phone_number";
