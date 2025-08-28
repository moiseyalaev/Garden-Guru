import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { plantsApi, PlantCreate, Plant } from '@/lib/api'

export function usePlants() {
  return useQuery({
    queryKey: ['plants'],
    queryFn: plantsApi.getAll,
  })
}

export function usePlant(id: string) {
  return useQuery({
    queryKey: ['plant', id],
    queryFn: () => plantsApi.getById(id),
    enabled: !!id,
  })
}

export function useCreatePlant() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: PlantCreate) => plantsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plants'] })
    },
  })
}

export function useUpdatePlant() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<PlantCreate> }) =>
      plantsApi.update(id, data),
    onSuccess: (updatedPlant) => {
      queryClient.invalidateQueries({ queryKey: ['plants'] })
      queryClient.invalidateQueries({ queryKey: ['plant', updatedPlant.id] })
    },
  })
}

export function useDeletePlant() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => plantsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plants'] })
    },
  })
}
