-- DropForeignKey
ALTER TABLE "public"."Blogs" DROP CONSTRAINT "Blogs_authorId_fkey";

-- AddForeignKey
ALTER TABLE "Blogs" ADD CONSTRAINT "Blogs_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "Author"("id") ON DELETE CASCADE ON UPDATE CASCADE;
