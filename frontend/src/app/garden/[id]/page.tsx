'use client'

import { useGarden } from '@/hooks/useGardens'
import { usePlants } from '@/hooks/usePlants'
import { useCreatePlantInstance, useDeletePlantInstance } from '@/hooks/usePlantInstances'
import { PlantInstanceCreate } from '@/lib/api'
import { useState } from 'react'
import { format, addDays } from 'date-fns'
import { MapPin, Plus, Calendar, Clock, Repeat, Trash2, ArrowLeft } from 'lucide-react'

interface GardenPageProps {
  params: {
    id: string
  }
}

export default function GardenPage({ params }: GardenPageProps) {
  const [showPlantForm, setShowPlantForm] = useState(false)
  const { data: garden, isLoading, error } = useGarden(params.id)
  const { data: plants } = usePlants()
  const createPlantInstanceMutation = useCreatePlantInstance()
  const deletePlantInstanceMutation = useDeletePlantInstance()

  const handleAddPlant = async (data: PlantInstanceCreate) => {
    try {
      await createPlantInstanceMutation.mutateAsync(data)
      setShowPlantForm(false)
    } catch (error) {
      console.error('Failed to add plant to garden:', error)
    }
  }

  const handleDeletePlantInstance = async (id: string) => {
    if (window.confirm('Are you sure you want to remove this plant from the garden?')) {
      try {
        await deletePlantInstanceMutation.mutateAsync(id)
      } catch (error) {
        console.error('Failed to delete plant instance:', error)
      }
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-garden-600"></div>
      </div>
    )
  }

  if (error || !garden) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800">Error loading garden. Please try again.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <a href="/" className="text-garden-600 hover:text-garden-700">
            <ArrowLeft className="w-5 h-5" />
          </a>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{garden.name}</h1>
            <p className="text-gray-600 mt-1">
              {garden.length} × {garden.width} {garden.unit} garden
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowPlantForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Plant
        </button>
      </div>

      {/* Add Plant Form */}
      {showPlantForm && plants && (
        <AddPlantForm
          gardenId={params.id}
          plants={plants}
          onSubmit={handleAddPlant}
          onCancel={() => setShowPlantForm(false)}
          isLoading={createPlantInstanceMutation.isPending}
        />
      )}

      {/* Garden Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Garden Stats */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Garden Stats</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Total Plants:</span>
              <span className="font-medium">{garden.plant_instances.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Area:</span>
              <span className="font-medium">
                {(garden.length * garden.width).toFixed(1)} sq {garden.unit}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Next Harvest:</span>
              <span className="font-medium">
                {garden.plant_instances.length > 0
                  ? format(
                      new Date(
                        Math.min(
                          ...garden.plant_instances.map(p => 
                            new Date(p.first_harvest_date).getTime()
                          )
                        )
                      ),
                      'MMM d'
                    )
                  : 'N/A'
                }
              </span>
            </div>
          </div>
        </div>

        {/* Quick Timeline */}
        <div className="col-span-2 card">
          <h3 className="text-lg font-semibold mb-4">Upcoming Harvests</h3>
          {garden.plant_instances.length > 0 ? (
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {garden.plant_instances
                .sort((a, b) => 
                  new Date(a.first_harvest_date).getTime() - new Date(b.first_harvest_date).getTime()
                )
                .slice(0, 10)
                .map((instance, index) => (
                  <div key={instance.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
                    <div>
                      <span className="font-medium">{instance.plant.name}</span>
                      {instance.plant.is_continuous_harvest && (
                        <span className="text-xs text-green-600 ml-2">Continuous</span>
                      )}
                    </div>
                    <div className="text-sm text-gray-600">
                      {format(new Date(instance.first_harvest_date), 'MMM d, yyyy')}
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No plants in this garden yet</p>
          )}
        </div>
      </div>

      {/* Plant Instances */}
      {garden.plant_instances.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Plants in Garden</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {garden.plant_instances.map((instance) => (
              <PlantInstanceCard
                key={instance.id}
                instance={instance}
                onDelete={() => handleDeletePlantInstance(instance.id)}
                isDeleting={deletePlantInstanceMutation.isPending}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function AddPlantForm({
  gardenId,
  plants,
  onSubmit,
  onCancel,
  isLoading
}: {
  gardenId: string
  plants: any[]
  onSubmit: (data: PlantInstanceCreate) => void
  onCancel: () => void
  isLoading: boolean
}) {
  const [formData, setFormData] = useState<PlantInstanceCreate>({
    garden_id: gardenId,
    plant_id: '',
    planted_date: new Date().toISOString().split('T')[0],
    notes: ''
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      ...formData,
      planted_date: new Date(formData.planted_date).toISOString()
    })
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">Add Plant to Garden</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="form-label">Select Plant</label>
          <select
            required
            value={formData.plant_id}
            onChange={(e) => setFormData({ ...formData, plant_id: e.target.value })}
            className="form-input"
          >
            <option value="">Choose a plant...</option>
            {plants.map((plant) => (
              <option key={plant.id} value={plant.id}>
                {plant.name} ({plant.days_to_maturity} days to maturity)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="form-label">Planted Date</label>
          <input
            type="date"
            required
            value={formData.planted_date}
            onChange={(e) => setFormData({ ...formData, planted_date: e.target.value })}
            className="form-input"
          />
        </div>

        <div>
          <label className="form-label">Notes (optional)</label>
          <textarea
            value={formData.notes || ''}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            className="form-input"
            rows={3}
            placeholder="Variety, location in garden, etc..."
          />
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary flex-1"
          >
            {isLoading ? 'Adding...' : 'Add to Garden'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="btn-secondary"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

function PlantInstanceCard({
  instance,
  onDelete,
  isDeleting
}: {
  instance: any
  onDelete: () => void
  isDeleting: boolean
}) {
  return (
    <div className="card hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <h4 className="font-semibold text-gray-900">{instance.plant.name}</h4>
        <button
          onClick={onDelete}
          disabled={isDeleting}
          className="text-gray-400 hover:text-red-600 transition-colors p-1"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-2 mb-3">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Calendar className="w-4 h-4" />
          Planted {format(new Date(instance.planted_date), 'MMM d, yyyy')}
        </div>
        
        <div className="flex items-center gap-2 text-sm text-green-600">
          <Clock className="w-4 h-4" />
          Ready {format(new Date(instance.first_harvest_date), 'MMM d, yyyy')}
        </div>
        
        {instance.plant.is_continuous_harvest && (
          <div className="flex items-center gap-2 text-sm text-garden-600">
            <Repeat className="w-4 h-4" />
            Then every {instance.plant.harvest_frequency_days} days
          </div>
        )}
      </div>

      {instance.notes && (
        <p className="text-sm text-gray-600 bg-gray-50 rounded p-2">{instance.notes}</p>
      )}
    </div>
  )
}
