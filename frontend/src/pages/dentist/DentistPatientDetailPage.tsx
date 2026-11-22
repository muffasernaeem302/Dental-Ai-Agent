import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, Badge, Button, Avatar, Spinner } from '@/components/ui'
import {
  ArrowLeft,
  Mail,
  Phone,
  Calendar,
  AlertTriangle,
  Sparkles,
  FileText,
  Activity,
} from 'lucide-react'
import { alertsApi } from '@/services/alertsApi'
import { dentistService, apiClient, type Appointment } from '@/services'
import type { Patient } from '@/types'
import { formatDate } from '@/utils'

export function DentistPatientDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [patient, setPatient] = useState<Patient | null>(null)
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [intakes, setIntakes] = useState<any[]>([])
  const [alerts, setAlerts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [aiSummary, setAiSummary] = useState<string>('')
  const [keyPoints, setKeyPoints] = useState<string[]>([])
  const [generating, setGenerating] = useState(false)
  const [activeTab, setActiveTab] = useState<'overview' | 'appointments' | 'intake' | 'notes'>('overview')

  const loadData = useCallback(async () => {
    if (!id) return
    setLoading(true)

    try {
      // 1. Load patient profile
      const pRes = await dentistService.getPatient(id)
      setPatient(pRes.data)

      // 2. Load appointments for this patient
      const aptRes = await apiClient.getAppointments({ patient_id: id })
      if (aptRes.success && aptRes.data) {
        setAppointments(aptRes.data)
      }

      // 3. Load intakes for this patient
      const intakeRes = await apiClient.get<any[]>(`/intakes/dentist/${id}`)
      if (intakeRes.success && intakeRes.data && intakeRes.data.length > 0) {
        setIntakes(intakeRes.data)
      }

      // 4. Load alerts for this patient
      try {
        const alRes = await alertsApi.getPatientAlerts(id)
        setAlerts(alRes.alerts || [])
      } catch {}
    } catch (err) {
      console.error('Error loading patient detail:', err)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    loadData()
  }, [loadData])

  const generateAiSummary = async () => {
    if (!id) return
    setGenerating(true)
    try {
      const summaryRes = await dentistService.getPatientSummary(id)
      if (summaryRes.success && summaryRes.data) {
        setAiSummary(summaryRes.data.summary)
        setKeyPoints(summaryRes.data.keyPoints || [])
      }
    } catch {
      setAiSummary('Unable to generate AI summary at this moment.')
    } finally {
      setGenerating(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Spinner size="lg" />
      </div>
    )
  }

  if (!patient) {
    return (
      <div className="p-8 text-center space-y-4">
        <p className="text-neutral-600">Patient chart could not be loaded.</p>
        <Button variant="outline" onClick={() => navigate('/dentist/patients')}>
          Return to Patients
        </Button>
      </div>
    )
  }

  const latestIntake = intakes[0]

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/dentist/patients')}
            className="p-2 hover:bg-neutral-100 rounded-lg text-neutral-600 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <Avatar firstName={patient.firstName} lastName={patient.lastName} size="lg" />
          <div>
            <h1 className="text-2xl font-bold text-neutral-900">
              {patient.firstName} {patient.lastName}
            </h1>
            <p className="text-neutral-500 text-xs">
              ID: {patient.id} • Registered:{' '}
              {patient.createdAt ? new Date(patient.createdAt).toLocaleDateString() : 'Active'}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={generateAiSummary} disabled={generating}>
            <Sparkles className={`w-4 h-4 mr-1 text-primary-600 ${generating ? 'animate-spin' : ''}`} />
            {generating ? 'Analyzing Chart...' : 'AI Clinical Summary'}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b">
        <nav className="flex gap-6">
          {(['overview', 'appointments', 'intake', 'notes'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 px-1 text-sm font-semibold capitalize border-b-2 transition-colors ${
                activeTab === tab
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-neutral-500 hover:text-neutral-700'
              }`}
            >
              {tab === 'intake' ? 'Screening & Intake' : tab}
            </button>
          ))}
        </nav>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left Column: Patient Profile Card & Alerts */}
        <div className="space-y-4">
          <Card>
            <div className="p-4 border-b">
              <h2 className="font-semibold text-neutral-900">Demographics & Insurance</h2>
            </div>
            <div className="p-4 space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-neutral-400" />
                <span className="text-neutral-700">{patient.email}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-neutral-400" />
                <span className="text-neutral-700">{patient.phone || 'No phone'}</span>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4 text-neutral-400" />
                <span className="text-neutral-700">DOB: {patient.dateOfBirth || '1990-01-01'}</span>
              </div>
              <div className="pt-2 border-t">
                <p className="text-xs font-semibold text-neutral-500 uppercase mb-1">Insurance Provider</p>
                <p className="font-medium text-neutral-800">
                  {patient.insuranceProvider || 'Private Pay'}
                  {patient.insuranceNumber && (
                    <span className="block text-xs text-neutral-500">#{patient.insuranceNumber}</span>
                  )}
                </p>
              </div>
              {patient.allergies && patient.allergies.length > 0 && (
                <div className="pt-2 border-t">
                  <p className="text-xs font-semibold text-red-600 uppercase mb-1">Allergies</p>
                  <div className="flex gap-1 flex-wrap">
                    {patient.allergies.map((a, i) => (
                      <span key={i} className="px-2 py-0.5 text-xs bg-red-100 text-red-700 rounded font-medium">
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Clinical Alerts Box */}
          {alerts.length > 0 && (
            <Card className="border-red-200 bg-red-50/40">
              <div className="p-4 border-b border-red-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                  <h2 className="font-bold text-red-900 text-sm">Active Patient Alerts</h2>
                </div>
                <span className="text-xs font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded-full">
                  {alerts.length}
                </span>
              </div>
              <div className="p-4 space-y-2.5">
                {alerts.map((al) => (
                  <div key={al.id} className="p-3 bg-white rounded-lg border border-red-100 shadow-sm text-xs space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-red-700 uppercase">{al.severity}</span>
                      <span className="text-neutral-400 text-[10px]">
                        {new Date(al.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="font-medium text-neutral-800">{al.chief_complaint || 'Urgency alert'}</p>
                    <p className="text-neutral-500 text-[11px]">{al.recommended_action}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Right Column: Dynamic Tabs */}
        <div className="lg:col-span-2 space-y-4">
          {activeTab === 'overview' && (
            <>
              {/* AI Clinical Summary Card */}
              <Card className="border-primary-100 bg-gradient-to-br from-white to-primary-50/30">
                <div className="p-4 border-b flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary-600" />
                    <h2 className="font-bold text-neutral-900">AI Clinical Summary</h2>
                  </div>
                  {aiSummary && (
                    <span className="text-xs text-primary-700 bg-primary-100 px-2 py-0.5 rounded font-medium">
                      Generated by DentalAI
                    </span>
                  )}
                </div>
                <div className="p-4">
                  {aiSummary ? (
                    <div className="space-y-3">
                      <p className="text-sm text-neutral-700 leading-relaxed">{aiSummary}</p>
                      {keyPoints.length > 0 && (
                        <div className="pt-2 border-t border-primary-100">
                          <p className="text-xs font-bold text-neutral-600 uppercase mb-1.5">Key Findings</p>
                          <ul className="list-disc list-inside text-xs text-neutral-600 space-y-1">
                            {keyPoints.map((pt, i) => (
                              <li key={i}>{pt}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="py-6 text-center space-y-3">
                      <p className="text-sm text-neutral-500">
                        Click below to generate an automated AI review of the patient's symptoms, recent visits, and risk factors.
                      </p>
                      <Button onClick={generateAiSummary} disabled={generating}>
                        <Sparkles className="w-4 h-4 mr-1 text-white" />
                        {generating ? 'Analyzing...' : 'Generate AI Summary'}
                      </Button>
                    </div>
                  )}
                </div>
              </Card>

              {/* Latest Screening Card */}
              {latestIntake ? (
                <Card>
                  <div className="p-4 border-b flex justify-between items-center">
                    <h2 className="font-semibold text-neutral-900 flex items-center gap-2">
                      <Activity className="w-4 h-4 text-primary-600" />
                      Recent Screening Intake
                    </h2>
                    <span className="text-xs text-neutral-500">
                      {formatDate(latestIntake.created_at)}
                    </span>
                  </div>
                  <div className="p-4 space-y-3 text-sm">
                    <div>
                      <p className="text-xs text-neutral-500 font-medium">Primary Concern</p>
                      <p className="font-semibold text-neutral-900">{latestIntake.chief_complaint || 'None'}</p>
                    </div>
                    <div className="grid grid-cols-3 gap-3 pt-2 border-t text-xs">
                      <div>
                        <span className="text-neutral-500 block">Reported Pain</span>
                        <span className="font-bold text-neutral-800 text-sm">
                          {latestIntake.pain_level ? `${latestIntake.pain_level}/10` : 'None'}
                        </span>
                      </div>
                      <div>
                        <span className="text-neutral-500 block">Location</span>
                        <span className="font-medium text-neutral-800">{latestIntake.location || 'General'}</span>
                      </div>
                      <div>
                        <span className="text-neutral-500 block">Duration</span>
                        <span className="font-medium text-neutral-800">{latestIntake.duration || 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                </Card>
              ) : null}
            </>
          )}

          {activeTab === 'appointments' && (
            <Card>
              <div className="p-4 border-b flex justify-between items-center">
                <h2 className="font-semibold text-neutral-900">Appointment History</h2>
                <span className="text-xs text-neutral-500">{appointments.length} visit(s)</span>
              </div>
              <div className="divide-y">
                {appointments.length === 0 ? (
                  <div className="p-8 text-center text-neutral-500 text-sm">
                    No appointments on file for this patient.
                  </div>
                ) : (
                  appointments.map((apt) => (
                    <div key={apt.id} className="p-4 flex items-center justify-between hover:bg-neutral-50">
                      <div>
                        <p className="font-bold text-neutral-900 capitalize">{apt.type}</p>
                        <p className="text-xs text-neutral-500">
                          {formatDate(apt.date)} at {apt.start} {apt.end && `- ${apt.end}`}
                        </p>
                        {apt.notes && <p className="text-xs text-neutral-600 mt-1 italic">{apt.notes}</p>}
                      </div>
                      <Badge variant={apt.status === 'completed' ? 'success' : 'primary'}>
                        {apt.status}
                      </Badge>
                    </div>
                  ))
                )}
              </div>
            </Card>
          )}

          {activeTab === 'intake' && (
            <Card>
              <div className="p-4 border-b">
                <h2 className="font-semibold text-neutral-900">Pre-Visit Patient Screening Intakes</h2>
              </div>
              {intakes.length === 0 ? (
                <div className="p-8 text-center text-neutral-500 text-sm">
                  No screening intakes completed yet.
                </div>
              ) : (
                <div className="divide-y">
                  {intakes.map((it) => (
                    <div key={it.id} className="p-4 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-neutral-900">{it.chief_complaint}</span>
                        <span className="text-xs text-neutral-500">{formatDate(it.created_at)}</span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-neutral-50 p-3 rounded-lg text-xs">
                        <div>
                          <span className="text-neutral-500 block">Pain Score</span>
                          <span className="font-bold text-neutral-800">{it.pain_level || 0}/10</span>
                        </div>
                        <div>
                          <span className="text-neutral-500 block">Swelling</span>
                          <span className="font-medium text-neutral-800">{it.swelling_reported ? 'Yes' : 'No'}</span>
                        </div>
                        <div>
                          <span className="text-neutral-500 block">Bleeding</span>
                          <span className="font-medium text-neutral-800">{it.bleeding_reported ? 'Yes' : 'No'}</span>
                        </div>
                        <div>
                          <span className="text-neutral-500 block">Sensitivity</span>
                          <span className="font-medium text-neutral-800">{it.sensitivity_reported ? 'Yes' : 'No'}</span>
                        </div>
                      </div>
                      {it.additional_notes && (
                        <p className="text-xs text-neutral-600 bg-white p-2 rounded border border-neutral-100">
                          <strong>Notes:</strong> {it.additional_notes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {activeTab === 'notes' && (
            <Card>
              <div className="p-4 border-b flex justify-between items-center">
                <h2 className="font-semibold text-neutral-900">Doctor's Clinical Notes</h2>
                <Button size="sm" variant="outline">
                  <FileText className="w-4 h-4 mr-1" />
                  Add Note
                </Button>
              </div>
              <div className="p-6 text-center text-neutral-500 text-sm">
                No clinical notes recorded. Click "Add Note" to add an exam record or treatment plan.
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
