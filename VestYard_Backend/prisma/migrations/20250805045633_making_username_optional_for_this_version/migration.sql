-- DropIndex
DROP INDEX "userbase_username_key";

-- AlterTable
ALTER TABLE "userbase" ALTER COLUMN "username" DROP NOT NULL;
