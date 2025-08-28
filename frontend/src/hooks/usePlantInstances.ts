import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { plantInstancesApi, PlantInstanceCreate, PlantInstance } from '@/lib/api'

export function usePlantInstancesByGarden(gardenId: string) {
  return useQuery({
    queryKey: ['plant-instances', 'garden', gardenId],
    queryFn: () => plantInstancesApi.getByGarden(gardenId),
    enabled: !!gardenId,
  })
}

export function usePlantInstance(id: string) {
  return useQuery({
    queryKey: ['plant-instance', id],
    queryFn: () => plantInstancesApi.getById(id),
    enabled: !!id,
  })
}

export function useCreatePlantInstance() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: PlantInstanceCreate) => plantInstancesApi.create(data),
    onSuccess: (newInstance) => {
      queryClient.invalidateQueries({ queryKey: ['plant-instances', 'garden', newInstance.garden_id] })
      queryClient.invalidateQueries({ queryKey: ['garden', newInstance.garden_id] })
    },
  })
}

export function useUpdatePlantInstance() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<PlantInstanceCreate> }) =>
      plantInstancesApi.update(id, data),
    onSuccess: (updatedInstance) => {
      queryClient.invalidateQueries({ queryKey: ['plant-instances', 'garden', updatedInstance.garden_id] })
      queryClient.invalidateQueries({ queryKey: ['garden', updatedInstance.garden_id] })
      queryClient.invalidateQueries({ queryKey: ['plant-instance', updatedInstance.id] })
    },
  })
}

export function useDeletePlantInstance() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => plantInstancesApi.delete(id),
    onSuccess: (_, deletedId) => {
      // Since we don't have the garden_id in the response, invalidate all garden queries
      queryClient.invalidateQueries({ queryKey: ['plant-instances'] })
      queryClient.invalidateQueries({ queryKey: ['gardens'] })
    },
  })
}
