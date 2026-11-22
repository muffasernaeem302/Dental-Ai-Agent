import { Link } from 'react-router-dom'
import { Button, Card } from '@/components/ui'
import { ArrowRight, MessageSquare, Calendar, Shield, Sparkles, CheckCircle2 } from 'lucide-react'
import { useAuth } from '@/hooks'

export function HomePage() {
  const { user } = useAuth()
  const dashboardLink = user?.role === 'dentist' ? '/dentist' : '/patient'

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col">
      {/* Navigation */}
      <nav className="bg-white border-b border-neutral-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center shadow-sm">
                <svg viewBox="0 0 24 24" className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 4c-3 0-6 3-6 7 0 3 2 5 4 6v1a1 1 0 001 1h2a1 1 0 001-1v-1c2-1 4-3 4-6 0-4-3-7-6-7z" />
                </svg>
              </div>
              <div>
                <span className="font-bold text-lg text-neutral-900 tracking-tight">DentalAI</span>
                <span className="ml-2 text-[10px] uppercase font-bold text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full">
                  Clinical Platform
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {user ? (
                <>
                  <span className="text-xs text-neutral-500 hidden sm:inline">
                    Signed in as <strong className="text-neutral-800">{user.full_name}</strong>
                  </span>
                  <Link to={dashboardLink}>
                    <Button size="sm">
                      Go to Dashboard <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/login">
                    <Button variant="ghost" size="sm">Sign In</Button>
                  </Link>
                  <Link to="/login">
                    <Button size="sm">Live Demo</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 lg:py-28 bg-gradient-to-b from-white via-primary-50/20 to-neutral-50">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-100/80 text-primary-800 text-xs font-semibold mb-6 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-primary-600" />
            AI-Powered Multi-Agent Dental Clinic Suite
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-neutral-900 tracking-tight mb-6 max-w-4xl mx-auto leading-tight">
            Smarter patient intake & clinical workflows for modern dental practices
          </h1>
          <p className="text-lg sm:text-xl text-neutral-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            Intelligent pre-visit screening, automated appointment scheduling, emergency triage, and comprehensive dentist clinical summaries.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-3 max-w-md mx-auto">
            <Link to="/login" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto">
                Explore Demo Portals <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link to={user ? "/patient/chat" : "/login"} className="w-full sm:w-auto">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                Test AI Assistant
              </Button>
            </Link>
          </div>

          {/* Quick Stats banner */}
          <div className="mt-14 pt-8 border-t border-neutral-200/80 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <div>
              <p className="text-2xl font-bold text-neutral-900">24/7</p>
              <p className="text-xs text-neutral-500 font-medium">Patient AI Triage</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900">&lt; 30s</p>
              <p className="text-xs text-neutral-500 font-medium">Intake Collection</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900">100%</p>
              <p className="text-xs text-neutral-500 font-medium">HIPAA-Conscious</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900">0%</p>
              <p className="text-xs text-neutral-500 font-medium">Missed Critical Symptoms</p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-neutral-900">Intelligent Dental Care Architecture</h2>
            <p className="text-neutral-600 mt-2 text-sm">
              Modular agent framework designed specifically for dental clinical safety and operational efficiency.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card hover className="p-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-primary-100 flex items-center justify-center mx-auto text-primary-600">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-neutral-900">Screening & Reception Agent</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Interviews patients prior to appointments, gathers location, pain scores, and symptom duration, and answers clinic queries.
              </p>
            </Card>

            <Card hover className="p-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-dental-100 flex items-center justify-center mx-auto text-dental-600">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-neutral-900">Appointment Agent</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Validated tool-calling engine that checks available slots, books consultations, and prevents double-booking.
              </p>
            </Card>

            <Card hover className="p-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-red-100 flex items-center justify-center mx-auto text-red-600">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-neutral-900">Safety & Urgency Agent</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Deterministic clinical rules for red-flag symptoms (severe swelling, fever, prolonged bleeding) with instant dentist escalation.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Two Portal Showcase */}
      <section className="py-16 bg-neutral-50 border-t border-neutral-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 items-stretch">
            {/* Patient Portal Card */}
            <Card className="p-8 flex flex-col justify-between border-2 hover:border-primary-400 transition-colors">
              <div className="space-y-4">
                <span className="text-xs font-bold text-primary-700 bg-primary-100 px-3 py-1 rounded-full uppercase">
                  Patient Experience
                </span>
                <h3 className="text-2xl font-bold text-neutral-900">Patient Self-Service Portal</h3>
                <p className="text-sm text-neutral-600">
                  Allows patients to chat with the AI assistant, schedule consultations, report symptoms, and view upcoming appointments.
                </p>
                <ul className="space-y-2 text-xs text-neutral-700 pt-2">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    AI Symptom Pre-Intake Chat
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    Instant Calendar Appointment Booking
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    Digital Profile & Insurance Management
                  </li>
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t">
                <Link to="/login">
                  <Button className="w-full">Open Patient Demo</Button>
                </Link>
              </div>
            </Card>

            {/* Dentist Portal Card */}
            <Card className="p-8 flex flex-col justify-between border-2 hover:border-dental-400 transition-colors">
              <div className="space-y-4">
                <span className="text-xs font-bold text-dental-700 bg-dental-100 px-3 py-1 rounded-full uppercase">
                  Clinical Operations
                </span>
                <h3 className="text-2xl font-bold text-neutral-900">Dentist Clinical Dashboard</h3>
                <p className="text-sm text-neutral-600">
                  Comprehensive provider overview: daily schedule, patient directory, clinical alert management, and automated patient summaries.
                </p>
                <ul className="space-y-2 text-xs text-neutral-700 pt-2">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    Real-time Critical Urgency Alerts
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    AI-Generated Visit Summaries & Findings
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    Live Schedule & Patient History Records
                  </li>
                </ul>
              </div>
              <div className="mt-6 pt-4 border-t">
                <Link to="/login">
                  <Button variant="secondary" className="w-full">Open Dentist Demo</Button>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-neutral-900 text-neutral-400 py-10">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-3">
          <p className="text-sm font-semibold text-white">DentalAI Clinical Practice Assistant</p>
          <p className="text-xs text-neutral-400 max-w-xl mx-auto">
            <strong>Medical Disclaimer:</strong> DentalAI is designed to assist dental practices with administrative automation, triage routing, and appointment scheduling. It is not a diagnostic device and does not replace licensed medical professionals.
          </p>
          <p className="text-xs text-neutral-500 pt-2 border-t border-neutral-800">
            © {new Date().getFullYear()} DentalAI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}
