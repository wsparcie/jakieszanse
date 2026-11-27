import { Link, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'
import { statisticsApi } from '../api/statistics'
import { PageHeader } from '../components/ui/Card'
import { ErrorMessage, PageLoader } from '../components/ui/LoadingSpinner'
import { ProgramDetail } from '../components/program/ProgramDetail'
import { useMeta } from '../hooks/useMeta'
import { MODE_LABELS } from '../lib/format'

/** A shareable page for one programme, so a shortlist entry can be sent as a link. */
export default function ProgramPage() {
  const { id } = useParams<{ id: string }>()
  const programId = Number(id)
  const { data, isLoading, error } = useQuery({
    queryKey: ['program', programId],
    queryFn: () => statisticsApi.comparePrograms([programId]),
    enabled: Number.isInteger(programId) && programId > 0,
  })
  const program = data?.[0]

  useMeta(
    program
      ? `${program.fieldOfStudy?.name} – ${program.university?.name} | JakieSzanse`
      : 'Program studiów | JakieSzanse',
    program
      ? `${program.fieldOfStudy?.name} na ${program.university?.name}: zarobki, zatrudnienie i ukończenie studiów według ELA.`
      : undefined,
  )

  if (isLoading) return <PageLoader />
  if (error || !program) return <ErrorMessage message="Nie znaleziono programu." />

  return (
    <div className="space-y-6">
      <Link
        to={`/kierunki/${program.fieldOfStudy?.slug ?? ''}`}
        className="inline-flex items-center gap-2 text-sm font-semibold text-navy-700 hover:text-tomato-600"
      >
        <ArrowLeft className="h-4 w-4" /> {program.fieldOfStudy?.name ?? 'Kierunek'}
      </Link>
      <PageHeader
        title={program.fieldOfStudy?.name ?? 'Program studiów'}
        lead={`${program.university?.name ?? ''} · ${MODE_LABELS[program.mode] ?? program.mode}`}
      />
      <ProgramDetail programId={programId} />
    </div>
  )
}
