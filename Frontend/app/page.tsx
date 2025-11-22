import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Heart, Calendar, Users, Shield, Clock, Star, Video, FileText, Bell, CheckCircle, Bot, Activity } from 'lucide-react'

export default function LandingPage() {
  const features = [
    {
      icon: Shield,
      title: 'Secure Authentication',
      description: 'Advanced authentication system ensuring secure access to your healthcare data.'
    },
    {
      icon: Calendar,
      title: 'Slot-Based Appointment Booking',
      description: 'Book appointments with available time slots for efficient scheduling and management.'
    },
    {
      icon: Calendar,
      title: 'Manage Appointments',
      description: 'Easily schedule, reschedule, and track your healthcare appointments online.'
    },
    {
      icon: Video,
      title: 'Video Consultations',
      description: 'Connect with doctors remotely through secure video calls from anywhere.'
    },
    {
      icon: FileText,
      title: 'E-Prescriptions',
      description: 'Receive digital prescriptions and manage your medical records online.'
    },
    {
      icon: FileText,
      title: 'Medical Records Management',
      description: 'Securely store and access your complete medical history and health records online.'
    },
    {
      icon: Bot,
      title: 'AI Assistance Chatbot',
      description: 'Get instant medical guidance and health information through our intelligent AI assistant.'
    },
    {
      icon: Bell,
      title: 'Smart Notifications',
      description: 'Receive timely reminders and updates about appointments, prescriptions, and health alerts.'
    },
    {
      icon: Shield,
      title: 'Secure Payments with Stripe',
      description: 'Process payments securely using Stripe integration for all healthcare transactions.'
    }
  ]

  const stats = [
    { value: '10,000+', label: 'Happy Patients' },
    { value: '500+', label: 'Expert Doctors' },
    { value: '50+', label: 'Specialties' },
    { value: '99.9%', label: 'Uptime' }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/20 to-primary/5">
      {/* Header */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-8 h-8 text-primary" />
            <span className="text-2xl font-bold text-foreground">HealthCare</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/auth">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <div className="space-y-6">
            <h1 className="text-6xl font-bold text-foreground leading-tight">
              Your Health, <span className="text-primary">Our Priority</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Experience healthcare reimagined. Connect with expert doctors, manage appointments,
              and access quality care from the comfort of your home.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
              <Link href="/auth">
                <Button size="lg" className="px-8 py-3 text-lg">
                  Start Your Journey
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="px-8 py-3 text-lg">
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 bg-primary/5">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl font-bold text-primary mb-2">{stat.value}</div>
                <div className="text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-foreground mb-4">
              Everything You Need for Better Healthcare
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Our comprehensive platform provides all the tools you need to manage your health effectively.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <Card key={index} className="p-6 hover:shadow-lg transition-shadow border-0 shadow-sm">
                  <div className="space-y-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold text-foreground">{feature.title}</h3>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </div>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 bg-secondary/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-foreground mb-4">
              How It Works
            </h2>
            <p className="text-xl text-muted-foreground">
              Getting healthcare has never been this simple
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto">
                <span className="text-2xl font-bold text-primary-foreground">1</span>
              </div>
              <h3 className="text-xl font-semibold">Create Account</h3>
              <p className="text-muted-foreground">Sign up as a patient or healthcare provider in minutes</p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto">
                <span className="text-2xl font-bold text-primary-foreground">2</span>
              </div>
              <h3 className="text-xl font-semibold">Book & Connect</h3>
              <p className="text-muted-foreground">Schedule appointments and connect with healthcare professionals</p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto">
                <span className="text-2xl font-bold text-primary-foreground">3</span>
              </div>
              <h3 className="text-xl font-semibold">Get Care</h3>
              <p className="text-muted-foreground">Receive quality healthcare services and manage your health records</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h2 className="text-4xl font-bold text-foreground">
              Ready to Transform Your Healthcare Experience?
            </h2>
            <p className="text-xl text-muted-foreground">
              Join thousands of patients and healthcare providers who trust HealthCare for their medical needs.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth">
              <Button size="lg" className="px-8 py-3 text-lg">
                Get Started Today
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="px-8 py-3 text-lg">
              Contact Support
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-secondary/50">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Heart className="w-6 h-6 text-primary" />
                <span className="text-xl font-bold text-foreground">HealthCare</span>
              </div>
              <p className="text-muted-foreground">
                Revolutionizing healthcare with technology and compassion.
              </p>
            </div>

            <div>
              <h4 className="font-semibold text-foreground mb-4">For Patients</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li>Book Appointments</li>
                <li>Video Consultations</li>
                <li>Medical Records</li>
                <li>E-Prescriptions</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-foreground mb-4">For Doctors</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li>Manage Appointments</li>
                <li>Patient Records</li>
                <li>E-Prescriptions</li>
                <li>Video Calls</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-foreground mb-4">Support</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li>Help Center</li>
                <li>Contact Us</li>
                <li>Privacy Policy</li>
                <li>Terms of Service</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-border pt-8 text-center text-muted-foreground">
            <p>&copy; 2025 HealthCare System. All rights reserved. Secure appointment management platform.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
