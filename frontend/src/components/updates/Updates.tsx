import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { ExternalLink, MapPin, Wifi } from 'lucide-react'
import { updatesApi, UpdatesQuery } from '../../api/updates'
import type { Event, News } from '../../types'
import { date } from '../../lib/format'
import { Empty, LoadingSpinner } from '../ui/LoadingSpinner'

/** Aktualności: newest first. */
export function NewsList({ query, showUniversity = true }: { query?: UpdatesQuery; showUniversity?: boolean }) {
  const { data, isLoading } = useQuery({
    queryKey: ['news', query],
    queryFn: () => updatesApi.getNews(query),
  })
  if (isLoading) return <LoadingSpinner className="py-6" />
  if (!data?.length) return <Empty>Brak aktualności.</Empty>
  const hasSample = data.some((item) => !item.sourceUrl)
  return (
    <div className="space-y-3">
      {hasSample && (
        <p className="text-xs text-steel-600">
          Część treści jest przykładowa — prawdziwy kanał aktualności nie jest jeszcze podłączony.
        </p>
      )}
      <ul className="space-y-3">
        {data.map((item) => (
          <NewsItem key={item.id} item={item} showUniversity={showUniversity} />
        ))}
      </ul>
    </div>
  )
}

export function NewsItem({ item, showUniversity = true }: { item: News; showUniversity?: boolean }) {
  return (
    <li className="rounded-2xl border border-navy-800/15 bg-white/50 p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-steel-600">
        {date(item.publishedAt)}
        {item.source && <>{' · '}{item.source}</>}
        {showUniversity && item.university && (
          <>
            {' · '}
            <Link to={`/uczelnie/${item.university.slug}`} className="hover:text-tomato-600">
              {item.university.shortName ?? item.university.name}
            </Link>
          </>
        )}
      </p>
      <h3 className="mt-1 font-sans text-base font-bold text-navy-800">
        {item.sourceUrl ? (
          <a
            href={item.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-tomato-600"
          >
            {item.title} <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          </a>
        ) : (
          item.title
        )}
      </h3>
      <p className="mt-1 line-clamp-3 text-sm text-steel-600">{item.content}</p>
    </li>
  )
}

/** Wydarzenia: upcoming, soonest first, with a calendar tile. */
export function EventList({ query, showUniversity = true }: { query?: UpdatesQuery; showUniversity?: boolean }) {
  const { data, isLoading } = useQuery({
    queryKey: ['events', query],
    queryFn: () => updatesApi.getEvents(query),
  })
  if (isLoading) return <LoadingSpinner className="py-6" />
  if (!data?.length) return <Empty>Brak nadchodzących wydarzeń.</Empty>
  return (
    <div className="space-y-3">
      <p className="text-xs text-steel-600">
        Wydarzenia przykładowe — prawdziwy kanał wydarzeń nie jest jeszcze podłączony.
      </p>
      <ul className="space-y-3">
        {data.map((ev) => (
          <EventItem key={ev.id} ev={ev} showUniversity={showUniversity} />
        ))}
      </ul>
    </div>
  )
}

export function EventItem({ ev, showUniversity = true }: { ev: Event; showUniversity?: boolean }) {
  const start = new Date(ev.startDate)
  return (
    <li className="flex gap-4 rounded-2xl border border-navy-800/15 bg-white/50 p-4">
      <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-navy-800 text-cream-50">
        <span className="font-display text-2xl font-bold leading-none">{start.getDate()}</span>
        <span className="mt-1 text-xs font-semibold uppercase text-mustard-300">
          {start.toLocaleDateString('pl-PL', { month: 'short' })}
        </span>
      </div>
      <div className="min-w-0">
        <h3 className="font-sans text-base font-bold text-navy-800">{ev.title}</h3>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-steel-600">
          <span>{start.toLocaleString('pl-PL', { weekday: 'long', hour: '2-digit', minute: '2-digit' })}</span>
          {ev.isOnline ? (
            <span className="inline-flex items-center gap-1">
              <Wifi className="h-3.5 w-3.5" /> online
            </span>
          ) : (
            ev.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" /> {ev.location}
              </span>
            )
          )}
          {showUniversity && ev.university && (
            <Link to={`/uczelnie/${ev.university.slug}`} className="font-semibold hover:text-tomato-600">
              {ev.university.shortName ?? ev.university.name}
            </Link>
          )}
        </p>
        {ev.description && <p className="mt-1 text-sm text-steel-600">{ev.description}</p>}
        {ev.registrationUrl && (
          <a
            href={ev.registrationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-tomato-700 hover:underline"
          >
            Zapisy <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </li>
  )
}
