-- CreateEnum
CREATE TYPE "UniversityType" AS ENUM ('PUBLIC', 'PRIVATE', 'CHURCH', 'MILITARY');

-- CreateEnum
CREATE TYPE "StudyLevel" AS ENUM ('BACHELOR', 'MASTER', 'PHD', 'UNIFIED', 'POSTGRADUATE');

-- CreateEnum
CREATE TYPE "StudyMode" AS ENUM ('STATIONARY', 'ONLINE', 'EVENING', 'EXTRAMURAL');

-- CreateEnum
CREATE TYPE "MaturaLevel" AS ENUM ('BASIC', 'EXTENDED');

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('USER', 'ADMIN');

-- CreateTable
CREATE TABLE "University" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "shortName" TEXT,
    "city" TEXT NOT NULL,
    "voivodeship" TEXT,
    "type" "UniversityType" NOT NULL DEFAULT 'PUBLIC',
    "website" TEXT,
    "logo" TEXT,
    "description" TEXT,
    "address" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "researchCount" INTEGER NOT NULL DEFAULT 0,
    "patentCount" INTEGER NOT NULL DEFAULT 0,
    "foundedYear" INTEGER,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "University_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FieldOfStudy" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "level" "StudyLevel" NOT NULL,
    "isced" TEXT,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FieldOfStudy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UniversityProgram" (
    "id" SERIAL NOT NULL,
    "universityId" INTEGER NOT NULL,
    "fieldId" INTEGER NOT NULL,
    "mode" "StudyMode" NOT NULL DEFAULT 'STATIONARY',
    "ects" INTEGER,
    "durationSemesters" INTEGER,
    "startDate" TIMESTAMP(3),
    "maturaSubjects" TEXT[],
    "specializations" TEXT[],
    "programUrl" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UniversityProgram_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProgramYearlyStats" (
    "id" SERIAL NOT NULL,
    "programId" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "pointThreshold" DOUBLE PRECISION,
    "acceptanceLimit" INTEGER,
    "applicantsCount" INTEGER,
    "enrolledCount" INTEGER,
    "graduatesCount" INTEGER,
    "dropoutsCount" INTEGER,
    "acceptanceRate" DOUBLE PRECISION,
    "completionRate" DOUBLE PRECISION,
    "dropoutRate" DOUBLE PRECISION,

    CONSTRAINT "ProgramYearlyStats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmploymentStats" (
    "id" SERIAL NOT NULL,
    "programId" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "unemploymentRisk" DOUBLE PRECISION,
    "relativeUnemploymentIndex" DOUBLE PRECISION,
    "unemploymentDynamics" DOUBLE PRECISION,
    "avgJobSearchTimeMonths" DOUBLE PRECISION,
    "avgJobSearchTimeDynamics" DOUBLE PRECISION,
    "workingInFirstYearPct" DOUBLE PRECISION,
    "workTimePercent" DOUBLE PRECISION,
    "medianSalary" DOUBLE PRECISION,
    "relativeWageIndex" DOUBLE PRECISION,
    "salaryDynamics" DOUBLE PRECISION,
    "p25Salary" DOUBLE PRECISION,
    "p75Salary" DOUBLE PRECISION,
    "p90Salary" DOUBLE PRECISION,
    "hadStudyExperiencePct" DOUBLE PRECISION,

    CONSTRAINT "EmploymentStats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MaturaStats" (
    "id" SERIAL NOT NULL,
    "year" INTEGER NOT NULL,
    "subject" TEXT NOT NULL,
    "level" "MaturaLevel" NOT NULL,
    "avgScore" DOUBLE PRECISION,
    "p10Score" DOUBLE PRECISION,
    "p25Score" DOUBLE PRECISION,
    "p50Score" DOUBLE PRECISION,
    "p75Score" DOUBLE PRECISION,
    "p90Score" DOUBLE PRECISION,
    "graduates" INTEGER,

    CONSTRAINT "MaturaStats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RecruitmentDeadline" (
    "id" SERIAL NOT NULL,
    "programId" INTEGER NOT NULL,
    "year" INTEGER NOT NULL,
    "phase" INTEGER NOT NULL DEFAULT 1,
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "resultsDate" TIMESTAMP(3),

    CONSTRAINT "RecruitmentDeadline_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Dormitory" (
    "id" SERIAL NOT NULL,
    "universityId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT,
    "monthlyPrice" DOUBLE PRECISION,
    "capacity" INTEGER,
    "website" TEXT,
    "description" TEXT,

    CONSTRAINT "Dormitory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudentOrganization" (
    "id" SERIAL NOT NULL,
    "universityId" INTEGER,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "website" TEXT,
    "category" TEXT,

    CONSTRAINT "StudentOrganization_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "News" (
    "id" SERIAL NOT NULL,
    "universityId" INTEGER,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "source" TEXT,
    "sourceUrl" TEXT,
    "imageUrl" TEXT,
    "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "News_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Event" (
    "id" SERIAL NOT NULL,
    "universityId" INTEGER,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "location" TEXT,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3),
    "isOnline" BOOLEAN NOT NULL DEFAULT false,
    "registrationUrl" TEXT,

    CONSTRAINT "Event_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT,
    "role" "UserRole" NOT NULL DEFAULT 'USER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SavedUniversity" (
    "userId" INTEGER NOT NULL,
    "universityId" INTEGER NOT NULL,
    "savedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SavedUniversity_pkey" PRIMARY KEY ("userId","universityId")
);

-- CreateTable
CREATE TABLE "SavedField" (
    "userId" INTEGER NOT NULL,
    "fieldId" INTEGER NOT NULL,
    "savedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SavedField_pkey" PRIMARY KEY ("userId","fieldId")
);

-- CreateTable
CREATE TABLE "UserMaturaScore" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "subject" TEXT NOT NULL,
    "level" "MaturaLevel" NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "year" INTEGER NOT NULL,

    CONSTRAINT "UserMaturaScore_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "University_slug_key" ON "University"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "FieldOfStudy_slug_key" ON "FieldOfStudy"("slug");

-- CreateIndex
CREATE INDEX "UniversityProgram_universityId_idx" ON "UniversityProgram"("universityId");

-- CreateIndex
CREATE INDEX "UniversityProgram_fieldId_idx" ON "UniversityProgram"("fieldId");

-- CreateIndex
CREATE UNIQUE INDEX "UniversityProgram_universityId_fieldId_mode_key" ON "UniversityProgram"("universityId", "fieldId", "mode");

-- CreateIndex
CREATE INDEX "ProgramYearlyStats_programId_idx" ON "ProgramYearlyStats"("programId");

-- CreateIndex
CREATE UNIQUE INDEX "ProgramYearlyStats_programId_year_key" ON "ProgramYearlyStats"("programId", "year");

-- CreateIndex
CREATE INDEX "EmploymentStats_programId_idx" ON "EmploymentStats"("programId");

-- CreateIndex
CREATE UNIQUE INDEX "EmploymentStats_programId_year_key" ON "EmploymentStats"("programId", "year");

-- CreateIndex
CREATE INDEX "MaturaStats_year_idx" ON "MaturaStats"("year");

-- CreateIndex
CREATE UNIQUE INDEX "MaturaStats_year_subject_level_key" ON "MaturaStats"("year", "subject", "level");

-- CreateIndex
CREATE INDEX "RecruitmentDeadline_programId_idx" ON "RecruitmentDeadline"("programId");

-- CreateIndex
CREATE INDEX "Dormitory_universityId_idx" ON "Dormitory"("universityId");

-- CreateIndex
CREATE INDEX "StudentOrganization_universityId_idx" ON "StudentOrganization"("universityId");

-- CreateIndex
CREATE INDEX "News_universityId_idx" ON "News"("universityId");

-- CreateIndex
CREATE INDEX "News_publishedAt_idx" ON "News"("publishedAt");

-- CreateIndex
CREATE INDEX "Event_universityId_idx" ON "Event"("universityId");

-- CreateIndex
CREATE INDEX "Event_startDate_idx" ON "Event"("startDate");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "UserMaturaScore_userId_subject_level_key" ON "UserMaturaScore"("userId", "subject", "level");

-- AddForeignKey
ALTER TABLE "UniversityProgram" ADD CONSTRAINT "UniversityProgram_universityId_fkey" FOREIGN KEY ("universityId") REFERENCES "University"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UniversityProgram" ADD CONSTRAINT "UniversityProgram_fieldId_fkey" FOREIGN KEY ("fieldId") REFERENCES "FieldOfStudy"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgramYearlyStats" ADD CONSTRAINT "ProgramYearlyStats_programId_fkey" FOREIGN KEY ("programId") REFERENCES "UniversityProgram"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmploymentStats" ADD CONSTRAINT "EmploymentStats_programId_fkey" FOREIGN KEY ("programId") REFERENCES "UniversityProgram"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecruitmentDeadline" ADD CONSTRAINT "RecruitmentDeadline_programId_fkey" FOREIGN KEY ("programId") REFERENCES "UniversityProgram"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Dormitory" ADD CONSTRAINT "Dormitory_universityId_fkey" FOREIGN KEY ("universityId") REFERENCES "University"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentOrganization" ADD CONSTRAINT "StudentOrganization_universityId_fkey" FOREIGN KEY ("universityId") REFERENCES "University"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "News" ADD CONSTRAINT "News_universityId_fkey" FOREIGN KEY ("universityId") REFERENCES "University"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Event" ADD CONSTRAINT "Event_universityId_fkey" FOREIGN KEY ("universityId") REFERENCES "University"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedUniversity" ADD CONSTRAINT "SavedUniversity_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedUniversity" ADD CONSTRAINT "SavedUniversity_universityId_fkey" FOREIGN KEY ("universityId") REFERENCES "University"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedField" ADD CONSTRAINT "SavedField_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedField" ADD CONSTRAINT "SavedField_fieldId_fkey" FOREIGN KEY ("fieldId") REFERENCES "FieldOfStudy"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserMaturaScore" ADD CONSTRAINT "UserMaturaScore_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
