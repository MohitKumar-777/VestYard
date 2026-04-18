/*
  Warnings:

  - You are about to drop the column `name` on the `userbase` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[username]` on the table `userbase` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[phone_number]` on the table `userbase` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `username` to the `userbase` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "userbase" DROP COLUMN "name",
ADD COLUMN     "aadhar_kyc" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "full_name" TEXT,
ADD COLUMN     "invested_amount" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
ADD COLUMN     "invested_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "phone_number" TEXT,
ADD COLUMN     "phone_verified" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "profile_picture" TEXT,
ADD COLUMN     "username" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "userbase_username_key" ON "userbase"("username");

-- CreateIndex
CREATE UNIQUE INDEX "userbase_phone_number_key" ON "userbase"("phone_number");
