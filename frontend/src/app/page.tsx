'use client'

import { useState } from 'react'
import { useGardens, useCreateGarden, useDeleteGarden } from '@/hooks/useGardens'
import { Garden, GardenCreate } from '@/lib/api'
import { Plus, MapPin, Ruler, Calendar, Trash2 } from 'lucide-react'
import { format } from 'date-fns'

export default function Home() {
  const [showCreateForm, setShowCreateForm] = useState(false)
  const { data: gardens, isLoading, error } = useGardens()
  const createGardenMutation = useCreateGarden()
  const deleteGardenMutation = useDeleteGarden()

  const handleCreateGarden = async (data: GardenCreate) => {
    try {
      await createGardenMutation.mutateAsync(data)
      setShowCreateForm(false)
    } catch (error) {
      console.error('Failed to create garden:', error)
    }
  }

  const handleDeleteGarden = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this garden?')) {
      try {
        await deleteGardenMutation.mutateAsync(id)
      } catch (error) {
        console.error('Failed to delete garden:', error)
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
        <p className="text-red-800">Error loading gardens. Please try again.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Gardens</h1>
          <p className="text-gray-600 mt-1">Manage your garden spaces and track your plantings</p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Garden
        </button>
      </div>

      {/* Create Garden Form */}
      {showCreateForm && (
        <CreateGardenForm
          onSubmit={handleCreateGarden}
          onCancel={() => setShowCreateForm(false)}
          isLoading={createGardenMutation.isPending}
        />
      )}

      {/* Gardens Grid */}
      {gardens && gardens.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {gardens.map((garden) => (
            <GardenCard
              key={garden.id}
              garden={garden}
              onDelete={() => handleDeleteGarden(garden.id)}
              isDeleting={deleteGardenMutation.isPending}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No gardens yet</h3>
          <p className="text-gray-600 mb-4">Create your first garden to start planning your plants!</p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="btn-primary"
          >
            Create Garden
          </button>
        </div>
      )}
    </div>
  )
}

function CreateGardenForm({
  onSubmit,
  onCancel,
  isLoading
}: {
  onSubmit: (data: GardenCreate) => void
  onCancel: () => void
  isLoading: boolean
}) {
  const [formData, setFormData] = useState<GardenCreate>({
    name: '',
    length: 0,
    width: 0,
    unit: 'feet'
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">Create New Garden</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="form-label">Garden Name</label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="form-input"
            placeholder="e.g., Backyard Garden"
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="form-label">Length</label>
            <input
              type="number"
              required
              min="0.1"
              step="0.1"
              value={formData.length || ''}
              onChange={(e) => setFormData({ ...formData, length: parseFloat(e.target.value) || 0 })}
              className="form-input"
              placeholder="10"
            />
          </div>
          <div>
            <label className="form-label">Width</label>
            <input
              type="number"
              required
              min="0.1"
              step="0.1"
              value={formData.width || ''}
              onChange={(e) => setFormData({ ...formData, width: parseFloat(e.target.value) || 0 })}
              className="form-input"
              placeholder="8"
            />
          </div>
        </div>

        <div>
          <label className="form-label">Unit</label>
          <select
            value={formData.unit}
            onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
            className="form-input"
          >
            <option value="feet">Feet</option>
            <option value="meters">Meters</option>
          </select>
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary flex-1"
          >
            {isLoading ? 'Creating...' : 'Create Garden'}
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

function GardenCard({
  garden,
  onDelete,
  isDeleting
}: {
  garden: Garden
  onDelete: () => void
  isDeleting: boolean
}) {
  return (
    <div className="card hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-lg font-semibold text-gray-900">{garden.name}</h3>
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
          <Ruler className="w-4 h-4" />
          {garden.length} × {garden.width} {garden.unit}
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Calendar className="w-4 h-4" />
          Created {format(new Date(garden.created_at), 'MMM d, yyyy')}
        </div>
      </div>

      <div className="flex gap-3">
        <a
          href={`/garden/${garden.id}`}
          className="btn-primary flex-1 text-center"
        >
          View Garden
        </a>
        <a
          href={`/garden/${garden.id}/plant`}
          className="btn-secondary"
        >
          Add Plants
        </a>
      </div>
    </div>
  )
}
