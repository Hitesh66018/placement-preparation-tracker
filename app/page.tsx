import type React from "react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import {
  BookOpen,
  Brain,
  Calendar,
  CheckCircle2,
  Clock,
  Target,
  ArrowRight,
  Users,
  Award,
  TrendingUp,
} from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Target className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-semibold text-lg text-foreground">PrepTrack</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/login">
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link href="/signup">
                <Button>Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full text-primary text-sm font-medium mb-6">
                <Brain className="w-4 h-4" />
                AI-Powered Study Planning
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground mb-6 text-balance">
                Ace Your Placement
                <span className="text-primary"> Interviews</span>
              </h1>
              <p className="text-lg text-muted-foreground mb-8 max-w-xl text-pretty">
                Track your preparation, manage study schedules, and get AI-powered recommendations to maximize your
                placement success.
              </p>
              <div className="flex flex-col sm:flex-row items-start gap-4">
                <Link href="/signup">
                  <Button size="lg" className="px-8 gap-2">
                    Start Free Today
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/login">
                  <Button size="lg" variant="outline" className="px-8 bg-transparent">
                    I Have an Account
                  </Button>
                </Link>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-8 mt-12">
                <div>
                  <div className="text-2xl font-bold text-foreground">10K+</div>
                  <div className="text-sm text-muted-foreground">Students</div>
                </div>
                <div className="w-px h-10 bg-border" />
                <div>
                  <div className="text-2xl font-bold text-foreground">95%</div>
                  <div className="text-sm text-muted-foreground">Success Rate</div>
                </div>
                <div className="w-px h-10 bg-border" />
                <div>
                  <div className="text-2xl font-bold text-foreground">500+</div>
                  <div className="text-sm text-muted-foreground">Topics Covered</div>
                </div>
              </div>
            </div>

            {/* Hero Image */}
            <div className="relative lg:block">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-border bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/30 dark:to-amber-950/30">
                <Image
                  src="/images/whatsapp-20image-202025-12-02-20at-2016.jpg"
                  alt="Hitesh Bhardwaj - Founder of PrepTrack"
                  width={600}
                  height={800}
                  className="w-full h-auto"
                />
                {/* Floating cards */}
                <div className="absolute top-4 right-4 bg-card/90 backdrop-blur-sm rounded-lg p-3 shadow-lg border border-border">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center">
                      <TrendingUp className="w-4 h-4 text-green-500" />
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">Progress</div>
                      <div className="font-semibold text-foreground">+23%</div>
                    </div>
                  </div>
                </div>
                <div className="absolute bottom-4 left-4 bg-card/90 backdrop-blur-sm rounded-lg p-3 shadow-lg border border-border">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                      <Award className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">Streak</div>
                      <div className="font-semibold text-foreground">15 Days</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-secondary/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">Everything You Need to Succeed</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Comprehensive tools designed to streamline your placement preparation journey
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard
              icon={<Calendar className="w-6 h-6" />}
              title="Smart Timetables"
              description="Auto-generate personalized study schedules based on your free time and goals."
              image="/calendar-schedule-timetable-colorful-modern.jpg"
            />
            <FeatureCard
              icon={<BookOpen className="w-6 h-6" />}
              title="Topic Tracking"
              description="Monitor progress across DSA, OS, DBMS, CN, Aptitude, and more."
              image="/progress-tracking-checklist-topics-study.jpg"
            />
            <FeatureCard
              icon={<Brain className="w-6 h-6" />}
              title="AI Assistant"
              description="Get intelligent suggestions on what to study next and identify weak areas."
              image="/ai-chatbot-assistant-conversation-modern.jpg"
            />
            <FeatureCard
              icon={<Clock className="w-6 h-6" />}
              title="Study Streaks"
              description="Build consistency with daily streaks and progress tracking."
              image="/streak-fire-flame-achievement-gamification.jpg"
            />
            <FeatureCard
              icon={<CheckCircle2 className="w-6 h-6" />}
              title="Notes Manager"
              description="Organize your notes by subject with rich text editing."
              image="/notes-notebook-writing-organized-clean.jpg"
            />
            <FeatureCard
              icon={<Target className="w-6 h-6" />}
              title="Monthly Goals"
              description="Set and track monthly targets with visual progress bars."
              image="/goals-targets-achievement-progress-bar.jpg"
            />
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">Loved by Students</h2>
            <p className="text-muted-foreground">Join thousands of students who cracked their dream placements</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <TestimonialCard
              name="Sarthak"
              role="SDE at Google"
              image="/images/sarthak.jpg"
              quote="PrepTrack's AI recommendations helped me focus on my weak areas. Landed my dream job!"
            />
            <TestimonialCard
              name="Yash"
              role="SDE at Microsoft"
              image="/images/yash-car.jpg"
              quote="The structured timetable feature was a game-changer for my preparation strategy."
            />
            <TestimonialCard
              name="Gautam"
              role="SDE at Amazon"
              image="/images/gautm.jpg"
              quote="From zero DSA knowledge to FAANG offers - PrepTrack made it possible!"
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-primary/5">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full text-primary text-sm font-medium mb-6">
            <Users className="w-4 h-4" />
            Join 10,000+ Students
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-6">Ready to Start Your Journey?</h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Get started for free and take control of your placement preparation today.
          </p>
          <Link href="/signup">
            <Button size="lg" className="px-12 gap-2">
              Get Started Free
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border">
        <div className="max-w-6xl mx-auto text-center text-muted-foreground text-sm">
          <p className="flex items-center justify-center gap-1">
            Made with <span className="text-red-500">♥</span> by Hitesh Bhardwaj
          </p>
          <p className="mt-2">© 2025 PrepTrack. Built for placement success.</p>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({
  icon,
  title,
  description,
  image,
}: {
  icon: React.ReactNode
  title: string
  description: string
  image: string
}) {
  return (
    <div className="bg-card rounded-xl overflow-hidden shadow-sm border border-border hover:shadow-md transition-shadow group">
      <div className="h-40 overflow-hidden">
        <Image
          src={image || "/placeholder.svg"}
          alt={title}
          width={350}
          height={200}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>
      <div className="p-6">
        <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary mb-4">
          {icon}
        </div>
        <h3 className="font-semibold text-foreground mb-2">{title}</h3>
        <p className="text-muted-foreground text-sm">{description}</p>
      </div>
    </div>
  )
}

function TestimonialCard({
  name,
  role,
  image,
  quote,
}: {
  name: string
  role: string
  image: string
  quote: string
}) {
  return (
    <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
      <div className="flex items-center gap-4 mb-4">
        <Image
          src={image || "/placeholder.svg"}
          alt={name}
          width={48}
          height={48}
          className="w-12 h-12 rounded-full object-cover"
        />
        <div>
          <div className="font-semibold text-foreground">{name}</div>
          <div className="text-sm text-muted-foreground">{role}</div>
        </div>
      </div>
      <p className="text-muted-foreground text-sm italic">"{quote}"</p>
    </div>
  )
}
