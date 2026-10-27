-- ELA import: ids shared with ELA/RAD-on, more ELA metrics, programmes no longer unique per
-- (university, field, mode) because one university can run a field in several units.

-- DropIndex
DROP INDEX "UniversityProgram_universityId_fieldId_mode_key";

-- AlterTable
ALTER TABLE "Dormitory" ADD COLUMN     "applicationDeadline" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "EmploymentStats" ADD COLUMN     "graduatesCount" INTEGER,
ADD COLUMN     "hadWorkExperiencePct" DOUBLE PRECISION,
ADD COLUMN     "medianSalaryByYear" DOUBLE PRECISION[] DEFAULT ARRAY[]::DOUBLE PRECISION[],
ADD COLUMN     "medianSalaryFirstYear" DOUBLE PRECISION,
ADD COLUMN     "salaryQ1" DOUBLE PRECISION,
ADD COLUMN     "salaryQ2" DOUBLE PRECISION,
ADD COLUMN     "salaryQ3" DOUBLE PRECISION,
ADD COLUMN     "salaryQ4" DOUBLE PRECISION,
ADD COLUMN     "unemploymentRiskByYear" DOUBLE PRECISION[] DEFAULT ARRAY[]::DOUBLE PRECISION[];

-- AlterTable
ALTER TABLE "FieldOfStudy" ADD COLUMN     "domain" TEXT;

-- AlterTable
ALTER TABLE "ProgramYearlyStats" ADD COLUMN     "onTimeRate" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "University" ADD COLUMN     "elaId" INTEGER;

-- AlterTable
ALTER TABLE "UniversityProgram" ADD COLUMN     "elaId" INTEGER,
ADD COLUMN     "profile" TEXT,
ADD COLUMN     "unitName" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "University_elaId_key" ON "University"("elaId");

-- CreateIndex
CREATE UNIQUE INDEX "UniversityProgram_elaId_mode_key" ON "UniversityProgram"("elaId", "mode");

