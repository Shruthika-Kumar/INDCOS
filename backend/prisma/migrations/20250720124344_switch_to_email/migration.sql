/*
  Warnings:

  - You are about to drop the column `phone` on the `Worker` table. All the data in the column will be lost.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Worker" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "role" TEXT,
    "wageRate" REAL NOT NULL,
    "email" TEXT
);
INSERT INTO "new_Worker" ("id", "name", "role", "wageRate") SELECT "id", "name", "role", "wageRate" FROM "Worker";
DROP TABLE "Worker";
ALTER TABLE "new_Worker" RENAME TO "Worker";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
