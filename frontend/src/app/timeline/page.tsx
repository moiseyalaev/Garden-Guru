'use client'

import { useGardens } from '@/hooks/useGardens'
import { format, startOfWeek, addWeeks, isSameWeek, parseISO } from 'date-fns'
import { Calendar, Clock, Repeat } from 'lucide-react'
import { useState } from 'react'

interface HarvestEvent {
  id: string
  plantName: string
  gardenName: string
  date: Date
  isFirstHarvest: boolean
  plantInstanceId: string
  isContinuous: boolean
}

export default function TimelinePage() {
  const { data: gardens, isLoading, error } = useGardens()
  const [currentWeek, setCurrentWeek] = useState(startOfWeek(new Date()))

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
        <p className="text-red-800">Error loading timeline. Please try again.</p>
      </div>
    )
  }

  // Collect all harvest events from all gardens
  const harvestEvents: HarvestEvent[] = []
  
  if (gardens) {
    for (const garden of gardens) {
      // We need to fetch full garden data to get plant instances
      // For now, we'll use a placeholder - in a real app, we'd fetch all garden details
    }
  }

  // Get events for the current week
  const weekEvents = harvestEvents.filter(event => 
    isSameWeek(event.date, currentWeek)
  )

  const nextWeek = () => setCurrentWeek(addWeeks(currentWeek, 1))
  const prevWeek = () => setCurrentWeek(addWeeks(currentWeek, -1))
  const goToToday = () => setCurrentWeek(startOfWeek(new Date()))

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Harvest Timeline</h1>
          <p className="text-gray-600 mt-1">Track when your plants will be ready for harvest</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button onClick={prevWeek} className="btn-secondary">
            ← Previous Week
          </button>
          <button onClick={goToToday} className="btn-secondary">
            Today
          </button>
          <button onClick={nextWeek} className="btn-secondary">
            Next Week →
          </button>
        </div>
      </div>

      {/* Week Header */}
      <div className="card">
        <h2 className="text-xl font-semibold text-center">
          Week of {format(currentWeek, 'MMMM d, yyyy')}
        </h2>
      </div>

      {/* Timeline View */}
      <TimelineView gardens={gardens} currentWeek={currentWeek} />

      {/* Upcoming Harvests Summary */}
      <UpcomingHarvestsSummary gardens={gardens} />
    </div>
  )
}

function TimelineView({ 
  gardens, 
  currentWeek 
}: { 
  gardens: any[] | undefined
  currentWeek: Date 
}) {
  if (!gardens || gardens.length === 0) {
    return (
      <div className="card text-center py-12">
        <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No gardens yet</h3>
        <p className="text-gray-600">Create gardens and add plants to see your harvest timeline!</p>
      </div>
    )
  }

  // Generate week days
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const date = addWeeks(currentWeek, 0)
    date.setDate(date.getDate() + i)
    return date
  })

  return (
    <div className="card">
      <div className="grid grid-cols-7 gap-4">
        {weekDays.map((day, index) => (
          <div key={index} className="text-center">
            <div className="font-semibold text-gray-900 mb-2">
              {format(day, 'EEE')}
            </div>
            <div className="text-sm text-gray-600 mb-4">
              {format(day, 'MMM d')}
            </div>
            
            {/* Events for this day would go here */}
            <div className="space-y-2 min-h-[100px]">
              {/* Placeholder for harvest events */}
              <div className="text-xs text-gray-400">
                No harvests
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function UpcomingHarvestsSummary({ gardens }: { gardens: any[] | undefined }) {
  if (!gardens || gardens.length === 0) {
    return null
  }

  // This is a simplified view - in the real implementation, 
  // we'd fetch full garden data with plant instances
  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">All Gardens Overview</h3>
      <div className="space-y-4">
        {gardens.map((garden) => (
          <div key={garden.id} className="border-l-4 border-garden-400 pl-4">
            <div className="flex justify-between items-center">
              <h4 className="font-medium text-gray-900">{garden.name}</h4>
              <span className="text-sm text-gray-600">
                {garden.length} × {garden.width} {garden.unit}
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-1">
              <a 
                href={`/garden/${garden.id}`}
                className="text-garden-600 hover:text-garden-700 underline"
              >
                View garden details →
              </a>
            </p>
          </div>
        ))}
      </div>
      
      <div className="mt-6 p-4 bg-garden-50 rounded-lg">
        <h4 className="font-medium text-garden-800 mb-2">Next Steps</h4>
        <ul className="text-sm text-garden-700 space-y-1">
          <li>• Add plants to your gardens to see harvest dates</li>
          <li>• Check individual garden pages for detailed timelines</li>
          <li>• Set up planting schedules for continuous harvests</li>
        </ul>
      </div>
    </div>
  )
}
