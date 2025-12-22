"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { GlobalFooter } from "@/components/footer/global-footer"
import { Briefcase, Users, Star, Check } from "lucide-react"

export default function HomePage() {
  const [userType, setUserType] = useState<string | null>(null)

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="absolute top-0 left-0 right-0 z-50 border-b border-white/5 bg-gradient-to-r from-zinc-950/98 via-zinc-900/98 to-zinc-950/98 backdrop-blur-2xl shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-yellow-500/25 via-amber-500/20 to-orange-500/25 backdrop-blur-sm border border-yellow-500/30 flex items-center justify-center text-yellow-400 font-bold shadow-lg shadow-yellow-500/10 group-hover:shadow-yellow-500/20 group-hover:shadow-xl transition-all duration-200 group-hover:scale-105">
              V
            </div>
            <span className="text-xl font-bold text-white group-hover:text-yellow-400 transition-colors duration-200">VAYRON</span>
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link href="/login">
              <Button 
                className="bg-gradient-to-r from-yellow-500 to-amber-500 text-zinc-950 hover:from-yellow-400 hover:to-amber-400 font-semibold px-5 py-2.5 shadow-lg shadow-yellow-500/20 hover:shadow-xl hover:shadow-yellow-500/30 transition-all duration-200 hover:scale-105"
              >
                Sign In
              </Button>
            </Link>
            <Link href="/register">
              <Button 
                className="bg-gradient-to-r from-yellow-500 to-amber-500 text-zinc-950 hover:from-yellow-400 hover:to-amber-400 font-semibold px-6 py-2.5 shadow-lg shadow-yellow-500/20 hover:shadow-xl hover:shadow-yellow-500/30 transition-all duration-200 hover:scale-105"
              >
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section - Full Screen Cinematic */}
      <section className="relative h-screen w-full overflow-hidden pt-20">
        {/* Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: "url('/bright-hero.jpg')"
          }}
        />
        
        {/* Subtle Overlay for Text Readability - Light in light mode, darker in dark mode */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/80 via-white/40 to-transparent dark:from-gray-900/70 dark:via-gray-900/50 dark:to-transparent" />
        
        {/* Content - Centered */}
        <div className="relative h-full flex items-center justify-center">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10">
            <h1 
              className="text-6xl md:text-7xl lg:text-8xl font-serif italic font-extrabold leading-tight mb-8 text-gray-900 dark:text-gray-50 drop-shadow-lg" 
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Craft the Unforgettable.
            </h1>
            <p className="text-xl md:text-2xl text-slate-900 dark:text-gray-100 font-semibold mb-12 max-w-3xl mx-auto leading-relaxed drop-shadow-md">
              VAYRON is more than a perfume house; it is a legacy. We invite artisans, innovators, and visionaries to join us in creating the fragrances of tomorrow.
            </p>
            <div className="flex justify-center">
              <Link href="/register?type=job-seeker">
                <Button 
                  size="lg" 
                  className="bg-gray-900 hover:bg-amber-600 text-white font-semibold shadow-xl hover:shadow-2xl transition-all duration-300 text-lg px-12 py-7 rounded-full"
                >
                  Explore Opportunities
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-muted/30 border-t border-border py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">Built for Everyone</h2>
            <p className="text-muted-foreground text-lg">Three powerful platforms in one</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Job Seeker */}
            <div className="border border-border rounded-lg p-8 hover:border-primary transition-colors bg-white dark:bg-card">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-foreground">For Job Seekers</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary shrink-0" />
                  <span>Browse thousands of job listings</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary shrink-0" />
                  <span>Apply instantly with your profile</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary shrink-0" />
                  <span>Track application status</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary shrink-0" />
                  <span>Get personalized recommendations</span>
                </li>
              </ul>
            </div>

            {/* Recruiter */}
            <div className="border border-border rounded-lg p-8 hover:border-accent transition-colors bg-white dark:bg-card">
              <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                <Briefcase className="w-6 h-6 text-accent" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-foreground">For Recruiters</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-accent shrink-0" />
                  <span>Post and manage job listings</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-accent shrink-0" />
                  <span>Review and shortlist candidates</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-accent shrink-0" />
                  <span>Track hiring metrics</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-accent shrink-0" />
                  <span>Streamline your workflow</span>
                </li>
              </ul>
            </div>

            {/* Admin */}
            <div className="border border-border rounded-lg p-8 hover:border-amber-500 dark:hover:border-amber-400 transition-colors bg-white dark:bg-card">
              <div className="w-12 h-12 rounded-lg bg-amber-500/10 dark:bg-amber-400/10 flex items-center justify-center mb-4">
                <Star className="w-6 h-6 text-amber-600 dark:text-amber-400 fill-amber-600 dark:fill-amber-400" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-foreground">For Administrators</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>Manage all users and jobs</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>View platform analytics</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>Moderate content</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>System configuration</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-gradient-to-r from-primary to-accent rounded-lg p-12 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Get Started?</h2>
          <p className="text-white/80 mb-8 max-w-lg mx-auto">
            Discover exclusive career opportunities with VAYRON PERFUMES and join a legacy of excellence in luxury fragrance.
          </p>
          <Link href="/register">
            <Button size="lg" className="bg-white text-primary hover:bg-white/90">
              Sign Up Now
            </Button>
          </Link>
        </div>
      </section>

      {/* Premium Footer */}
      <GlobalFooter />
    </div>
  )
}
