'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Heart, ArrowLeft } from 'lucide-react'
import { apiClient } from '@/lib/api'

export default function DoctorRegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    specialization: '',
    email: '',
    password: '',
    confirmPassword: '',
    experience: 0,
    hospitalName: '',
    maxSlotsPerDay: 0,
    consultationFee: 0,
  })
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match')
      setLoading(false)
      return
    }

    try {
      const { confirmPassword, ...doctorData } = formData
      const response = await apiClient.registerDoctor(doctorData)

      if (response.data) {
        alert('Registration successful! Please login.')
        router.push('/doctor/login')
      } else {
        alert(response.error || 'Registration failed')
      }
    } catch (error) {
      console.error('Registration failed:', error)
      alert('Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary flex flex-col">
      {/* Header */}
      <header className="border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-6 h-6 text-primary" />
            <Link href="/" className="text-xl font-bold text-foreground hover:text-primary transition-colors">
              HealthCare
            </Link>
          </div>
          <Link href="/auth">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
        </div>
      </header>

      {/* Register Form */}
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <Card className="w-full max-w-md p-8 space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-foreground">Register as Doctor</h1>
            <p className="text-muted-foreground">Create your professional account</p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4 max-h-96 overflow-y-auto">
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium text-foreground">
                Full Name
              </label>
              <Input
                id="name"
                name="name"
                placeholder="Dr. John Doe"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-foreground">
                Email Address
              </label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="doctor@email.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="specialization" className="text-sm font-medium text-foreground">
                Specialization
              </label>
              <Input
                id="specialization"
                name="specialization"
                placeholder="Cardiology"
                value={formData.specialization}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="experience" className="text-sm font-medium text-foreground">
                Years of Experience
              </label>
              <Input
                id="experience"
                name="experience"
                type="number"
                placeholder="5"
                value={formData.experience}
                onChange={(e) => setFormData({ ...formData, experience: parseInt(e.target.value) || 0 })}
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="hospitalName" className="text-sm font-medium text-foreground">
                Hospital Name
              </label>
              <Input
                id="hospitalName"
                name="hospitalName"
                placeholder="CMC Hospital"
                value={formData.hospitalName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="maxSlotsPerDay" className="text-sm font-medium text-foreground">
                Maximum Slots Per Day
              </label>
              <Input
                id="maxSlotsPerDay"
                name="maxSlotsPerDay"
                type="number"
                placeholder="10"
                value={formData.maxSlotsPerDay}
                onChange={(e) => setFormData({ ...formData, maxSlotsPerDay: parseInt(e.target.value) || 0 })}
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="consultationFee" className="text-sm font-medium text-foreground">
                Consultation Fee ($)
              </label>
              <Input
                id="consultationFee"
                name="consultationFee"
                type="number"
                placeholder="100"
                value={formData.consultationFee}
                onChange={(e) => setFormData({ ...formData, consultationFee: parseFloat(e.target.value) || 0 })}
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium text-foreground">
                Password
              </label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="text-sm font-medium text-foreground">
                Confirm Password
              </label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>

          <div className="text-center text-sm">
            <p className="text-muted-foreground">
              Already have an account?{' '}
              <Link href="/doctor/login" className="text-primary hover:underline font-medium">
                Sign in
              </Link>
            </p>
          </div>
        </Card>
      </main>
    </div>
  )
}
