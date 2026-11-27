// ─── Enums ────────────────────────────────────────────────────────────────────

export type UniversityType = 'PUBLIC' | 'PRIVATE' | 'CHURCH' | 'MILITARY'
export type StudyLevel = 'BACHELOR' | 'MASTER' | 'PHD' | 'UNIFIED' | 'POSTGRADUATE'
export type StudyMode = 'STATIONARY' | 'ONLINE' | 'EVENING' | 'EXTRAMURAL'
export type MaturaLevel = 'BASIC' | 'EXTENDED'
export type ChanceLevel = 'high' | 'medium' | 'low' | 'very-low'

// Shares are fractions (0.05 = 5 %), salaries are PLN gross per month.

// ─── University ───────────────────────────────────────────────────────────────

export interface University {
  id: number
  name: string
  slug: string
  shortName?: string | null
  city: string
  voivodeship?: string | null
  type: UniversityType
  website?: string | null
  logo?: string | null
  description?: string | null
  address?: string | null
  phone?: string | null
  email?: string | null
  researchCount: number
  patentCount: number
  foundedYear?: number | null
  _count?: { programs: number }
}

export interface UniversityDetail extends University {
  programs: UniversityProgram[]
  news: News[]
  events: Event[]
  dormitories: Dormitory[]
  studentOrgs: StudentOrganization[]
}

// ─── Field of Study ───────────────────────────────────────────────────────────

export interface FieldOfStudy {
  id: number
  name: string
  slug: string
  level: StudyLevel
  isced?: string | null
  domain?: string | null
  description?: string | null
  _count?: { programs: number }
}

export interface FieldOfStudyDetail extends FieldOfStudy {
  programs: UniversityProgram[]
}

/** One graduation year of a field, all its programmes weighted by graduates. */
export interface FieldTrendYear {
  year: number
  programs: number
  graduates: number
  medianSalary: number | null
  medianSalaryFirstYear: number | null
  relativeWageIndex: number | null
  unemploymentRisk: number | null
  avgJobSearchTimeMonths: number | null
  workingInFirstYearPct: number | null
  hadWorkExperiencePct: number | null
  hadStudyExperiencePct: number | null
  salaryByYear: (number | null)[]
}

export interface FieldTrends {
  field: { id: number; name: string }
  years: FieldTrendYear[]
}

// ─── Program ──────────────────────────────────────────────────────────────────

export interface UniversityProgram {
  id: number
  universityId: number
  fieldId: number
  mode: StudyMode
  unitName?: string | null
  profile?: string | null
  ects?: number | null
  durationSemesters?: number | null
  startDate?: string | null
  maturaSubjects: string[]
  specializations: string[]
  programUrl?: string | null
  university?: Pick<University, 'id' | 'name' | 'slug' | 'shortName' | 'city' | 'voivodeship' | 'type'>
  fieldOfStudy?: Pick<FieldOfStudy, 'id' | 'name' | 'slug' | 'level' | 'isced' | 'domain'>
  yearlyStats?: ProgramYearlyStats[]
  employmentStats?: EmploymentStats[]
  recruitmentDeadlines?: RecruitmentDeadline[]
}

/** Per year the students started. Thresholds, limits and applicants are sample data. */
export interface ProgramYearlyStats {
  year: number
  pointThreshold?: number | null
  acceptanceLimit?: number | null
  applicantsCount?: number | null
  enrolledCount?: number | null
  dropoutsCount?: number | null
  acceptanceRate?: number | null
  completionRate?: number | null
  onTimeRate?: number | null
  dropoutRate?: number | null
}

/** Per graduation year (ELA). */
export interface EmploymentStats {
  year: number
  graduatesCount?: number | null
  unemploymentRisk?: number | null
  relativeUnemploymentIndex?: number | null
  unemploymentDynamics?: number | null
  avgJobSearchTimeMonths?: number | null
  avgJobSearchTimeDynamics?: number | null
  workingInFirstYearPct?: number | null
  workTimePercent?: number | null
  medianSalary?: number | null
  medianSalaryFirstYear?: number | null
  relativeWageIndex?: number | null
  salaryDynamics?: number | null
  salaryQ1?: number | null
  salaryQ2?: number | null
  salaryQ3?: number | null
  salaryQ4?: number | null
  medianSalaryByYear?: number[]
  unemploymentRiskByYear?: number[]
  hadWorkExperiencePct?: number | null
  hadStudyExperiencePct?: number | null
}

export interface RecruitmentDeadline {
  id: number
  programId: number
  year: number
  phase: number
  startDate?: string | null
  endDate?: string | null
  resultsDate?: string | null
}

/** A row of the statistics table and of the rankings. */
export interface ProgramRow {
  programId: number
  fieldName: string
  fieldSlug: string
  level: StudyLevel
  mode: StudyMode
  universityName: string
  universitySlug: string
  universityShortName: string | null
  city: string
  voivodeship: string | null
  year: number | null
  graduatesCount: number | null
  medianSalary: number | null
  medianSalaryFirstYear: number | null
  relativeWageIndex: number | null
  unemploymentRisk: number | null
  avgJobSearchTimeMonths: number | null
  cohortYear: number | null
  completionRate: number | null
  dropoutRate: number | null
  pointThreshold: number | null
}

export interface UniversityRow {
  id: number
  name: string
  slug: string
  city: string
  type: UniversityType
  programs: number
  graduates: number | null
  medianSalary: number | null
  unemploymentRisk: number | null
}

// ─── Supporting entities ─────────────────────────────────────────────────────

type UniversityRef = Pick<University, 'id' | 'name' | 'shortName' | 'slug' | 'city'>

export interface Dormitory {
  id: number
  universityId: number
  name: string
  address?: string | null
  monthlyPrice?: number | null
  capacity?: number | null
  website?: string | null
  applicationDeadline?: string | null
}

export interface StudentOrganization {
  id: number
  universityId?: number | null
  name: string
  description?: string | null
  website?: string | null
  category?: string | null
}

export interface News {
  id: number
  universityId?: number | null
  title: string
  content: string
  source?: string | null
  sourceUrl?: string | null
  publishedAt: string
  university?: UniversityRef | null
}

export interface Event {
  id: number
  universityId?: number | null
  title: string
  description?: string | null
  location?: string | null
  startDate: string
  endDate?: string | null
  isOnline: boolean
  registrationUrl?: string | null
  university?: UniversityRef | null
}

// ─── Matura ───────────────────────────────────────────────────────────────────

export interface MaturaStats {
  id: number
  year: number
  subject: string
  level: MaturaLevel
  avgScore?: number | null
  p10Score?: number | null
  p25Score?: number | null
  p50Score?: number | null
  p75Score?: number | null
  p90Score?: number | null
  graduates?: number | null
}

export interface MaturaScore {
  subject: string
  level: MaturaLevel
  score: number
}

export interface ProgramMatch {
  programId: number
  universitySlug: string
  universityName: string
  fieldSlug: string
  fieldName: string
  mode: StudyMode
  pointThreshold: number | null
  acceptanceRate: number | null
  calculatedPoints: number
  chanceOfGettingIn: ChanceLevel
}

// ─── Auth & User ──────────────────────────────────────────────────────────────

export interface User {
  id: number
  email: string
  name?: string | null
  role: 'USER' | 'ADMIN'
  emailVerifiedAt?: string | null
}

export interface AuthResponse {
  access_token: string
  user: User
}

export interface RegisterResponse {
  user: User
  message: string
}

export interface Profile extends User {
  savedUniversities: { universityId: number; university: Pick<University, 'id' | 'name' | 'slug' | 'city'> }[]
  savedFields: { fieldId: number; field: Pick<FieldOfStudy, 'id' | 'name' | 'slug' | 'level'> }[]
  maturaScores: (MaturaScore & { id: number; year: number })[]
}

// ─── API pagination ───────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

// ─── Statistics overview ──────────────────────────────────────────────────────

export interface StatisticsOverview {
  universities: number
  fieldsOfStudy: number
  programs: number
  latestGraduationYear: number | null
  graduatesInLatestYear: number | null
  avgMedianSalary: number | null
}
