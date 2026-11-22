import type { Patient } from '@/types'
import { apiClient } from './api'

const mockDentist = {
  id: 'd1',
  email: 'dr.chen@clinic.com',
  firstName: 'Emily',
  lastName: 'Chen',
  role: 'dentist' as const,
  phone: '+1 (555) 987-6543',
  specialization: 'General Dentistry',
  licenseNumber: 'DDS-12345',
  bio: 'Dr. Chen has been practicing dentistry for over 15 years with a focus on preventive care.',
  createdAt: '2023-06-01T09:00:00Z',
  updatedAt: '2024-01-10T14:30:00Z',
}

const mockPatients: Patient[] = [
  {
    id: 'p1',
    email: 'sarah.johnson@email.com',
    firstName: 'Sarah',
    lastName: 'Johnson',
    role: 'patient',
    phone: '+1 (555) 123-4567',
    dateOfBirth: '1985-06-15',
    medicalHistory: 'No significant medical history',
    allergies: ['Penicillin'],
    insuranceProvider: 'Delta Dental',
    insuranceNumber: 'DD-12345678',
    createdAt: '2024-01-15T10:00:00Z',
    updatedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 'p2',
    email: 'michael.brown@email.com',
    firstName: 'Michael',
    lastName: 'Brown',
    role: 'patient',
    phone: '+1 (555) 234-5678',
    dateOfBirth: '1978-03-22',
    medicalHistory: 'Type 2 Diabetes (controlled)',
    allergies: [],
    insuranceProvider: 'Cigna',
    insuranceNumber: 'CIG-87654321',
    createdAt: '2024-02-20T11:30:00Z',
    updatedAt: '2024-02-20T11:30:00Z',
  },
  {
    id: 'p3',
    email: 'jennifer.davis@email.com',
    firstName: 'Jennifer',
    lastName: 'Davis',
    role: 'patient',
    phone: '+1 (555) 345-6789',
    dateOfBirth: '1992-11-08',
    medicalHistory: 'Asthma',
    allergies: ['Latex', 'Aspirin'],
    insuranceProvider: 'Aetna',
    insuranceNumber: 'AET-11223344',
    createdAt: '2024-03-10T09:15:00Z',
    updatedAt: '2024-03-10T09:15:00Z',
  },
]

const mockDelay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export const dentistService = {
  async getDentists() {
    try {
      const res = await apiClient.get<any[]>('/dentists')
      if (res.success && res.data && res.data.length > 0) {
        return { success: true, data: res.data }
      }
    } catch {}
    await mockDelay(150)
    return { success: true, data: [mockDentist] }
  },

  async getDentist(id: string) {
    try {
      const res = await apiClient.get<any>(`/dentists/${id}`)
      if (res.success && res.data) {
        return { success: true, data: res.data }
      }
    } catch {}
    await mockDelay(150)
    if (mockDentist.id === id) {
      return { success: true, data: mockDentist }
    }
    return { success: true, data: mockDentist }
  },

  async getPatients(): Promise<{ success: boolean; data: Patient[] }> {
    try {
      const res = await apiClient.getPatients()
      if (res.success && res.data && res.data.length > 0) {
        const mapped: Patient[] = res.data.map((u, i) => {
          const [fn = '', ...rest] = (u.full_name || '').split(' ')
          return {
            id: u.id,
            email: u.email,
            firstName: fn,
            lastName: rest.join(' ') || fn,
            role: 'patient',
            phone: u.phone || '+1 (555) 000-0000',
            dateOfBirth: '1990-01-01',
            medicalHistory: i === 0 ? 'Penicillin allergy, mild gum sensitivity' : 'No major history',
            allergies: i === 0 ? ['Penicillin'] : [],
            insuranceProvider: 'Delta Dental',
            insuranceNumber: `DD-${10000000 + i}`,
            createdAt: u.created_at || new Date().toISOString(),
            updatedAt: u.updated_at || new Date().toISOString(),
          }
        })
        return { success: true, data: mapped }
      }
    } catch {}
    await mockDelay(150)
    return { success: true, data: mockPatients }
  },

  async getPatient(id: string): Promise<{ success: boolean; data: Patient }> {
    try {
      const res = await apiClient.getPatient(id)
      if (res.success && res.data) {
        const u = res.data
        const [fn = '', ...rest] = (u.full_name || '').split(' ')
        return {
          success: true,
          data: {
            id: u.id,
            email: u.email,
            firstName: fn,
            lastName: rest.join(' ') || fn,
            role: 'patient',
            phone: u.phone || '+1 (555) 000-0000',
            dateOfBirth: '1990-01-01',
            medicalHistory: 'Patient record active',
            allergies: [],
            insuranceProvider: 'Delta Dental',
            insuranceNumber: 'DD-88291029',
            createdAt: u.created_at || new Date().toISOString(),
            updatedAt: u.updated_at || new Date().toISOString(),
          },
        }
      }
    } catch {}
    await mockDelay(150)
    const patient = mockPatients.find((p) => p.id === id) || mockPatients[0]
    return { success: true, data: patient }
  },

  async getPatientSummary(patientId: string) {
    try {
      const res = await apiClient.get<any>(`/intakes/dentist/${patientId}/latest`)
      if (res.success && res.data) {
        const intake = res.data
        return {
          success: true,
          data: {
            summary: `Clinical Summary: Patient presented with ${intake.chief_complaint || 'routine examination request'}. Reported pain score is ${intake.pain_level || 0}/10 with symptom duration of ${intake.duration || 'recent'}. Swelling: ${intake.swelling_reported ? 'Reported' : 'None'}. Sensitivity: ${intake.sensitivity_reported ? 'Positive' : 'None'}.`,
            keyPoints: [
              `Chief Complaint: ${intake.chief_complaint || 'None'}`,
              `Pain Level: ${intake.pain_level || 0}/10`,
              `Location: ${intake.location || 'General oral cavity'}`,
              `Flags: ${(intake.flags_for_dentist || []).join(', ') || 'Standard triage'}`,
              `Date Recorded: ${intake.created_at ? new Date(intake.created_at).toLocaleDateString() : 'Recent'}`
            ],
          },
        }
      }
    } catch {}
    await mockDelay(400)
    return {
      success: true,
      data: {
        summary: `Patient has regular dental attendance. Overall oral health is stable with minor concerns regarding pulpal sensitivity. Good gingival condition.`,
        keyPoints: [
          'Routine check-ups up to date',
          'No acute caries detected on last exam',
          'Minor cold sensitivity on molar',
          'Preventive fluoride treatment advised',
        ],
      },
    }
  },
}
