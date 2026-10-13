// ─── Enums ────────────────────────────────────────────────────────────────────

export type UniversityType = 'PUBLIC' | 'PRIVATE' | 'CHURCH' | 'MILITARY'
export type StudyLevel =
  | 'BACHELOR'
  | 'MASTER'
  | 'PHD'
  | 'UNIFIED'
  | 'POSTGRADUATE'
export type StudyMode = 'STATIONARY' | 'ONLINE' | 'EVENING' | 'EXTRAMURAL'
export type MaturaLevel = 'BASIC' | 'EXTENDED'
export type ChanceLevel = 'high' | 'medium' | 'low' | 'very-low'

// ─── University ───────────────────────────────────────────────────────────────

export interface University {
  id: number
  name: string
  slug: string
  shortName?: string
  city: string
  voivodeship?: string
  type: UniversityType
  website?: string
  logo?: string
  description?: string
  address?: string
  researchCount: number
  patentCount: number
  foundedYear?: number
  isActive: boolean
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
  isced?: string
  description?: string
  isActive: boolean
  _count?: { programs: number }
}

export interface FieldOfStudyDetail extends FieldOfStudy {
  programs: UniversityProgram[]
}

// ─── Program ──────────────────────────────────────────────────────────────────

export interface UniversityProgram {
  id: number
  universityId: number
  fieldId: number
  mode: StudyMode
  ects?: number
  durationSemesters?: number
  maturaSubjects: string[]
  specializations: string[]
  programUrl?: string
  isActive: boolean
  university: Pick<
    University,
    | 'id'
    | 'name'
    | 'slug'
    | 'shortName'
    | 'city'
    | 'voivodeship'
    | 'type'
    | 'logo'
  >
  fieldOfStudy: Pick<FieldOfStudy, 'id' | 'name' | 'slug' | 'level' | 'isced'>
  yearlyStats?: ProgramYearlyStats[]
  employmentStats?: EmploymentStats[]
  recruitmentDeadlines?: RecruitmentDeadline[]
}

export interface ProgramYearlyStats {
  id: number
  programId: number
  year: number
  pointThreshold?: number
  acceptanceLimit?: number
  applicantsCount?: number
  enrolledCount?: number
  graduatesCount?: number
  dropoutsCount?: number
  acceptanceRate?: number
  completionRate?: number
  dropoutRate?: number
}

export interface EmploymentStats {
  id: number
  programId: number
  year: number
  unemploymentRisk?: number
  relativeUnemploymentIndex?: number
  avgJobSearchTimeMonths?: number
  workingInFirstYearPct?: number
  workTimePercent?: number
  medianSalary?: number
  relativeWageIndex?: number
  p25Salary?: number
  p75Salary?: number
  p90Salary?: number
  salaryDynamics?: number
}

export interface RecruitmentDeadline {
  id: number
  programId: number
  year: number
  phase: number
  startDate?: string
  endDate?: string
  resultsDate?: string
}

// ─── Supporting entities ─────────────────────────────────────────────────────

export interface Dormitory {
  id: number
  universityId: number
  name: string
  address?: string
  monthlyPrice?: number
  capacity?: number
  website?: string
}

export interface StudentOrganization {
  id: number
  universityId?: number
  name: string
  description?: string
  website?: string
  category?: string
}

export interface News {
  id: number
  universityId?: number
  title: string
  content: string
  source?: string
  sourceUrl?: string
  imageUrl?: string
  publishedAt: string
}

export interface Event {
  id: number
  universityId?: number
  title: string
  description?: string
  location?: string
  startDate: string
  endDate?: string
  isOnline: boolean
}

// ─── Matura ───────────────────────────────────────────────────────────────────

export interface MaturaStats {
  id: number
  year: number
  subject: string
  level: MaturaLevel
  avgScore?: number
  p10Score?: number
  p25Score?: number
  p50Score?: number
  p75Score?: number
  p90Score?: number
  graduates?: number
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
  name?: string
  role: 'USER' | 'ADMIN'
}

export interface AuthResponse {
  access_token: string
  user: User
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
  avgMedianSalary?: number
}
