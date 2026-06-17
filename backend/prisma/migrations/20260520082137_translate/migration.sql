/*
  Warnings:

  - You are about to drop the column `UtilisateurId` on the `Recipe` table. All the data in the column will be lost.
  - Added the required column `UserId` to the `Recipe` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Recipe" DROP CONSTRAINT "Recipe_UtilisateurId_fkey";

-- AlterTable
ALTER TABLE "Recipe" DROP COLUMN "UtilisateurId",
ADD COLUMN     "UserId" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "Recipe" ADD CONSTRAINT "Recipe_UserId_fkey" FOREIGN KEY ("UserId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
