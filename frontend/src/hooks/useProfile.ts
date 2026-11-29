import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { usersApi } from '../api/users'
import { useAuth } from '../context/AuthContext'

export function useProfile() {
  const { isAuthenticated } = useAuth()
  return useQuery({
    queryKey: ['me'],
    queryFn: usersApi.getMe,
    enabled: isAuthenticated,
  })
}

export function useSaved(kind: 'university' | 'field', id: number | undefined) {
  const queryClient = useQueryClient()
  const { data: profile } = useProfile()

  const saved =
    id !== undefined &&
    (kind === 'university'
      ? profile?.savedUniversities.some((s) => s.universityId === id)
      : profile?.savedFields.some((s) => s.fieldId === id))

  const toggle = useMutation({
    mutationFn: () => {
      if (id === undefined) return Promise.resolve(null)
      if (kind === 'university') return saved ? usersApi.unsaveUniversity(id) : usersApi.saveUniversity(id)
      return saved ? usersApi.unsaveField(id) : usersApi.saveField(id)
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['me'] }),
  })

  return { saved: !!saved, toggle }
}
