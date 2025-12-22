"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ThemeToggle } from "@/components/theme-toggle"
import { BackButton } from "@/components/ui/back-button"
import { useDarkMode, getCardStyles, getTextColors } from "@/hooks/use-dark-mode"

interface Application {
  id: string
  candidate: string
  position: string
  company: string
  status: string
  date: string
}

export default function ApplicationsPage() {
  const isDarkMode = useDarkMode()
  const cardStyles = getCardStyles(isDarkMode)
  const textColors = getTextColors(isDarkMode)
  const [applications, setApplications] = useState<Application[]>([])
  const [stats, setStats] = useState({ accepted: 0, pending: 0, rejected: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        console.log("🔍 Fetching applications from API...")
        const response = await fetch(`/api/admin/applications?_t=${Date.now()}`, {
          cache: "no-store",
        })
        const data = await response.json()
        console.log("📥 Applications API Response:", data)

        if (response.ok && data.success) {
          if (data.applications) {
            setApplications(data.applications)
          }
          if (data.stats) {
            setStats(data.stats)
          }
          console.log("✅ Applications loaded")
        } else {
          console.warn("⚠️ Failed to fetch applications")
        }
      } catch (err) {
        console.error("❌ Error fetching applications:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchApplications()
    
    // Auto-refresh every 5 seconds to sync with other admins
    const interval = setInterval(() => {
      console.log("🔄 Auto-refreshing applications (admin sync)...")
      fetchApplications()
    }, 5000)
    
    // Also refresh when page becomes visible
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        console.log("👁️ Page visible, refreshing applications...")
        fetchApplications()
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  const statusConfig = {
    offer: "bg-green-500/90 text-white border-2 border-green-600 font-semibold",
    accepted: "bg-green-500/90 text-white border-2 border-green-600 font-semibold",
    submitted: "bg-blue-500/20 text-blue-200",
    reviewing: "bg-blue-500/20 text-blue-200",
    pending: "bg-blue-500/20 text-blue-200",
    rejected: "bg-red-500/90 text-white border-2 border-red-600 font-semibold",
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-8 relative">
      {/* Dark Mode Toggle */}
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>
      <div className="max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <BackButton />
            <h1 className="text-3xl font-bold">Platform Applications</h1>
          </div>
          <p className="text-muted-foreground ml-11">Monitor all platform applications across all jobs</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <Card className="border border-border bg-card p-6 text-center" style={cardStyles}>
            <p className="text-2xl font-bold text-green-400">{stats.accepted}</p>
            <p className="text-sm" style={{ color: textColors.secondary }}>Accepted</p>
          </Card>
          <Card className="border border-border bg-card p-6 text-center" style={cardStyles}>
            <p className="text-2xl font-bold text-blue-400">{stats.pending}</p>
            <p className="text-sm" style={{ color: textColors.secondary }}>Pending</p>
          </Card>
          <Card className="border border-border bg-card p-6 text-center" style={cardStyles}>
            <p className="text-2xl font-bold text-destructive">{stats.rejected}</p>
            <p className="text-sm" style={{ color: textColors.secondary }}>Rejected</p>
          </Card>
        </div>

        {/* Applications */}
        {loading ? (
          <div className="text-center p-8" style={{ color: textColors.secondary }}>
            Loading applications...
          </div>
        ) : applications.length > 0 ? (
          <div className="space-y-3">
            {applications.map((app) => (
            <Card key={app.id} className="border border-border bg-card p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold">{app.candidate}</h3>
                  <p className="text-sm text-muted-foreground">
                    {app.position} at {app.company}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <p className="text-sm text-muted-foreground">{app.date}</p>
                  <Badge className={`${statusConfig[app.status as keyof typeof statusConfig]} px-3 py-1.5 text-sm shadow-md border-2`}>
                    {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                  </Badge>
                  <Button size="sm" variant="outline" className="border-border bg-transparent">
                    View
                  </Button>
                </div>
              </div>
            </Card>
            ))}
          </div>
        ) : (
          <div className="text-center p-8" style={{ color: textColors.secondary }}>
            No applications found
          </div>
        )}
      </div>
    </div>
  )
}
