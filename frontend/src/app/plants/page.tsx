'use client'

import { useState } from 'react'
import { usePlants, useCreatePlant, useDeletePlant } from '@/hooks/usePlants'
import { Plant, PlantCreate } from '@/lib/api'
import { Plus, Leaf, Clock, Repeat, Trash2 } from 'lucide-react'
import { format } from 'date-fns'

export default function PlantsPage() {
  const [showCreateForm, setShowCreateForm] = useState(false)
  const { data: plants, isLoading, error } = usePlants()
  const createPlantMutation = useCreatePlant()
  const deletePlantMutation = useDeletePlant()

  const handleCreatePlant = async (data: PlantCreate) => {
    try {
      await createPlantMutation.mutateAsync(data)
      setShowCreateForm(false)
    } catch (error) {
      console.error('Failed to create plant:', error)
    }
  }

  const handleDeletePlant = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this plant?')) {
      try {
        await deletePlantMutation.mutateAsync(id)
      } catch (error) {
        console.error('Failed to delete plant:', error)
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

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800">Error loading plants. Please try again.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Plant Database</h1>
          <p className="text-gray-600 mt-1">Manage your plant varieties and their growing characteristics</p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Plant
        </button>
      </div>

      {/* Create Plant Form */}
      {showCreateForm && (
        <CreatePlantForm
          onSubmit={handleCreatePlant}
          onCancel={() => setShowCreateForm(false)}
          isLoading={createPlantMutation.isPending}
        />
      )}

      {/* Plants Grid */}
      {plants && plants.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plants.map((plant) => (
            <PlantCard
              key={plant.id}
              plant={plant}
              onDelete={() => handleDeletePlant(plant.id)}
              isDeleting={deletePlantMutation.isPending}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Leaf className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No plants yet</h3>
          <p className="text-gray-600 mb-4">Add plant varieties to your database!</p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="btn-primary"
          >
            Add Plant
          </button>
        </div>
      )}
    </div>
  )
}

function CreatePlantForm({
  onSubmit,
  onCancel,
  isLoading
}: {
  onSubmit: (data: PlantCreate) => void
  onCancel: () => void
  isLoading: boolean
}) {
  const [formData, setFormData] = useState<PlantCreate>({
    name: '',
    days_to_maturity: 0,
    harvest_frequency_days: null,
    is_continuous_harvest: false,
    description: ''
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">Add New Plant</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="form-label">Plant Name</label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="form-input"
            placeholder="e.g., Cherry Tomato"
          />
        </div>
        
        <div>
          <label className="form-label">Days to Maturity</label>
          <input
            type="number"
            required
            min="1"
            value={formData.days_to_maturity || ''}
            onChange={(e) => setFormData({ ...formData, days_to_maturity: parseInt(e.target.value) || 0 })}
            className="form-input"
            placeholder="75"
          />
        </div>

        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="continuous"
            checked={formData.is_continuous_harvest}
            onChange={(e) => setFormData({ ...formData, is_continuous_harvest: e.target.checked })}
            className="w-4 h-4 text-garden-600 border-gray-300 rounded focus:ring-garden-500"
          />
          <label htmlFor="continuous" className="text-sm font-medium text-gray-700">
            Continuous harvest (produces multiple times)
          </label>
        </div>

        {formData.is_continuous_harvest && (
          <div>
            <label className="form-label">Harvest Frequency (days)</label>
            <input
              type="number"
              min="1"
              value={formData.harvest_frequency_days || ''}
              onChange={(e) => setFormData({ ...formData, harvest_frequency_days: parseInt(e.target.value) || null })}
              className="form-input"
              placeholder="7"
            />
          </div>
        )}

        <div>
          <label className="form-label">Description (optional)</label>
          <textarea
            value={formData.description || ''}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="form-input"
            rows={3}
            placeholder="Additional notes about this plant variety..."
          />
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary flex-1"
          >
            {isLoading ? 'Adding...' : 'Add Plant'}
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

function PlantCard({
  plant,
  onDelete,
  isDeleting
}: {
  plant: Plant
  onDelete: () => void
  isDeleting: boolean
}) {
  return (
    <div className="card hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-lg font-semibold text-gray-900">{plant.name}</h3>
        <button
          onClick={onDelete}
          disabled={isDeleting}
          className="text-gray-400 hover:text-red-600 transition-colors p-1"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
      
      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Clock className="w-4 h-4" />
          {plant.days_to_maturity} days to maturity
        </div>
        
        {plant.is_continuous_harvest && (
          <div className="flex items-center gap-2 text-sm text-garden-600">
            <Repeat className="w-4 h-4" />
            Harvest every {plant.harvest_frequency_days} days
          </div>
        )}
      </div>

      {plant.description && (
        <p className="text-sm text-gray-600 mb-4 line-clamp-3">{plant.description}</p>
      )}

      <div className="text-xs text-gray-500">
        Added {format(new Date(plant.created_at), 'MMM d, yyyy')}
      </div>
    </div>
  )
}
