import { useState, useEffect } from 'react'
import { Card, CardTitle, Badge, Button, EmptyState, Spinner } from '@/components/ui'
import { Calendar, Clock, User as UserIcon, Plus, X, Check } from 'lucide-react'
import { useAppointments, useAuth } from '@/hooks'
import { formatDate } from '@/utils'
import { dentistService, type Appointment } from '@/services'

export function PatientAppointmentsPage() {
  const { appointments, isLoading, cancelAppointment, createAppointment, refetch } = useAppointments()
  const { user } = useAuth()
  const [showModal, setShowModal] = useState(false)
  const [filter, setFilter] = useState<'all' | Appointment['status']>('all')

  // Booking Form State
  const [dentists, setDentists] = useState<any[]>([])
  const [selectedDentist, setSelectedDentist] = useState<string>('')
  const [appointmentDate, setAppointmentDate] = useState<string>(() => {
    const d = new Date()
    d.setDate(d.getDate() + 2)
    return d.toISOString().split('T')[0]
  })
  const [startTime, setStartTime] = useState<string>('10:00')
  const [appointmentType, setAppointmentType] = useState<string>('checkup')
  const [notes, setNotes] = useState<string>('')
  const [isBooking, setIsBooking] = useState(false)
  const [bookingSuccess, setBookingSuccess] = useState(false)
  const [bookingError, setBookingError] = useState<string | null>(null)

  useEffect(() => {
    dentistService.getDentists().then((res) => {
      if (res.data && res.data.length > 0) {
        setDentists(res.data)
        setSelectedDentist(res.data[0].id)
      }
    })
  }, [])

  const filtered = filter === 'all' ? appointments : appointments.filter((a) => a.status === filter)
  const counts: Record<'all' | Appointment['status'], number> = {
    all: appointments.length,
    scheduled: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
    in_progress: 0,
    no_show: 0,
  }
  appointments.forEach((a) => {
    if (counts[a.status] !== undefined) counts[a.status]++
  })

  const getVariant = (status: Appointment['status']) => {
    if (status === 'confirmed' || status === 'completed') return 'success'
    if (status === 'cancelled') return 'danger'
    if (status === 'no_show') return 'warning'
    return 'primary'
  }

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    setIsBooking(true)
    setBookingError(null)

    // Calculate end time (+45 mins)
    const [h, m] = startTime.split(':').map(Number)
    const endMinutes = m + 45
    const endHour = h + Math.floor(endMinutes / 60)
    const remMin = endMinutes % 60
    const endTime = `${String(endHour).padStart(2, '0')}:${String(remMin).padStart(2, '0')}`

    try {
      const result = await createAppointment({
        patient_id: user.id,
        dentist_id: selectedDentist || dentists[0]?.id || 'd1',
        appointment_date: appointmentDate,
        start_time: startTime,
        end_time: endTime,
        appointment_type: appointmentType,
        notes: notes || undefined,
      })

      if (result.success) {
        setBookingSuccess(true)
        setTimeout(() => {
          setBookingSuccess(false)
          setShowModal(false)
          setNotes('')
          refetch()
        }, 1200)
      } else {
        setBookingError(result.error || 'Unable to book appointment.')
      }
    } catch {
      setBookingError('Network error while scheduling.')
    } finally {
      setIsBooking(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">My Appointments</h1>
          <p className="text-neutral-500 text-sm">Schedule and manage your dental clinic visits</p>
        </div>
        <Button onClick={() => setShowModal(true)}>
          <Plus className="w-4 h-4 mr-1" /> Book Appointment
        </Button>
      </div>

      <div className="flex gap-2 flex-wrap border-b pb-3">
        {(['all', 'scheduled', 'confirmed', 'completed', 'cancelled'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === s
                ? 'bg-primary-600 text-white shadow-sm'
                : 'bg-white text-neutral-600 border hover:bg-neutral-50'
            }`}
          >
            {s.charAt(0).toUpperCase() + s.slice(1)} ({counts[s] || 0})
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="py-16 flex justify-center">
          <Spinner size="lg" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Calendar className="w-12 h-12 text-neutral-400" />}
          title="No appointments"
          description={`You have no ${filter === 'all' ? '' : filter} appointments recorded.`}
          action={<Button onClick={() => setShowModal(true)}>Book an Appointment</Button>}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((apt) => (
            <Card key={apt.id} className="hover:border-primary-200 transition-colors">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-6 h-6 text-primary-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-neutral-900 capitalize">{apt.type}</h3>
                      <Badge variant={getVariant(apt.status)}>{apt.status}</Badge>
                    </div>
                    <div className="flex flex-wrap gap-4 text-xs text-neutral-600">
                      <span>
                        <UserIcon className="w-3.5 h-3.5 inline mr-1 text-neutral-400" />
                        {apt.dentist_name ? `Dr. ${apt.dentist_name}` : 'Attending Dentist'}
                      </span>
                      <span>
                        <Calendar className="w-3.5 h-3.5 inline mr-1 text-neutral-400" />
                        {formatDate(apt.date)}
                      </span>
                      <span>
                        <Clock className="w-3.5 h-3.5 inline mr-1 text-neutral-400" />
                        {apt.start} {apt.end && `- ${apt.end}`}
                      </span>
                    </div>
                    {apt.notes && (
                      <p className="mt-2 text-xs text-neutral-500 italic bg-neutral-50 p-2 rounded">
                        {apt.notes}
                      </p>
                    )}
                  </div>
                </div>
                {(apt.status === 'scheduled' || apt.status === 'confirmed') && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => cancelAppointment(apt.id)}
                    className="text-red-600 border-red-200 hover:bg-red-50"
                  >
                    Cancel
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Booking Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg shadow-xl animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center border-b pb-3 mb-4">
              <CardTitle className="text-xl">Schedule a Dental Visit</CardTitle>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 hover:bg-neutral-100 rounded-lg text-neutral-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {bookingSuccess ? (
              <div className="py-8 text-center space-y-3">
                <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto">
                  <Check className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-neutral-900">Appointment Scheduled!</h3>
                <p className="text-sm text-neutral-500">
                  Your appointment has been booked. A confirmation has been added to your dashboard.
                </p>
              </div>
            ) : (
              <form onSubmit={handleBook} className="space-y-4">
                {bookingError && (
                  <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm border border-red-200">
                    {bookingError}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Select Practitioner
                  </label>
                  <select
                    value={selectedDentist}
                    onChange={(e) => setSelectedDentist(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg bg-white text-sm focus:ring-2 focus:ring-primary-500"
                  >
                    {dentists.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.full_name} ({d.specialization || 'General Dentistry'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                      Preferred Date
                    </label>
                    <input
                      type="date"
                      value={appointmentDate}
                      onChange={(e) => setAppointmentDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-primary-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1">
                      Time Slot
                    </label>
                    <select
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg bg-white text-sm focus:ring-2 focus:ring-primary-500"
                    >
                      <option value="09:00">09:00 AM</option>
                      <option value="10:00">10:00 AM</option>
                      <option value="11:15">11:15 AM</option>
                      <option value="13:30">01:30 PM</option>
                      <option value="14:30">02:30 PM</option>
                      <option value="15:30">03:30 PM</option>
                      <option value="16:15">04:15 PM</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Appointment Type
                  </label>
                  <select
                    value={appointmentType}
                    onChange={(e) => setAppointmentType(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg bg-white text-sm focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="checkup">Regular Dental Check-up</option>
                    <option value="cleaning">Hygiene & Teeth Cleaning</option>
                    <option value="consultation">Specialist Consultation / X-Ray</option>
                    <option value="emergency">Urgent Dental Care / Pain</option>
                    <option value="follow_up">Post-Treatment Follow-up</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1">
                    Symptoms or Notes (Optional)
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Describe any tooth pain, sensitivity, or questions for the doctor..."
                    rows={3}
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2 border-t">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setShowModal(false)}
                    disabled={isBooking}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isBooking} isLoading={isBooking}>
                    Confirm Booking
                  </Button>
                </div>
              </form>
            )}
          </Card>
        </div>
      )}
    </div>
  )
}
