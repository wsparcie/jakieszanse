import { useQuery } from '@tanstack/react-query'
import { fieldsApi, FieldQuery } from '../api/fields'

export function useFieldsOfStudy(params?: FieldQuery) {
  return useQuery({
    queryKey: ['fields', params],
    queryFn: () => fieldsApi.getAll(params),
    placeholderData: (prev) => prev,
  })
}

export function useFieldOfStudy(slug: string) {
  return useQuery({
    queryKey: ['field', slug],
    queryFn: () => fieldsApi.getBySlug(slug),
    enabled: !!slug,
  })
}

export function useFieldTrends(slug: string) {
  return useQuery({
    queryKey: ['field-trends', slug],
    queryFn: () => fieldsApi.getEmploymentTrends(slug),
    enabled: !!slug,
  })
}
