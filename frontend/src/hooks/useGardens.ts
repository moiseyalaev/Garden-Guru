import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { gardensApi, GardenCreate, Garden, GardenWithPlants } from '@/lib/api'

export function useGardens() {
  return useQuery({
    queryKey: ['gardens'],
    queryFn: gardensApi.getAll,
  })
}

export function useGarden(id: string) {
  return useQuery({
    queryKey: ['garden', id],
    queryFn: () => gardensApi.getById(id),
    enabled: !!id,
  })
}

export function useCreateGarden() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: GardenCreate) => gardensApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gardens'] })
    },
  })
}

export function useUpdateGarden() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<GardenCreate> }) =>
      gardensApi.update(id, data),
    onSuccess: (updatedGarden) => {
      queryClient.invalidateQueries({ queryKey: ['gardens'] })
      queryClient.invalidateQueries({ queryKey: ['garden', updatedGarden.id] })
    },
  })
}

export function useDeleteGarden() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => gardensApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gardens'] })
    },
  })
}
