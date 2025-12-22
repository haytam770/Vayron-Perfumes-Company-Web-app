"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { BackButton } from "@/components/ui/back-button"
import { Mail, Target, CheckCircle2, XCircle, Briefcase } from "lucide-react"
import { useDarkMode, getCardStyles, getTextColors } from "@/hooks/use-dark-mode"

export default function AdminDashboard() {
  const isDarkMode = useDarkMode()
  const cardStyles = getCardStyles(isDarkMode)
  const textColors = getTextColors(isDarkMode)
  const [stats, setStats] = useState({
    totalApplications: 0,
    totalInterviews: 0,
    selectedCandidates: 0,
    rejectedCandidates: 0,
    activeJobs: 0,
  })

  useEffect(() => {
    const fetchStats = async () => {
      try {
        console.log("🔍 Fetching admin stats from API...")
        const response = await fetch(`/api/admin/stats?_t=${Date.now()}`, {
          cache: "no-store",
        })
        const data = await response.json()
        console.log("📥 Admin Stats API Response:", data)

        if (response.ok && data.success && data.stats) {
          setStats(data.stats)
          console.log("✅ Admin stats loaded:", data.stats)
        } else {
          console.warn("⚠️ Failed to fetch admin stats")
        }
      } catch (err) {
        console.error("❌ Error fetching admin stats:", err)
      }
    }

    fetchStats()
    
    // Auto-refresh every 5 seconds to sync with other admins
    const interval = setInterval(() => {
      console.log("🔄 Auto-refreshing admin stats (admin sync)...")
      fetchStats()
    }, 5000)
    
    // Also refresh when page becomes visible
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        console.log("👁️ Page visible, refreshing stats...")
        fetchStats()
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  const statCards = [
    { 
      label: "Total Applications", 
      value: stats.totalApplications, 
      icon: Mail, 
      color: "from-amber-500/20 to-amber-600/20",
      borderColor: "border-amber-300/50 dark:border-amber-700/50"
    },
    { 
      label: "Interviews", 
      value: stats.totalInterviews, 
      icon: Target, 
      color: "from-amber-500/20 to-amber-600/20",
      borderColor: "border-amber-300/50 dark:border-amber-700/50"
    },
    { 
      label: "Selected Candidates", 
      value: stats.selectedCandidates, 
      icon: CheckCircle2, 
      color: "from-green-500/20 to-green-600/20",
      borderColor: "border-green-300/50 dark:border-green-700/50"
    },
    { 
      label: "Rejected Candidates", 
      value: stats.rejectedCandidates, 
      icon: XCircle, 
      color: "from-red-500/20 to-red-600/20",
      borderColor: "border-red-300/50 dark:border-red-700/50"
    },
    { 
      label: "Active Job Posts", 
      value: stats.activeJobs, 
      icon: Briefcase, 
      color: "from-amber-500/20 to-amber-600/20",
      borderColor: "border-amber-300/50 dark:border-amber-700/50"
    },
  ]

  return (
    <div className="min-h-screen p-8 relative">
      {/* Dark Mode Toggle */}
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <BackButton />
          <h1 className="text-4xl font-serif" style={{ fontFamily: "'Playfair Display', serif", color: textColors.bold }}>
            Admin Dashboard
          </h1>
        </div>
        <p className="ml-11" style={{ color: textColors.secondary }}>Monitor system activity and hiring metrics</p>
      </div>

      {/* Key Stats - Light Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {statCards.map((stat, idx) => {
          const IconComponent = stat.icon
          return (
            <Card 
              key={idx} 
              className="p-6 transition-all duration-300 hover:scale-105"
              style={cardStyles}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = isDarkMode ? '0 12px 40px 0 rgba(0, 0, 0, 0.5)' : '0 12px 40px 0 rgba(0, 0, 0, 0.08)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = isDarkMode ? '0 8px 32px 0 rgba(0, 0, 0, 0.3)' : '0 8px 32px 0 rgba(0, 0, 0, 0.05)'
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <div 
                  className="w-14 h-14 rounded-md border flex items-center justify-center shadow-sm"
                  style={{
                    backgroundColor: isDarkMode ? 'rgba(217, 119, 6, 0.2)' : '#fef3c7',
                    borderColor: isDarkMode ? 'rgba(217, 119, 6, 0.5)' : '#fde68a',
                  }}
                >
                  <IconComponent 
                    className="w-6 h-6" 
                    style={{ color: isDarkMode ? '#fbbf24' : '#d97706' }}
                  />
                </div>
              </div>
              <p className="text-sm mb-2 font-medium" style={{ color: textColors.secondary }}>{stat.label}</p>
              <p className="text-4xl font-bold" style={{ color: textColors.bold }}>
                {stat.value}
              </p>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
