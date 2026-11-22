import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, Badge, Button, EmptyState, Spinner } from '@/components/ui'
import { Calendar, RefreshCw, Eye, XCircle } from 'lucide-react'
import { useAppointments } from '@/hooks'
import { formatDate } from '@/utils'
import type { Appointment } from '@/services'

export function DentistAppointmentsPage() {
  const { appointments, isLoading, error, refetch, cancelAppointment } = useAppointments()
  const [filter, setFilter] = useState<'today' | 'week' | 'all'>('today')

  const now = new Date()
  const todayStr = now.toISOString().split('T')[0]

  const filtered = appointments.filter((apt) => {
    if (!apt.date) return filter === 'all'
    const aptDateStr = apt.date.split('T')[0].split(' ')[0]

    if (filter === 'today') {
      return aptDateStr === todayStr
    }
    if (filter === 'week') {
      const aptDate = new Date(apt.date)
      const diffTime = aptDate.getTime() - now.getTime()
      const diffDays = diffTime / (1000 * 3600 * 24)
      return diffDays >= -1 && diffDays <= 7
    }
    return true
  })

  const getVariant = (status: Appointment['status']) => {
    switch (status) {
      case 'confirmed':
      case 'completed':
        return 'success'
      case 'cancelled':
        return 'danger'
      case 'in_progress':
        return 'warning'
      default:
        return 'primary'
    }
  }

  const formatType = (type: string) => {
    const map: Record<string, string> = {
      checkup: 'Check-up',
      cleaning: 'Teeth Cleaning',
      emergency: 'Emergency Dental',
      consultation: 'Consultation',
      follow_up: 'Follow-up',
    }
    return map[type] || type
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Clinic Schedule</h1>
          <p className="text-neutral-500 text-sm">Review patient bookings, consultations, and procedures</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={refetch} disabled={isLoading}>
            <RefreshCw className={`w-4 h-4 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      <div className="flex gap-2 border-b pb-3">
        {[
          { key: 'today', label: 'Today' },
          { key: 'week', label: 'This Week' },
          { key: 'all', label: `All (${appointments.length})` },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key as typeof filter)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === f.key
                ? 'bg-primary-600 text-white shadow-sm'
                : 'bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="py-16 flex justify-center">
          <Spinner size="lg" />
        </div>
      ) : error ? (
        <div className="p-6 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
          {error}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Calendar className="w-12 h-12 text-neutral-400" />}
          title="No appointments found"
          description={`There are no appointments scheduled for the selected filter (${filter}).`}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((apt) => (
            <Card key={apt.id} className="hover:border-primary-200 transition-colors">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-start gap-4">
                  <div className="text-center min-w-[70px] p-2 bg-primary-50 rounded-lg border border-primary-100">
                    <p className="text-base font-bold text-primary-700">{apt.start}</p>
                    {apt.end && <p className="text-xs text-neutral-500">{apt.end}</p>}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Link
                        to={`/dentist/patients/${apt.patient_id}`}
                        className="font-bold text-neutral-900 hover:text-primary-600 text-base"
                      >
                        {apt.patient_name || 'Patient'}
                      </Link>
                      <Badge variant={getVariant(apt.status)}>{apt.status}</Badge>
                    </div>
                    <p className="text-sm font-medium text-neutral-700">{formatType(apt.type)}</p>
                    <div className="flex items-center gap-4 mt-1 text-xs text-neutral-500">
                      <span>
                        <Calendar className="w-3.5 h-3.5 inline mr-1 text-neutral-400" />
                        {formatDate(apt.date)}
                      </span>
                      {apt.notes && <span>Notes: {apt.notes}</span>}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <Link to={`/dentist/patients/${apt.patient_id}`}>
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-1" />
                      Patient Record
                    </Button>
                  </Link>
                  {apt.status !== 'cancelled' && apt.status !== 'completed' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => cancelAppointment(apt.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <XCircle className="w-4 h-4 mr-1" />
                      Cancel
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
