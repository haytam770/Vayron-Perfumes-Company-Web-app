"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { ThemeToggle } from "@/components/theme-toggle"
import { BackButton } from "@/components/ui/back-button"

interface Job {
  id: string
  title: string
  status: "active" | "closed" | "draft"
  applications: number
  views: number
  postedDate: string
  deadline: string
}

import { useDarkMode, getCardStyles, getTextColors } from "@/hooks/use-dark-mode"

export default function JobsPage() {
  const isDarkMode = useDarkMode()
  const cardStyles = getCardStyles(isDarkMode)
  const textColors = getTextColors(isDarkMode)
  const router = useRouter()
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Fetch jobs from API filtered by recruiter email
    const fetchRecruiterJobs = async () => {
      if (typeof window === "undefined") return

      try {
        const recruiterEmail = localStorage.getItem("userEmail")
        console.log("🔍 Recruiter Jobs Page - Fetching jobs for:", recruiterEmail)

        if (!recruiterEmail || recruiterEmail.trim() === "") {
          console.log("❌ No recruiter email found in localStorage")
          setError("Please log in to view your jobs.")
          setLoading(false)
          return
        }

        setLoading(true)
        setError(null)

        // Send recruiterEmail as query parameter
        const normalizedEmail = recruiterEmail.trim().toLowerCase()
        const apiUrl = `/api/jobs?recruiterEmail=${encodeURIComponent(normalizedEmail)}`
        console.log("📤 Fetching from:", apiUrl)

        const response = await fetch(apiUrl, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        })

        const data = await response.json()
        console.log("📥 API Response:", data)

        if (!response.ok) {
          throw new Error(data.error || "Failed to fetch jobs")
        }

        if (data.success && data.jobs) {
          console.log(`✅ Received ${data.jobs.length} jobs for recruiter`)
          console.log("Jobs data:", data.jobs)

          // Deduplicate jobs by ID
          const uniqueJobs = data.jobs.reduce((acc: any[], job: any) => {
            const exists = acc.find((j) => j.id === job.id)
            if (!exists) {
              acc.push(job)
            } else {
              console.warn(`⚠️ Duplicate job found: ${job.id}, skipping...`)
            }
            return acc
          }, [])
          
          console.log(`✅ After deduplication: ${uniqueJobs.length} unique jobs`)

          // Transform database jobs to frontend format
          const formattedJobs: Job[] = uniqueJobs.map((job: any) => ({
            id: job.id,
            title: job.title,
            status: job.status?.toLowerCase() || "active",
            applications: job.applications?.length || 0, // Count applications if included
            views: 0, // Views not tracked in database yet
            postedDate: job.createdAt
              ? new Date(job.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : "Recently",
            deadline: "", // Deadline not in schema, can be added later
          }))

          console.log("✅ Formatted jobs:", formattedJobs)
          setJobs(formattedJobs.reverse()) // Most recent first
        } else {
          console.warn("⚠️ API returned unexpected format:", data)
          setJobs([])
        }
      } catch (err) {
        console.error("❌ Error fetching recruiter jobs:", err)
        setError(err instanceof Error ? err.message : "Failed to load jobs")
        setJobs([])
      } finally {
        setLoading(false)
      }
    }

    fetchRecruiterJobs()
  }, [])

  // Function to refresh jobs list
  const refreshJobs = async () => {
    if (typeof window === "undefined") return

    try {
      const recruiterEmail = localStorage.getItem("userEmail")
      if (!recruiterEmail) return

      const normalizedEmail = recruiterEmail.trim().toLowerCase()
      const apiUrl = `/api/jobs?recruiterEmail=${encodeURIComponent(normalizedEmail)}`

      const response = await fetch(apiUrl, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      })

      const data = await response.json()

      if (data.success && data.jobs) {
        const formattedJobs: Job[] = data.jobs.map((job: any) => ({
          id: job.id,
          title: job.title,
          status: job.status?.toLowerCase() || "active",
          applications: job.applications?.length || 0,
          views: 0,
          postedDate: job.createdAt
            ? new Date(job.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            : "Recently",
          deadline: "",
        }))
        setJobs(formattedJobs.reverse())
      }
    } catch (err) {
      console.error("Error refreshing jobs:", err)
    }
  }


  const statusConfig = {
    active: "bg-green-500 text-white dark:bg-green-600",
    closed: "bg-destructive/20 text-destructive-foreground",
    draft: "bg-muted text-muted-foreground",
  }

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
            <h1 className="text-3xl font-bold" style={{ color: textColors.bold }}>Job Listings</h1>
          </div>
          <p className="ml-11" style={{ color: textColors.secondary }}>Manage all your job postings</p>
        </div>
        <Link href="/recruiter/jobs/new">
          <Button className="bg-gradient-to-r from-indigo-600 to-indigo-500 text-white hover:from-indigo-700 hover:to-indigo-600 shadow-md hover:shadow-lg transition-all">+ Post New Job</Button>
        </Link>
      </div>

      {/* Jobs List - Floating Cards */}
      {loading ? (
        <Card className="p-12 text-center border-2 border-emerald-200/60 dark:border-emerald-700/50 bg-gradient-to-br from-emerald-50 via-white to-teal-50/50 dark:from-emerald-950/30 dark:via-gray-900/50 dark:to-teal-950/20" style={{
          ...cardStyles,
          backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'transparent',
        }}>
          <p style={{ color: textColors.secondary }}>Loading your jobs...</p>
        </Card>
      ) : error ? (
        <Card className="p-12 text-center border-2 border-emerald-200/60 dark:border-emerald-700/50 bg-gradient-to-br from-emerald-50 via-white to-teal-50/50 dark:from-emerald-950/30 dark:via-gray-900/50 dark:to-teal-950/20" style={{
          ...cardStyles,
          backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'transparent',
        }}>
          <p className="mb-4 text-red-500 dark:text-red-400">Error: {error}</p>
          <Button
            onClick={() => window.location.reload()}
            className="bg-gradient-to-r from-indigo-600 to-indigo-500 text-white hover:from-indigo-700 hover:to-indigo-600"
          >
            Retry
          </Button>
        </Card>
      ) : jobs.length > 0 ? (
        <div className="space-y-6">
          {jobs.map((job, index) => {
            return (
            <Card 
              key={job.id} 
              className="p-6 hover:scale-[1.01] transition-all duration-300 animate-fade-in border-2 border-emerald-200/60 dark:border-emerald-700/50 bg-gradient-to-br from-emerald-50 via-white to-teal-50/50 dark:from-emerald-950/30 dark:via-gray-900/50 dark:to-teal-950/20"
              style={{
                ...cardStyles,
                backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'transparent',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = isDarkMode ? '0 12px 40px 0 rgba(0, 0, 0, 0.5)' : '0 12px 40px 0 rgba(0, 0, 0, 0.08)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = isDarkMode ? '0 8px 32px 0 rgba(0, 0, 0, 0.3)' : '0 8px 32px 0 rgba(0, 0, 0, 0.05)'
              }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold" style={{ color: textColors.bold }}>{job.title}</h3>
                    <Badge className={`${statusConfig[job.status]} border-0`}>
                      {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                    </Badge>
                  </div>
                  <p className="text-sm" style={{ color: textColors.secondary }}>Posted {job.postedDate}</p>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4 mb-4 pb-4 border-b border-border">
                <div>
                  <p className="text-xs" style={{ color: textColors.secondary }}>Applications</p>
                  <p className="text-2xl font-bold" style={{ color: textColors.bold }}>{job.applications}</p>
                </div>
                <div>
                  <p className="text-xs" style={{ color: textColors.secondary }}>Views</p>
                  <p className="text-2xl font-bold" style={{ color: textColors.bold }}>{job.views}</p>
                </div>
                <div>
                  {job.deadline && (
                    <>
                      <p className="text-xs" style={{ color: textColors.secondary }}>Deadline</p>
                      <p className="text-sm font-semibold" style={{ color: textColors.bold }}>{job.deadline}</p>
                    </>
                  )}
                </div>
                <div>
                  <p className="text-xs" style={{ color: textColors.secondary }}>Status</p>
                  <p className="text-sm font-semibold" style={{ color: textColors.bold }}>{job.status}</p>
                </div>
              </div>

              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-md hover:shadow-lg transition-all"
                  onClick={() => router.push(`/recruiter/applications?jobId=${job.id}`)}
                >
                  View Applications
                </Button>
                <Button 
                  size="sm" 
                  className="bg-gradient-to-r from-amber-600 to-orange-600 text-white hover:from-amber-700 hover:to-orange-700 shadow-md hover:shadow-lg transition-all"
                  onClick={() => router.push(`/recruiter/jobs/edit/${job.id}`)}
                >
                  Edit Job
                </Button>
                {job.status === "closed" && (
                  <Badge className="bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/30 px-3 py-1">
                    Job Closed by Admin
                  </Badge>
                )}
              </div>
            </Card>
            )
          })}
        </div>
      ) : (
        <Card 
          className="p-12 text-center"
          style={cardStyles}
        >
          <p className="mb-4" style={{ color: textColors.secondary }}>You haven't posted any jobs yet.</p>
          <Link href="/recruiter/jobs/new">
            <Button className="bg-gradient-to-r from-indigo-600 to-indigo-500 text-white hover:from-indigo-700 hover:to-indigo-600 shadow-md hover:shadow-lg transition-all">
              Post Your First Job
            </Button>
          </Link>
        </Card>
      )}
    </div>
  )
}
