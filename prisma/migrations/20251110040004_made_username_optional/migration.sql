/*
  Warnings:

  - A unique constraint covering the columns `[username]` on the table `Author` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Author" ADD COLUMN     "profileUrl" TEXT,
ADD COLUMN     "username" TEXT;

-- AlterTable
ALTER TABLE "Blogs" ADD COLUMN     "imageUrl" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Author_username_key" ON "Author"("username");
