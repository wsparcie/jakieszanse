-- CreateIndex
CREATE INDEX "University_voivodeship_idx" ON "University"("voivodeship");

-- CreateIndex
CREATE INDEX "University_city_idx" ON "University"("city");

-- CreateIndex
CREATE INDEX "University_isActive_idx" ON "University"("isActive");

-- CreateIndex
CREATE INDEX "FieldOfStudy_level_idx" ON "FieldOfStudy"("level");

-- CreateIndex
CREATE INDEX "FieldOfStudy_name_idx" ON "FieldOfStudy"("name");

-- CreateIndex
CREATE INDEX "UniversityProgram_mode_idx" ON "UniversityProgram"("mode");

-- CreateIndex
CREATE INDEX "UniversityProgram_isActive_idx" ON "UniversityProgram"("isActive");

-- CreateIndex
CREATE INDEX "ProgramYearlyStats_year_idx" ON "ProgramYearlyStats"("year");

-- CreateIndex
CREATE INDEX "EmploymentStats_year_idx" ON "EmploymentStats"("year");
