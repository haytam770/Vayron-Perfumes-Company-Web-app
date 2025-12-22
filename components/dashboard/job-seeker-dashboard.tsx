"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

interface Job {
  id: string
  title: string
  company: string
  recruiterName?: string
  location: string
  salary: string
  type: string
  description?: string
  requirements?: string[]
  roleOverview?: string
  responsibilities?: string[]
  qualifications?: string[]
  whyJoin?: string
  hasApplied?: boolean
  applicationStatus?: string
  applicationDate?: string
  status?: "active" | "closed" | "draft"
}

import { useDarkMode, getCardStyles, getTextColors } from "@/hooks/use-dark-mode"

export function JobSeekerDashboard() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<"available" | "applied">("available")
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)
  const [userApplications, setUserApplications] = useState<any[]>([])
  const isDarkMode = useDarkMode()
  const cardStyles = getCardStyles(isDarkMode)
  const textColors = getTextColors(isDarkMode)
  const [availableJobs, setAvailableJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Fetch jobs from API instead of localStorage
    const fetchJobsAndApplications = async () => {
      if (typeof window === "undefined") return

      try {
        setLoading(true)
        const userEmail = localStorage.getItem("userEmail") || "haytam@gmail.com"
        // OOP inheritance verification: ensure instance is a JobSeekerUser
        try {
          const { getUserInstance } = await import("@/lib/client/user-instance")
          const userInstance = getUserInstance()
          const isJobSeeker =
            userInstance && userInstance.constructor && userInstance.constructor.name === "JobSeekerUser"
          console.log("OOP Check:", userInstance, "is JobSeekerUser:", isJobSeeker)
        } catch (e) {
          console.warn("OOP Check failed to run:", e)
        }

        console.log("🔍 Job Seeker Dashboard - Fetching jobs and applications from API...")
        console.log("User email:", userEmail)

        const normalizedEmail = userEmail.trim().toLowerCase()

        // Fetch jobs and applications in parallel
        console.log("📤 Fetching jobs from /api/jobs...")
        const jobsResponse = await fetch("/api/jobs", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        })

        console.log("📤 Fetching applications from /api/applications...")
        const applicationsUrl = `/api/applications?userEmail=${encodeURIComponent(normalizedEmail)}`
        const applicationsResponse = await fetch(applicationsUrl, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        })

        // Wait for both responses
        const [jobsData, applicationsData] = await Promise.all([
          jobsResponse.json(),
          applicationsResponse.json(),
        ])

        console.log("📥 Jobs API Response:", jobsData)
        console.log("📥 Applications API Response:", applicationsData)

        if (!jobsResponse.ok) {
          throw new Error(jobsData.error || "Failed to fetch jobs")
        }

        // Process applications
        let userApps: any[] = []
        if (applicationsResponse.ok && applicationsData.success && applicationsData.applications) {
          userApps = applicationsData.applications
          console.log(`✅ Received ${userApps.length} applications from API`)
          console.log("Applications jobIds:", userApps.map((app: any) => app.jobId))
        } else {
          console.warn("⚠️ Could not fetch applications from API:", applicationsData.error || "Unknown error")
          userApps = []
        }

        setUserApplications(userApps)

        if (jobsData.success && jobsData.jobs) {
          console.log(`✅ Received ${jobsData.jobs.length} jobs from API`)

          // Deduplicate by job ID first (in case API returns duplicates)
          const jobMap = new Map<string, any>()
          jobsData.jobs.forEach((job: any) => {
            if (job.id && !jobMap.has(job.id)) {
              jobMap.set(job.id, job)
            }
          })

          const uniqueJobs = Array.from(jobMap.values())
          console.log(`✅ After deduplication: ${uniqueJobs.length} unique jobs`)

          // Transform database jobs to frontend format
          const formattedJobs: Job[] = uniqueJobs.map((job: any) => {
            // Format salary
            let salaryStr = "Not specified"
            if (job.salaryMin && job.salaryMax) {
              if (job.salaryMin === job.salaryMax) {
                salaryStr = `$${job.salaryMin.toLocaleString()}/month`
              } else {
                salaryStr = `$${job.salaryMin.toLocaleString()} - $${job.salaryMax.toLocaleString()}/month`
              }
            } else if (job.salaryMin) {
              salaryStr = `$${job.salaryMin.toLocaleString()}/month+`
            }

            // Parse requirements
            let requirements: string[] = []
            if (job.requirements) {
              if (typeof job.requirements === "string") {
                requirements = job.requirements
                  .split("\n")
                  .filter((r: string) => r.trim())
              } else if (Array.isArray(job.requirements)) {
                requirements = job.requirements
              }
            }

            const application = userApps.find((app: any) => {
              const matches = app.jobId === job.id
              if (matches) {
                console.log(`✅ Found application for job ${job.id}:`, app.id)
              }
              return matches
            })

            if (application) {
              console.log(`Job ${job.id} (${job.title}) has been applied to`)
            }

            // Map database status to frontend status
            let status: "active" | "closed" | "draft" = "active"
            if (job.status) {
              const statusUpper = job.status.toUpperCase()
              if (statusUpper === "CLOSED" || statusUpper === "INACTIVE") {
                status = "closed"
              } else if (statusUpper === "DRAFT") {
                status = "draft"
              } else {
                status = "active"
              }
            }

            // Get recruiter name
            const recruiterName = job.recruiter?.user?.name || "Recruiter"
            const recruiterDisplay = `${recruiterName} from VAYRON Company`

            return {
              id: job.id,
              title: job.title,
              company: "VAYRON PERFUMES",
              recruiterName: recruiterDisplay,
              location: job.location || "Not specified",
              salary: salaryStr,
              type: job.employmentType || "Full-time",
              description: job.description || "",
              requirements: requirements,
              roleOverview: job.description || "",
              responsibilities: requirements,
              qualifications: requirements,
              hasApplied: !!application,
              applicationStatus: application?.status,
              applicationDate: application?.appliedDate,
              status: status,
            }
          })

          // Final deduplication by ID and by title+company+location
          const seenIds = new Set<string>()
          const seenJobKeys = new Set<string>()
          const finalUniqueJobs = formattedJobs.filter((job) => {
            // Check by ID
            if (seenIds.has(job.id)) {
              console.log(`⚠️ Duplicate job found by ID: ${job.id} - ${job.title}`)
              return false
            }
            seenIds.add(job.id)

            // Check by title+company+location
            const jobKey = `${job.title}|${job.company}|${job.location}`
            if (seenJobKeys.has(jobKey)) {
              console.log(`⚠️ Duplicate job found by key: ${jobKey}`)
              return false
            }
            seenJobKeys.add(jobKey)

            return true
          })

          console.log(`✅ Final unique jobs: ${finalUniqueJobs.length}`)
          console.log("📊 Dashboard Summary:", {
            totalJobs: finalUniqueJobs.length,
            appliedJobs: finalUniqueJobs.filter(j => j.hasApplied).length,
            availableJobs: finalUniqueJobs.filter(j => !j.hasApplied).length,
            totalApplications: userApps.length,
          })
          setAvailableJobs(finalUniqueJobs.reverse()) // Most recent first
          setError(null) // Clear any previous errors
        } else {
          console.warn("⚠️ API returned unexpected format:", jobsData)
          setAvailableJobs([])
          setError("No jobs data received from server")
        }
      } catch (err) {
        console.error("❌ Error fetching jobs and applications:", err)
        console.error("Error details:", err instanceof Error ? err.message : String(err))
        setError(err instanceof Error ? err.message : "Failed to load jobs and applications")
        setAvailableJobs([])
        setUserApplications([])
      } finally {
        setLoading(false)
      }
    }

    fetchJobsAndApplications()
  }, [router])

  const handleApply = (jobId: string) => {
    router.push(`/dashboard/jobs/apply/${jobId}`)
  }

  const appliedJobs = availableJobs.filter((job) => job.hasApplied)

  return (
    <div className="space-y-6 py-4 bg-transparent max-w-6xl mx-auto px-2 sm:px-4 lg:px-0">
      {/* Header - Sits directly on background */}
      <div className="text-center lg:text-left">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Job Dashboard</h1>
        <p className="text-gray-700 dark:text-gray-300 mt-1">Find and manage your job applications</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200/50 dark:border-gray-700/50 justify-center lg:justify-start">
        {(["available", "applied"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === tab ? "text-accent border-b-2 border-accent" : "text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100"
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Error Message */}
      {error && (
        <Card className="p-4 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800" style={cardStyles}>
          <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
        </Card>
      )}

      {/* Job List - Floating Cards with spacing */}
      {loading ? (
        <div className="text-center py-12">
          <p style={{ color: textColors.secondary }}>Loading jobs...</p>
        </div>
      ) : (activeTab === "available" ? availableJobs : appliedJobs).length === 0 ? (
        <div className="text-center py-12">
          <Card className="p-8" style={cardStyles}>
            <p style={{ color: textColors.secondary }} className="text-lg mb-2">
              {activeTab === "available" 
                ? "No jobs available at the moment." 
                : "You haven't applied to any jobs yet."}
            </p>
            <p style={{ color: textColors.secondary }} className="text-sm">
              {activeTab === "available"
                ? "Check back later for new job postings."
                : "Browse available jobs and apply to get started."}
            </p>
          </Card>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {(activeTab === "available" ? availableJobs : appliedJobs)
            .filter((job, index, self) => {
              // Final safety check: Remove duplicates by ID
              const idIndex = self.findIndex((j) => j.id === job.id)
              if (index !== idIndex) {
                console.log(`⚠️ Rendering: Duplicate job filtered out by ID: ${job.id}`)
                return false
              }
              
              // Also remove duplicates by title+company+location combination
              const jobKey = `${job.title}|${job.company}|${job.location}`
              const keyIndex = self.findIndex((j) => `${j.title}|${j.company}|${j.location}` === jobKey)
              if (index !== keyIndex) {
                console.log(`⚠️ Rendering: Duplicate job filtered out by key: ${jobKey}`)
                return false
              }
              
              return true
            })
            .map((job, index) => {
          // Rotate through modern job board color schemes
          const colorSchemes = [
            "border-2 border-blue-200/60 dark:border-blue-700/50 bg-gradient-to-br from-blue-50 via-white to-cyan-50/50 dark:from-blue-950/30 dark:via-gray-900/50 dark:to-cyan-950/20",
            "border-2 border-emerald-200/60 dark:border-emerald-700/50 bg-gradient-to-br from-emerald-50 via-white to-teal-50/50 dark:from-emerald-950/30 dark:via-gray-900/50 dark:to-teal-950/20",
            "border-2 border-amber-200/60 dark:border-amber-700/50 bg-gradient-to-br from-amber-50 via-white to-orange-50/50 dark:from-amber-950/30 dark:via-gray-900/50 dark:to-orange-950/20",
            "border-2 border-amber-200/60 dark:border-amber-700/50 bg-gradient-to-br from-amber-50 via-white to-orange-50/50 dark:from-amber-950/30 dark:via-gray-900/50 dark:to-orange-950/20",
            "border-2 border-blue-200/60 dark:border-blue-700/50 bg-gradient-to-br from-blue-50 via-white to-cyan-50/50 dark:from-blue-950/30 dark:via-gray-900/50 dark:to-cyan-950/20",
          ]
          const colorScheme = colorSchemes[index % colorSchemes.length]
          
          return (
          <Card 
            key={`${job.id}-${job.title}-${job.location}`} 
            className="p-5 hover:scale-[1.01] transition-all duration-300 group animate-fade-in relative z-10"
            style={cardStyles}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = isDarkMode ? '0 12px 40px 0 rgba(0, 0, 0, 0.5)' : '0 12px 40px 0 rgba(0, 0, 0, 0.08)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = isDarkMode ? '0 8px 32px 0 rgba(0, 0, 0, 0.3)' : '0 8px 32px 0 rgba(0, 0, 0, 0.05)'
            }}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className="w-12 h-12 rounded-lg bg-gray-900/90 dark:bg-gray-100/90 backdrop-blur-sm border border-gray-800/50 dark:border-gray-700/50 flex items-center justify-center text-white dark:text-gray-900 font-bold shadow-sm shrink-0">
                  V
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors truncate">
                      {job.title}
                    </h3>
                    {job.hasApplied && (
                      <Badge className="bg-green-500/20 text-green-700 dark:text-green-400 border border-green-500/30 px-2 py-0.5 text-xs font-medium shadow-sm shrink-0">
                        Applied
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm font-medium text-foreground/80 truncate">{job.recruiterName || job.company}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 mb-4 pb-3 border-b border-border/30 text-xs">
              <div className="flex items-center gap-1.5 text-sm text-foreground/80">
                <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="font-medium">{job.location}</span>
              </div>
              <div className="flex items-center gap-1.5 text-sm text-foreground/80">
                <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="font-medium">{job.salary}</span>
              </div>
              <div className="flex items-center gap-1.5 text-sm text-foreground/80">
                <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="font-medium">{job.type}</span>
              </div>
            </div>

            <div className="flex gap-2 items-center">
              {!job.hasApplied && job.status !== "closed" ? (
                <Button 
                  size="sm" 
                  className="bg-gradient-to-r from-primary to-primary/90 text-primary-foreground hover:from-primary/90 hover:to-primary font-medium px-4 text-xs shadow-md hover:shadow-lg transition-all"
                  onClick={() => handleApply(job.id)}
                >
                  Apply Now
                </Button>
              ) : job.status === "closed" ? (
                <Button 
                  size="sm" 
                  variant="outline" 
                  disabled
                  className="border-2 border-red-500/70 bg-gradient-to-r from-red-50 to-red-100/80 dark:from-red-950/40 dark:to-red-900/30 text-red-700 dark:text-red-300 cursor-not-allowed font-semibold px-4 text-xs transition-all backdrop-blur-sm shadow-lg shadow-red-500/20"
                  style={{
                    boxShadow: '0 4px 14px 0 rgba(239, 68, 68, 0.25), inset 0 1px 0 0 rgba(255, 255, 255, 0.3)',
                  }}
                >
                  Job Closed
                </Button>
              ) : null}
              <Button 
                size="sm" 
                variant="outline" 
                className="border border-primary/30 bg-white/70 dark:bg-black/30 hover:bg-primary/10 hover:border-primary/50 font-medium px-4 text-xs transition-all backdrop-blur-sm hover:shadow-md"
                onClick={() => setSelectedJob(job)}
              >
                View Details
              </Button>
            </div>
          </Card>
          )
        })}
        </div>
      )}

      {/* Job Details Dialog */}
      <Dialog open={!!selectedJob} onOpenChange={() => setSelectedJob(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader className="pb-4 border-b border-border/50">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-lg bg-gray-900/90 dark:bg-gray-100/90 backdrop-blur-sm border border-gray-800/50 dark:border-gray-700/50 flex items-center justify-center text-white dark:text-gray-900 font-bold text-2xl shadow-sm">
                V
              </div>
              <div className="flex-1">
                <DialogTitle className="text-3xl font-bold mb-2">{selectedJob?.title}</DialogTitle>
                <DialogDescription className="text-lg font-medium text-foreground/80">{selectedJob?.recruiterName || selectedJob?.company}</DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {selectedJob && (
            <div className="space-y-6 mt-6">
              {selectedJob.hasApplied && (
                <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                  <p className="font-semibold text-green-600 dark:text-green-400 mb-2">Application Status</p>
                  <p className="text-sm text-muted-foreground">
                    You applied on <span className="font-medium text-foreground">{selectedJob.applicationDate || "recently"}</span>
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Status: <span className="font-semibold capitalize text-foreground">
                      {(() => {
                        const status = selectedJob.applicationStatus?.toLowerCase() || "applied"
                        // Map "offer" to "hired" for display
                        if (status === "offer") {
                          return "Hired"
                        }
                        // Capitalize first letter
                        return status.charAt(0).toUpperCase() + status.slice(1)
                      })()}
                    </span>
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-6 text-sm py-4 border-b border-border/50">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span className="font-medium">{selectedJob.location}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="font-medium">{selectedJob.salary}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="font-medium">{selectedJob.type}</span>
                </div>
              </div>

              {selectedJob.roleOverview && (
                <div className="space-y-3">
                  <h3 className="font-bold text-xl text-foreground">Role Overview</h3>
                  <ul className="space-y-2.5">
                    <li className="flex items-start gap-3 text-muted-foreground">
                      <span className="text-primary mt-1.5">•</span>
                      <span className="leading-relaxed">{selectedJob.roleOverview}</span>
                    </li>
                  </ul>
                </div>
              )}

              {selectedJob.responsibilities && selectedJob.responsibilities.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-bold text-xl text-foreground">Responsibilities</h3>
                  <ul className="space-y-2.5">
                    {selectedJob.responsibilities.map((resp, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-muted-foreground">
                        <span className="text-primary mt-1.5">•</span>
                        <span className="leading-relaxed">{resp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedJob.qualifications && selectedJob.qualifications.length > 0 && (
                <div className="space-y-3">
                  <h3 className="font-bold text-xl text-foreground">Qualifications</h3>
                  <ul className="space-y-2.5">
                    {selectedJob.qualifications.map((qual, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-muted-foreground">
                        <span className="text-primary mt-1.5">•</span>
                        <span className="leading-relaxed">{qual}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedJob.whyJoin && (
                <div className="space-y-3">
                  <h3 className="font-bold text-xl text-foreground">Why Join</h3>
                  <p className="text-muted-foreground leading-relaxed">{selectedJob.whyJoin}</p>
                </div>
              )}

              {selectedJob.status === "closed" ? (
                <div className="pt-4 border-t border-border/50">
                  <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg mb-4">
                    <p className="text-sm font-semibold text-red-600 dark:text-red-400 mb-1">
                      This job has been closed
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      This job posting is no longer accepting applications.
                    </p>
                  </div>
                  <Button 
                    className="w-full bg-gray-400 text-white cursor-not-allowed font-medium py-6 text-base opacity-50"
                    disabled
                  >
                    Job Closed
                  </Button>
                </div>
              ) : !selectedJob.hasApplied ? (
                <div className="pt-4 border-t border-border/50">
                  <Button 
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-medium py-6 text-base shadow-sm hover:shadow-md transition-all"
                    onClick={() => {
                      setSelectedJob(null)
                      handleApply(selectedJob.id)
                    }}
                  >
                    Apply Now
                  </Button>
                </div>
              ) : null}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
