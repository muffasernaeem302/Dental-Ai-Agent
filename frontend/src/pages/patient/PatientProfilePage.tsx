import { useState } from 'react'
import { Card, CardTitle, Button, Input, Avatar } from '@/components/ui'
import { useAuth } from '@/hooks'
import { Check, User as UserIcon, Shield, HeartPulse } from 'lucide-react'

export function PatientProfilePage() {
  const { user, updateProfile } = useAuth()

  const [fullNameParts] = useState(() => (user?.full_name || '').split(' '))
  const [firstName, setFirstName] = useState(user?.firstName || fullNameParts[0] || 'Patient')
  const [lastName, setLastName] = useState(user?.lastName || fullNameParts.slice(1).join(' ') || '')
  const [email, setEmail] = useState(user?.email || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [dateOfBirth, setDateOfBirth] = useState(user?.dateOfBirth || '1992-06-15')
  const [medicalHistory, setMedicalHistory] = useState(user?.medicalHistory || 'No significant medical history. Mild seasonal allergies.')
  const [allergies, setAllergies] = useState<string[]>(user?.allergies || ['Penicillin'])
  const [newAllergy, setNewAllergy] = useState('')
  const [insuranceProvider, setInsuranceProvider] = useState(user?.insuranceProvider || 'Delta Dental Premier')
  const [insuranceNumber, setInsuranceNumber] = useState(user?.insuranceNumber || 'DD-98421094')
  const [savedSuccess, setSavedSuccess] = useState(false)

  if (!user) return null

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    const updatedUser = {
      ...user,
      full_name: `${firstName.trim()} ${lastName.trim()}`.trim(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      dateOfBirth,
      medicalHistory,
      allergies,
      insuranceProvider,
      insuranceNumber,
    }

    updateProfile(updatedUser)
    setSavedSuccess(true)
    setTimeout(() => setSavedSuccess(false), 2500)
  }

  const handleAddAllergy = () => {
    if (!newAllergy.trim()) return
    if (!allergies.includes(newAllergy.trim())) {
      setAllergies([...allergies, newAllergy.trim()])
    }
    setNewAllergy('')
  }

  const handleRemoveAllergy = (name: string) => {
    setAllergies(allergies.filter((a) => a !== name))
  }

  return (
    <form onSubmit={handleSave} className="max-w-3xl space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Patient Profile</h1>
          <p className="text-neutral-500 text-sm">Review and keep your personal & clinical records current</p>
        </div>
        {savedSuccess && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 border border-green-200 text-green-700 text-xs font-semibold rounded-lg animate-in fade-in">
            <Check className="w-4 h-4" />
            Changes Saved Successfully
          </div>
        )}
      </div>

      {/* Profile Header */}
      <Card>
        <div className="flex items-center gap-6">
          <Avatar firstName={firstName} lastName={lastName} size="xl" />
          <div>
            <h2 className="text-xl font-bold text-neutral-900">
              {firstName} {lastName}
            </h2>
            <p className="text-neutral-500 text-sm">{email}</p>
            <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-50 text-primary-700">
              Registered Patient
            </span>
          </div>
        </div>
      </Card>

      {/* Personal Information */}
      <Card>
        <CardTitle className="mb-4 flex items-center gap-2">
          <UserIcon className="w-5 h-5 text-primary-600" />
          Personal Information
        </CardTitle>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="First Name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
          />
          <Input
            label="Last Name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
          />
          <Input
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Phone Number"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <Input
            label="Date of Birth"
            type="date"
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
            className="sm:col-span-2"
          />
        </div>
      </Card>

      {/* Medical Information */}
      <Card>
        <CardTitle className="mb-4 flex items-center gap-2">
          <HeartPulse className="w-5 h-5 text-red-600" />
          Medical History & Allergies
        </CardTitle>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              General Medical History & Conditions
            </label>
            <textarea
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              rows={3}
              value={medicalHistory}
              onChange={(e) => setMedicalHistory(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">Known Allergies</label>
            <div className="flex flex-wrap gap-2 mb-2">
              {allergies.map((allergy) => (
                <span
                  key={allergy}
                  className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-50 text-red-700 rounded-full text-xs font-medium border border-red-200"
                >
                  {allergy}
                  <button
                    type="button"
                    onClick={() => handleRemoveAllergy(allergy)}
                    className="hover:text-red-900 font-bold"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add an allergy (e.g., Latex, Penicillin)"
                value={newAllergy}
                onChange={(e) => setNewAllergy(e.target.value)}
                className="px-3 py-1.5 border rounded-lg text-xs w-64 focus:ring-2 focus:ring-primary-500"
              />
              <Button type="button" variant="outline" size="sm" onClick={handleAddAllergy}>
                Add
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Insurance Information */}
      <Card>
        <CardTitle className="mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5 text-neutral-700" />
          Insurance Information
        </CardTitle>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Insurance Provider"
            value={insuranceProvider}
            onChange={(e) => setInsuranceProvider(e.target.value)}
          />
          <Input
            label="Policy / Member ID"
            value={insuranceNumber}
            onChange={(e) => setInsuranceNumber(e.target.value)}
          />
        </div>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit">Save Changes</Button>
      </div>
    </form>
  )
}
