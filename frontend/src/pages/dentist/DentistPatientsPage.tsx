import { Link } from 'react-router-dom'
import { Avatar, Badge, Button, EmptyState, Spinner } from '@/components/ui'
import { Search, RefreshCw, Phone } from 'lucide-react'
import { useState, useEffect, useCallback } from 'react'
import { dentistService } from '@/services'
import type { Patient } from '@/types'

export function DentistPatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')

  const fetchPatients = useCallback(async () => {
    setIsLoading(true)
    try {
      const res = await dentistService.getPatients()
      setPatients(res.data || [])
    } catch {
      // Fallback handled by dentistService
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchPatients()
  }, [fetchPatients])

  const filtered = patients.filter((p) => {
    const fullName = `${p.firstName} ${p.lastName}`.toLowerCase()
    const q = search.toLowerCase()
    return fullName.includes(q) || (p.email && p.email.toLowerCase().includes(q)) || (p.phone && p.phone.includes(q))
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Patient Directory</h1>
          <p className="text-neutral-500 text-sm">
            {patients.length} registered patient{patients.length !== 1 ? 's' : ''} in practice
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchPatients} disabled={isLoading}>
            <RefreshCw className={`w-4 h-4 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
        <input
          type="text"
          placeholder="Search by name, email, or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
        />
      </div>

      {isLoading ? (
        <div className="py-16 flex justify-center">
          <Spinner size="lg" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="w-12 h-12 text-neutral-400" />}
          title="No patients found"
          description="Try adjusting your search criteria."
        />
      ) : (
        <div className="bg-white rounded-xl shadow-card border border-neutral-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-neutral-50 border-b border-neutral-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                  Patient
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                  Insurance
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                  Record
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {filtered.map((patient) => (
                <tr key={patient.id} className="hover:bg-neutral-50/80 transition-colors">
                  <td className="px-6 py-4">
                    <Link to={`/dentist/patients/${patient.id}`} className="flex items-center gap-3 group">
                      <Avatar firstName={patient.firstName} lastName={patient.lastName} size="md" />
                      <div>
                        <p className="font-semibold text-neutral-900 group-hover:text-primary-600 transition-colors">
                          {patient.firstName} {patient.lastName}
                        </p>
                        <p className="text-xs text-neutral-500">{patient.email}</p>
                      </div>
                    </Link>
                  </td>
                  <td className="px-6 py-4 text-sm text-neutral-600">
                    <p className="flex items-center gap-1.5 text-xs text-neutral-700">
                      <Phone className="w-3.5 h-3.5 text-neutral-400" />
                      {patient.phone || 'No phone'}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-xs text-neutral-600">
                    {patient.insuranceProvider ? (
                      <span className="font-medium text-neutral-800">
                        {patient.insuranceProvider}
                      </span>
                    ) : (
                      <span className="text-neutral-400">Self-pay</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant="success">Active</Badge>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link to={`/dentist/patients/${patient.id}`}>
                      <Button variant="ghost" size="sm">
                        View Chart
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
