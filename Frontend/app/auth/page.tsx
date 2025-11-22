import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Heart, ArrowLeft } from 'lucide-react'

export default function AuthPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary flex flex-col">
      {/* Header */}
      <header className="border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-8 h-8 text-primary" />
            <span className="text-2xl font-bold text-foreground">HealthCare</span>
          </div>
          <Link href="/">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="max-w-2xl text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-4xl font-bold text-foreground">
              Welcome to <span className="text-primary">HealthCare</span>
            </h1>
            <p className="text-lg text-muted-foreground">
              Choose your account type to get started
            </p>
          </div>

          {/* Auth Options */}
          <div className="grid md:grid-cols-2 gap-6 mt-12">
            {/* Patient Option */}
            <div className="bg-card border border-border rounded-lg p-8 space-y-6 hover:shadow-lg transition-shadow">
              <div className="space-y-2">
                <h2 className="text-2xl font-semibold text-foreground">For Patients</h2>
                <p className="text-muted-foreground">Book and manage your appointments</p>
              </div>
              <div className="space-y-3">
                <Link href="/patient/login" className="block">
                  <Button className="w-full" variant="default">
                    Patient Login
                  </Button>
                </Link>
                <Link href="/patient/register" className="block">
                  <Button className="w-full" variant="outline">
                    Create Patient Account
                  </Button>
                </Link>
              </div>
            </div>

            {/* Doctor Option */}
            <div className="bg-card border border-border rounded-lg p-8 space-y-6 hover:shadow-lg transition-shadow">
              <div className="space-y-2">
                <h2 className="text-2xl font-semibold text-foreground">For Doctors</h2>
                <p className="text-muted-foreground">Manage your appointments and patients</p>
              </div>
              <div className="space-y-3">
                <Link href="/doctor/login" className="block">
                  <Button className="w-full" variant="default">
                    Doctor Login
                  </Button>
                </Link>
                <Link href="/doctor/register" className="block">
                  <Button className="w-full" variant="outline">
                    Register as Doctor
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-secondary/50">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-muted-foreground">
          <p>&copy; 2025 HealthCare System. Secure appointment management.</p>
        </div>
      </footer>
    </div>
  )
}