"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ThemeToggle } from "@/components/theme-toggle"
import { BackButton } from "@/components/ui/back-button"
import { Briefcase, Mail, Star, Phone } from "lucide-react"

interface Application {
  id: string
  jobId: string
  jobTitle: string
  fullName?: string
  candidateName?: string
  status: "new" | "applied" | "rejected"
  appliedDate: string
  recruiterEmail?: string
}

interface Job {
  id: string
  title: string
  recruiterEmail?: string
  status?: string
}

interface Interview {
  id: string
  candidateId: string
  candidateName?: string
  jobTitle?: string
  date?: string
  time?: string
  type?: "online" | "in-person"
  location?: string
  status: "scheduled" | "completed"
  createdAt?: string
  notes?: string
  outcome?: "rejected" | "hired" | null
  rating?: number
}

import { useDarkMode, getCardStyles, getTextColors } from "@/hooks/use-dark-mode"

export default function RecruiterDashboard() {
  const isDarkMode = useDarkMode()
  const cardStyles = getCardStyles(isDarkMode)
  const textColors = getTextColors(isDarkMode)
  const [stats, setStats] = useState([
    { label: "Active Jobs", value: "0", icon: Briefcase, color: "bg-primary/10" },
    { label: "Applications", value: "0", icon: Mail, color: "bg-accent/10" },
    { label: "Interviews", value: "0", icon: Phone, color: "bg-blue-500/10" },
    { label: "Completed Interviews", value: "0", icon: Star, color: "bg-green-500/10" },
  ])
  const [recentApplications, setRecentApplications] = useState<Application[]>([])
  const [recentJobs, setRecentJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fetch data from API instead of localStorage
    const fetchDashboardData = async () => {
      if (typeof window === "undefined") return

      try {
        setLoading(true)
        const recruiterEmail = localStorage.getItem("userEmail")
        
        if (!recruiterEmail) {
          console.log("❌ No recruiter email found")
          setLoading(false)
          return
        }

        const normalizedEmail = recruiterEmail.trim().toLowerCase()
        console.log("🔍 Recruiter Dashboard - Fetching data for:", normalizedEmail)

        // Fetch jobs, applications, and interviews in parallel
        const jobsUrl = `/api/jobs?recruiterEmail=${encodeURIComponent(normalizedEmail)}`
        const applicationsUrl = `/api/applications?recruiterEmail=${encodeURIComponent(normalizedEmail)}`
        const interviewsUrl = `/api/interviews?recruiterEmail=${encodeURIComponent(normalizedEmail)}`

        console.log("📤 Fetching jobs from:", jobsUrl)
        console.log("📤 Fetching applications from:", applicationsUrl)
        console.log("📤 Fetching interviews from:", interviewsUrl)

        const [jobsResponse, applicationsResponse, interviewsResponse] = await Promise.all([
          fetch(jobsUrl, { method: "GET", headers: { "Content-Type": "application/json" } }),
          fetch(applicationsUrl, { method: "GET", headers: { "Content-Type": "application/json" } }),
          fetch(interviewsUrl, { method: "GET", headers: { "Content-Type": "application/json" } }).catch(err => {
            console.warn("⚠️ Failed to fetch interviews:", err)
            return { ok: false, json: async () => ({ success: true, interviews: [] }) }
          }),
        ])

        const [jobsData, applicationsData, interviewsData] = await Promise.all([
          jobsResponse.json(),
          applicationsResponse.json(),
          interviewsResponse.json(),
        ])

        console.log("📥 Jobs API Response:", jobsData)
        console.log("📥 Applications API Response:", applicationsData)
        console.log("📥 Interviews API Response:", interviewsData)

        if (!jobsResponse.ok || !applicationsResponse.ok) {
          throw new Error(jobsData.error || applicationsData.error || "Failed to fetch dashboard data")
        }

        const recruiterJobs: Job[] = jobsData.success && jobsData.jobs ? jobsData.jobs : []
        const recruiterApplications: Application[] = applicationsData.success && applicationsData.applications ? applicationsData.applications : []
        
        // Deduplicate interviews by ID
        const allInterviews = interviewsData.success && interviewsData.interviews ? interviewsData.interviews : []
        const recruiterInterviews: Interview[] = allInterviews.reduce((acc: Interview[], interview: Interview) => {
          const exists = acc.find((i) => i.id === interview.id)
          if (!exists) {
            acc.push(interview)
          } else {
            console.warn(`⚠️ Duplicate interview found in dashboard: ${interview.id}, skipping...`)
          }
          return acc
        }, [])

        console.log(`✅ Found ${recruiterJobs.length} jobs, ${recruiterApplications.length} applications, and ${recruiterInterviews.length} interviews`)

        // Filter active jobs
        const activeJobs = recruiterJobs.filter((job: any) => 
          (job.status || "ACTIVE").toUpperCase() === "ACTIVE"
        )

        // Count all applications (not just new ones)
        const totalApplications = recruiterApplications.length

        // Filter interviews by status - API returns lowercase status
        const scheduledInterviews = recruiterInterviews.filter((interview: any) => {
          const status = (interview.status || "").toLowerCase()
          return status === "scheduled"
        })
        const completedInterviews = recruiterInterviews.filter((interview: any) => {
          const status = (interview.status || "").toLowerCase()
          return status === "completed"
        })
        
        // Total interviews count (all interviews)
        const totalInterviews = recruiterInterviews.length
        
        console.log(`📊 Interview stats: ${scheduledInterviews.length} scheduled, ${completedInterviews.length} completed out of ${totalInterviews} total`)

        // Update stats
        setStats([
          { label: "Active Jobs", value: activeJobs.length.toString(), icon: Briefcase, color: "bg-primary/10" },
          { label: "Applications", value: totalApplications.toString(), icon: Mail, color: "bg-accent/10" },
          { label: "Interviews", value: totalInterviews.toString(), icon: Phone, color: "bg-blue-500/10" },
          { label: "Completed Interviews", value: completedInterviews.length.toString(), icon: Star, color: "bg-green-500/10" },
        ])

        // Get recent applications (last 3, sorted by date)
        const sortedApplications = [...recruiterApplications]
          .map((app: any) => ({
            ...app,
            appliedDate: app.appliedDate || app.submittedAt || new Date().toISOString(),
            status: app.status === "submitted" ? "new" : app.status,
          }))
          .sort((a, b) => {
            const dateA = new Date(a.appliedDate || 0).getTime()
            const dateB = new Date(b.appliedDate || 0).getTime()
            return dateB - dateA
          })
          .slice(0, 3)
        
        setRecentApplications(sortedApplications)

        // Get recent jobs with application counts
        const jobsWithCounts = recruiterJobs
          .map((job: any) => {
            const jobApplications = recruiterApplications.filter((app: Application) => app.jobId === job.id)
            return {
              id: job.id,
              title: job.title,
              status: job.status,
              applications: jobApplications.length,
              views: 0, // We don't track views currently
            }
          })
          .sort((a, b) => b.applications - a.applications)
          .slice(0, 3)
        
        setRecentJobs(jobsWithCounts)

        console.log("✅ Dashboard data loaded successfully")
      } catch (err) {
        console.error("❌ Error fetching dashboard data:", err)
        // Keep default stats (all zeros) on error
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  return (
    <div className="min-h-screen bg-transparent text-foreground p-8 relative">
      {/* Dark Mode Toggle */}
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>
      {/* Header - Sits directly on background */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <BackButton />
            <h1 className="text-3xl font-bold" style={{ color: textColors.bold }}>Welcome Back, Recruiter!</h1>
          </div>
          <p className="ml-11" style={{ color: textColors.secondary }}>Here's your hiring overview</p>
        </div>
        <Link href="/recruiter/jobs/new">
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">+ Post New Job</Button>
        </Link>
      </div>

      {/* Stats Grid - Floating Cards */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {stats.map((stat, idx) => {
          const IconComponent = stat.icon
          return (
            <Card 
              key={idx} 
              className="p-6 border-2 border-emerald-200/60 dark:border-emerald-700/50 bg-gradient-to-br from-emerald-50 via-white to-teal-50/50 dark:from-emerald-950/30 dark:via-gray-900/50 dark:to-teal-950/20"
              style={{
                ...cardStyles,
                backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'transparent',
              }}
            >
            <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-lg ${stat.color} flex items-center justify-center`}>
                  <IconComponent className="w-6 h-6 text-foreground" />
              </div>
            </div>
              <p className="text-sm mb-1" style={{ color: textColors.secondary }}>{stat.label}</p>
              <p className="text-3xl font-bold" style={{ color: textColors.bold }}>
                {loading ? "..." : stat.value}
              </p>
          </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-2 gap-8">
        {/* Recent Applications - Floating Card */}
        <Card 
          className="p-6 border-2 border-emerald-200/60 dark:border-emerald-700/50 bg-gradient-to-br from-emerald-50 via-white to-teal-50/50 dark:from-emerald-950/30 dark:via-gray-900/50 dark:to-teal-950/20"
          style={{
            ...cardStyles,
            backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'transparent',
          }}
        >
          <h3 className="text-lg font-semibold mb-6" style={{ color: textColors.bold }}>Recent Applications</h3>
          <div className="space-y-4">
            {recentApplications.length > 0 ? (
              recentApplications.map((app, index) => {
                const candidateName = app.fullName || app.candidateName || "Unknown"
                const position = app.jobTitle || "Unknown Position"
                const normalizedStatus = app.status === "applied" ? "new" : app.status
                
                // Format date
                let dateDisplay = app.appliedDate || "Recently"
                try {
                  // Handle both ISO strings and formatted dates
                  let date: Date
                  if (app.submittedAt) {
                    date = new Date(app.submittedAt)
                  } else if (app.appliedDate) {
                    // Try parsing the appliedDate string
                    date = new Date(app.appliedDate)
                  } else {
                    date = new Date()
                  }
                  
                  if (!isNaN(date.getTime())) {
                    const now = new Date()
                    const diffMs = now.getTime() - date.getTime()
                    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
                    const diffDays = Math.floor(diffHours / 24)
                    
                    if (diffHours < 1) {
                      dateDisplay = "Just now"
                    } else if (diffHours < 24) {
                      dateDisplay = `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`
                    } else if (diffDays === 1) {
                      dateDisplay = "1 day ago"
                    } else {
                      dateDisplay = `${diffDays} days ago`
                    }
                  }
                } catch (e) {
                  // Keep original dateDisplay or use "Recently"
                  dateDisplay = app.appliedDate || "Recently"
                }

                // Premium color schemes for status indicators
                const statusColors: Record<string, { from: string, to: string, border: string }> = {
                  new: { from: 'from-emerald-500', to: 'to-teal-500', border: 'border-emerald-500/30' },
                  rejected: { from: 'from-red-500', to: 'to-rose-500', border: 'border-red-500/30' },
                  hired: { from: 'from-emerald-500', to: 'to-teal-500', border: 'border-emerald-500/30' },
                }
                
                const defaultColors = { from: 'from-gray-500', to: 'to-slate-500', border: 'border-gray-500/30' }
                const colors = statusColors[normalizedStatus] || defaultColors

                return (
                  <div 
                    key={app.id} 
                    className={`p-4 rounded-lg border-2 transition-all hover:shadow-lg ${colors.border}`}
                    style={{
                      backgroundColor: isDarkMode ? 'rgba(0, 0, 0, 0.3)' : 'rgba(255, 255, 255, 0.6)',
                    }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-base mb-1" style={{ color: textColors.bold }}>{candidateName}</p>
                        <p className="text-sm font-medium mb-1" style={{ color: textColors.secondary }}>{position}</p>
                        <p className="text-xs" style={{ color: textColors.secondary }}>{dateDisplay}</p>
                </div>
                <div
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border shrink-0 bg-gradient-to-r ${colors.from} ${colors.to} ${colors.border} text-white`}
                      >
                        {normalizedStatus.charAt(0).toUpperCase() + normalizedStatus.slice(1)}
                      </div>
                </div>
              </div>
                )
              })
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">No applications yet</p>
            )}
          </div>
          <Link href="/recruiter/applications" className="block mt-4">
            <Button variant="outline" className="w-full border-border bg-transparent">
              View All Applications
            </Button>
          </Link>
        </Card>

        {/* Top Jobs - Floating Card */}
        <Card 
          className="p-6 border-2 border-emerald-200/60 dark:border-emerald-700/50 bg-gradient-to-br from-emerald-50 via-white to-teal-50/50 dark:from-emerald-950/30 dark:via-gray-900/50 dark:to-teal-950/20"
          style={{
            ...cardStyles,
            backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'transparent',
          }}
        >
          <h3 className="text-lg font-semibold mb-6" style={{ color: textColors.bold }}>Top Performing Jobs</h3>
          <div className="space-y-4">
            {recentJobs.length > 0 ? (
              recentJobs.map((job: any, index: number) => {
                // Premium color gradients for each job
                const colorSchemes = [
                  { from: 'from-emerald-500', to: 'to-teal-500', border: 'border-emerald-500/30' },
                  { from: 'from-amber-500', to: 'to-orange-500', border: 'border-amber-500/30' },
                  { from: 'from-blue-500', to: 'to-cyan-500', border: 'border-blue-500/30' },
                ]
                const colors = colorSchemes[index % colorSchemes.length]
                
                return (
                  <div 
                    key={job.id} 
                    className={`p-4 rounded-lg border-2 transition-all hover:shadow-lg ${colors.border}`}
                    style={{
                      backgroundColor: isDarkMode ? 'rgba(0, 0, 0, 0.3)' : 'rgba(255, 255, 255, 0.6)',
                    }}
                  >
                    <p className="font-semibold mb-3 text-base" style={{ color: textColors.bold }}>{job.title}</p>
                    
                <div className="flex gap-6 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium" style={{ color: textColors.secondary }}>
                          Applications:
                        </span>
                        <span className={`text-sm font-bold bg-gradient-to-r ${colors.from} ${colors.to} bg-clip-text text-transparent`}>
                          {job.applications || 0}
                        </span>
                      </div>
                      {job.views > 0 && (
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium" style={{ color: textColors.secondary }}>
                            Views:
                  </span>
                          <span className={`text-sm font-bold bg-gradient-to-r ${colors.from} ${colors.to} bg-clip-text text-transparent opacity-80`}>
                            {job.views}
                  </span>
                        </div>
                      )}
                </div>
              </div>
                )
              })
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">No jobs posted yet</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
