"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ThemeToggle } from "@/components/theme-toggle"
import { BackButton } from "@/components/ui/back-button"
import { useDarkMode, getCardStyles, getTextColors } from "@/hooks/use-dark-mode"

interface Recruiter {
  email: string
  name: string
  userType: string
  registeredDate?: string
  candidatesHandled?: number
  jobsPosted?: number
}

export default function RecruitersPage() {
  const isDarkMode = useDarkMode()
  const cardStyles = getCardStyles(isDarkMode)
  const textColors = getTextColors(isDarkMode)
  const [recruiters, setRecruiters] = useState<Recruiter[]>([])

  useEffect(() => {
    loadRecruiters()
    
    // Auto-refresh every 5 seconds to sync with other admins
    const interval = setInterval(() => {
      console.log("🔄 Auto-refreshing recruiters (admin sync)...")
      loadRecruiters()
    }, 5000)
    
    // Also refresh when page becomes visible
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        console.log("👁️ Page visible, refreshing recruiters...")
        loadRecruiters()
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  const loadRecruiters = async () => {
    try {
      console.log("🔍 Fetching recruiters from API...")
      const response = await fetch(`/api/admin/recruiters?_t=${Date.now()}`, {
        cache: "no-store",
      })
      const data = await response.json()
      console.log("📥 Recruiters API Response:", data)

      if (response.ok && data.success && data.recruiters) {
        setRecruiters(data.recruiters)
        console.log(`✅ Loaded ${data.recruiters.length} recruiters`)
      } else {
        console.warn("⚠️ Failed to fetch recruiters")
        setRecruiters([])
      }
    } catch (err) {
      console.error("❌ Error fetching recruiters:", err)
      setRecruiters([])
    }
  }


  return (
    <div className="min-h-screen p-8 relative">
      {/* Dark Mode Toggle */}
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <BackButton />
              <h1 className="text-4xl font-serif" style={{ fontFamily: "'Playfair Display', serif", color: textColors.bold }}>
                Recruiter Management
              </h1>
            </div>
            <p className="ml-11" style={{ color: textColors.secondary }}>Manage recruiters and monitor their activity</p>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          <Card className="p-6" style={cardStyles}>
            <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: textColors.secondary }}>Total Recruiters</p>
            <p className="text-4xl font-bold" style={{ color: '#d97706' }}>
              {recruiters.length}
            </p>
          </Card>
          <Card className="p-6" style={cardStyles}>
            <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: textColors.secondary }}>Total Jobs Posted</p>
            <p className="text-4xl font-bold" style={{ color: '#d97706' }}>
              {recruiters.reduce((sum, r) => sum + (r.jobsPosted || 0), 0)}
            </p>
          </Card>
          <Card className="p-6" style={cardStyles}>
            <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: textColors.secondary }}>Total Candidates Handled</p>
            <p className="text-4xl font-bold" style={{ color: '#d97706' }}>
              {recruiters.reduce((sum, r) => sum + (r.candidatesHandled || 0), 0)}
            </p>
          </Card>
        </div>

        {/* Recruiters List */}
        <div className="space-y-4">
          {recruiters.length > 0 ? (
            recruiters.map((recruiter, index) => {
              // Premium color gradients for each recruiter card
              const colorSchemes = [
                { border: 'border-2 border-emerald-200/60 dark:border-emerald-700/50', gradient: 'bg-gradient-to-br from-emerald-50 via-white to-teal-50/50 dark:from-emerald-950/30 dark:via-gray-900/50 dark:to-teal-950/20' },
                { border: 'border-2 border-amber-200/60 dark:border-amber-700/50', gradient: 'bg-gradient-to-br from-amber-50 via-white to-orange-50/50 dark:from-amber-950/30 dark:via-gray-900/50 dark:to-orange-950/20' },
                { border: 'border-2 border-blue-200/60 dark:border-blue-700/50', gradient: 'bg-gradient-to-br from-blue-50 via-white to-cyan-50/50 dark:from-blue-950/30 dark:via-gray-900/50 dark:to-cyan-950/20' },
                { border: 'border-2 border-purple-200/60 dark:border-purple-700/50', gradient: 'bg-gradient-to-br from-purple-50 via-white to-pink-50/50 dark:from-purple-950/30 dark:via-gray-900/50 dark:to-pink-950/20' },
                { border: 'border-2 border-rose-200/60 dark:border-rose-700/50', gradient: 'bg-gradient-to-br from-rose-50 via-white to-red-50/50 dark:from-rose-950/30 dark:via-gray-900/50 dark:to-red-950/20' },
              ]
              const colors = colorSchemes[index % colorSchemes.length]
              
              return (
                <Card 
                  key={recruiter.email} 
                  className={`p-6 transition-all duration-300 ${colors.border} ${colors.gradient}`}
                  style={{
                    ...cardStyles,
                    backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'transparent',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = isDarkMode ? '0 12px 40px 0 rgba(0, 0, 0, 0.5)' : '0 12px 40px 0 rgba(0, 0, 0, 0.08)'
                    e.currentTarget.style.transform = 'translateY(-2px)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = isDarkMode ? '0 8px 32px 0 rgba(0, 0, 0, 0.3)' : '0 8px 32px 0 rgba(0, 0, 0, 0.05)'
                    e.currentTarget.style.transform = 'translateY(0)'
                  }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold" style={{ color: textColors.bold }}>{recruiter.name || "Unknown"}</h3>
                        <Badge 
                          className="border"
                          style={{
                            borderColor: isDarkMode ? 'rgba(217, 119, 6, 0.5)' : '#fde68a',
                            backgroundColor: isDarkMode ? 'rgba(217, 119, 6, 0.2)' : '#fef3c7',
                            color: isDarkMode ? '#fbbf24' : '#92400e'
                          }}
                        >
                          Recruiter
                        </Badge>
                      </div>
                      <p className="text-sm mb-1" style={{ color: textColors.secondary }}>📧 {recruiter.email}</p>
                      {recruiter.registeredDate && (
                        <p className="text-xs" style={{ color: textColors.secondary }}>Registered: {recruiter.registeredDate}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4 pb-4 border-b" style={{ borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)' }}>
                    <div>
                      <p className="text-xs mb-1" style={{ color: textColors.secondary }}>Jobs Posted</p>
                      <p className="text-2xl font-bold" style={{ color: textColors.bold }}>
                        {recruiter.jobsPosted || 0}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs mb-1" style={{ color: textColors.secondary }}>Candidates Handled</p>
                      <p className="text-2xl font-bold" style={{ color: textColors.bold }}>
                        {recruiter.candidatesHandled || 0}
                      </p>
                    </div>
                  </div>

                </Card>
              )
            })
          ) : (
            <Card className="p-8 text-center" style={cardStyles}>
              <p style={{ color: textColors.secondary }}>No recruiters found</p>
            </Card>
          )}
        </div>
      </div>

    </div>
  )
}

