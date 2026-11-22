import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Card, Button, Input, Spinner } from '@/components/ui'
import { useAuth, getRoleBasedRedirect } from '@/hooks'
import { ArrowLeft, Sparkles, User, Stethoscope } from 'lucide-react'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)
    try {
      const result = await login(email, password)
      if (result.success) {
        const userData = localStorage.getItem('user')
        if (userData) {
          navigate(getRoleBasedRedirect(JSON.parse(userData).role))
        } else {
          navigate('/')
        }
      } else {
        setError(result.error || 'Invalid email or password.')
      }
    } catch {
      setError('An unexpected error occurred during sign in.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDemoLogin = async (role: 'patient' | 'dentist') => {
    setIsSubmitting(true)
    setError(null)
    const creds = {
      patient: { email: 'patient@demo.com', password: 'demo123' },
      dentist: { email: 'dentist@demo.com', password: 'demo123' },
    }

    try {
      const result = await login(creds[role].email, creds[role].password)
      if (result.success) {
        navigate(getRoleBasedRedirect(role))
      } else {
        setError(result.error || 'Unable to connect to the authentication service.')
      }
    } catch {
      setError('Cannot connect to authentication service.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col lg:flex-row">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-700 via-primary-600 to-dental-700 p-12 flex-col justify-between text-white">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-7 h-7 text-white" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 4c-3 0-6 3-6 7 0 3 2 5 4 6v1a1 1 0 001 1h2a1 1 0 001-1v-1c2-1 4-3 4-6 0-4-3-7-6-7z" />
            </svg>
          </div>
          <span className="font-bold text-2xl tracking-tight">DentalAI</span>
        </div>

        <div className="space-y-6 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Clinical Multi-Agent Intelligence
          </div>
          <h1 className="text-4xl font-extrabold leading-tight">
            Next-generation AI platform for dental practices
          </h1>
          <p className="text-primary-100 text-lg leading-relaxed">
            Automate patient symptom screening, schedule appointments with validated tools, and summarize clinical histories effortlessly.
          </p>

          <div className="flex gap-8 pt-4 border-t border-white/20">
            <div>
              <p className="text-3xl font-extrabold">100%</p>
              <p className="text-xs text-primary-200 uppercase tracking-wide font-medium mt-1">Validated Tools</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold">24/7</p>
              <p className="text-xs text-primary-200 uppercase tracking-wide font-medium mt-1">Patient Access</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold">Instant</p>
              <p className="text-xs text-primary-200 uppercase tracking-wide font-medium mt-1">Dentist Alerts</p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-primary-200">
          <Link to="/" className="inline-flex items-center gap-1 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Homepage
          </Link>
          <span>HIPAA-Conscious Architecture</span>
        </div>
      </div>

      {/* Right Login Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-6">
          <div className="lg:hidden flex items-center justify-between mb-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center">
                <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 4c-3 0-6 3-6 7 0 3 2 5 4 6v1a1 1 0 001 1h2a1 1 0 001-1v-1c2-1 4-3 4-6 0-4-3-7-6-7z" />
                </svg>
              </div>
              <span className="font-bold text-xl">DentalAI</span>
            </div>
            <Link to="/" className="text-xs text-neutral-500 hover:text-neutral-900">
              ← Home
            </Link>
          </div>

          <Card className="p-8 shadow-card border border-neutral-200">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-neutral-900">Sign in to DentalAI</h2>
              <p className="text-neutral-500 text-sm mt-1">
                Access your dental care portal or clinical practice dashboard
              </p>
            </div>

            {error && (
              <div className="mb-6 p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm animate-in fade-in">
                {error}
              </div>
            )}

            {/* Quick Demo Access Buttons */}
            <div className="mb-6 p-4 bg-primary-50/70 border border-primary-100 rounded-xl space-y-2.5">
              <p className="text-xs font-bold text-primary-900 uppercase tracking-wide flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-primary-600" />
                One-Click Demo Portals
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full text-xs font-semibold bg-white border border-primary-200 hover:bg-primary-50"
                  onClick={() => handleDemoLogin('patient')}
                  disabled={isSubmitting}
                >
                  <User className="w-3.5 h-3.5 mr-1 text-primary-600" />
                  Patient Portal
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full text-xs font-semibold bg-white border border-dental-200 hover:bg-dental-50"
                  onClick={() => handleDemoLogin('dentist')}
                  disabled={isSubmitting}
                >
                  <Stethoscope className="w-3.5 h-3.5 mr-1 text-dental-600" />
                  Dentist Portal
                </Button>
              </div>
            </div>

            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-neutral-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="px-3 bg-white text-neutral-400 font-semibold">Or enter credentials</span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                placeholder="patient@demo.com or dentist@demo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? <Spinner size="sm" /> : 'Sign In'}
              </Button>
            </form>

            <div className="mt-6 pt-4 border-t border-neutral-100 text-center text-xs text-neutral-500 space-y-1">
              <p>Demo accounts available:</p>
              <p className="font-mono text-[11px] text-neutral-600">
                patient@demo.com / demo123 • dentist@demo.com / demo123
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
