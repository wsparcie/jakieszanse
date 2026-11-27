import { useQuery } from '@tanstack/react-query'
import { universitiesApi, UniversityQuery } from '../api/universities'

export function useUniversities(params?: UniversityQuery) {
  return useQuery({
    queryKey: ['universities', params],
    queryFn: () => universitiesApi.getAll(params),
    placeholderData: (prev) => prev,
  })
}

export function useUniversity(slug: string) {
  return useQuery({
    queryKey: ['university', slug],
    queryFn: () => universitiesApi.getBySlug(slug),
    enabled: !!slug,
  })
}

export function useVoivodeships() {
  return useQuery({
    queryKey: ['voivodeships'],
    queryFn: universitiesApi.getVoivodeships,
    staleTime: 30 * 60 * 1000,
  })
}

export function useCities() {
  return useQuery({
    queryKey: ['cities'],
    queryFn: universitiesApi.getCities,
    staleTime: 30 * 60 * 1000,
  })
}
