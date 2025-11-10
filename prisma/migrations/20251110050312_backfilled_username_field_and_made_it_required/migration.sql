/*
  Warnings:

  - Made the column `username` on table `Author` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Author" ALTER COLUMN "username" SET NOT NULL;
