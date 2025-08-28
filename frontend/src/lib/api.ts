import axios from 'axios'

export interface Garden {
  id: string
  name: string
  length: number
  width: number
  unit: string
  created_at: string
}

export interface Plant {
  id: string
  name: string
  days_to_maturity: number
  harvest_frequency_days: number | null
  is_continuous_harvest: boolean
  description: string | null
  created_at: string
}

export interface PlantInstance {
  id: string
  garden_id: string
  plant_id: string
  planted_date: string
  x_position: number | null
  y_position: number | null
  notes: string | null
  created_at: string
  plant: Plant
}

export interface PlantInstanceWithHarvestDates extends PlantInstance {
  first_harvest_date: string
  next_harvest_dates: string[]
}

export interface GardenWithPlants extends Garden {
  plant_instances: PlantInstanceWithHarvestDates[]
}

export interface GardenCreate {
  name: string
  length: number
  width: number
  unit: string
}

export interface PlantCreate {
  name: string
  days_to_maturity: number
  harvest_frequency_days?: number | null
  is_continuous_harvest: boolean
  description?: string | null
}

export interface PlantInstanceCreate {
  garden_id: string
  plant_id: string
  planted_date: string
  x_position?: number | null
  y_position?: number | null
  notes?: string | null
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Gardens
export const gardensApi = {
  getAll: () => api.get<Garden[]>('/gardens/').then(res => res.data),
  getById: (id: string) => api.get<GardenWithPlants>(`/gardens/${id}`).then(res => res.data),
  create: (data: GardenCreate) => api.post<Garden>('/gardens/', data).then(res => res.data),
  update: (id: string, data: Partial<GardenCreate>) => api.put<Garden>(`/gardens/${id}`, data).then(res => res.data),
  delete: (id: string) => api.delete(`/gardens/${id}`).then(res => res.data),
}

// Plants
export const plantsApi = {
  getAll: () => api.get<Plant[]>('/plants/').then(res => res.data),
  getById: (id: string) => api.get<Plant>(`/plants/${id}`).then(res => res.data),
  create: (data: PlantCreate) => api.post<Plant>('/plants/', data).then(res => res.data),
  update: (id: string, data: Partial<PlantCreate>) => api.put<Plant>(`/plants/${id}`, data).then(res => res.data),
  delete: (id: string) => api.delete(`/plants/${id}`).then(res => res.data),
}

// Plant Instances
export const plantInstancesApi = {
  getByGarden: (gardenId: string) => api.get<PlantInstance[]>(`/plant-instances/garden/${gardenId}`).then(res => res.data),
  getById: (id: string) => api.get<PlantInstance>(`/plant-instances/${id}`).then(res => res.data),
  create: (data: PlantInstanceCreate) => api.post<PlantInstance>('/plant-instances/', data).then(res => res.data),
  update: (id: string, data: Partial<PlantInstanceCreate>) => api.put<PlantInstance>(`/plant-instances/${id}`, data).then(res => res.data),
  delete: (id: string) => api.delete(`/plant-instances/${id}`).then(res => res.data),
}

export default api
