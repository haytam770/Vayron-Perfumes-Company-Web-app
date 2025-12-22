"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { BackButton } from "@/components/ui/back-button"
import { Calendar, MapPin, DollarSign } from "lucide-react"

interface Job {
  id: string
  title: string
  company: string
  recruiterName?: string
  location: string
  salary: string
  type: string
  description: string
  requirements: string[]
  postedDate: string
  saved?: boolean
  status?: "active" | "closed" | "draft"
}

import { useDarkMode, getCardStyles, getTextColors } from "@/hooks/use-dark-mode"

export default function JobSearchPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [locationFilter, setLocationFilter] = useState("")
  const [typeFilter, setTypeFilter] = useState<string | null>(null)
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const isDarkMode = useDarkMode()
  const cardStyles = getCardStyles(isDarkMode)
  const textColors = getTextColors(isDarkMode)

  useEffect(() => {
    // Fetch jobs from API instead of localStorage
    const fetchJobs = async () => {
      try {
        console.log("🔍 Fetching jobs from /api/jobs...")
        setLoading(true)
        setError(null)

        const response = await fetch("/api/jobs", {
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
          console.log(`✅ Received ${data.jobs.length} jobs from API`)
          console.log("Jobs data:", data.jobs)

          // Transform database jobs to frontend format
          const transformedJobs: Job[] = data.jobs.map((job: any) => {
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

            // Format posted date
            const postedDate = job.createdAt
              ? new Date(job.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : "Recently"

            // Parse requirements (split by newline if string, or use array)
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
              postedDate: postedDate,
              status: status,
            }
          })

          console.log("✅ Transformed jobs:", transformedJobs)
          setJobs(transformedJobs)
        } else {
          console.warn("⚠️ API returned unexpected format:", data)
          setJobs([])
        }
      } catch (err) {
        console.error("❌ Error fetching jobs:", err)
        setError(err instanceof Error ? err.message : "Failed to load jobs")
        setJobs([])
      } finally {
        setLoading(false)
      }
    }

    fetchJobs()
  }, [])

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (job.recruiterName && job.recruiterName.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesLocation = !locationFilter || job.location.toLowerCase().includes(locationFilter.toLowerCase())
    const matchesType = !typeFilter || job.type === typeFilter
    return matchesSearch && matchesLocation && matchesType
  })

  return (
    <div className="min-h-screen bg-transparent text-foreground relative p-8">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header - Sits directly on background */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <BackButton />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Find Your Next Job</h1>
          </div>
          <p className="text-gray-700 dark:text-gray-300 ml-11">Browse thousands of job opportunities</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Filters Sidebar - Floating Card */}
          <div className="space-y-4">
            <Card 
              className="p-6"
              style={cardStyles}
            >
              <h3 className="font-semibold mb-4">Search & Filter</h3>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium block mb-2">Job Title or Company</label>
                  <Input
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-input border-border"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium block mb-2">Location</label>
                  <Input
                    placeholder="City or Remote"
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                    className="bg-input border-border"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium block mb-2">Job Type</label>
                  <div className="space-y-2">
                    <button
                      onClick={() => setTypeFilter(typeFilter === "Full-time" ? null : "Full-time")}
                      className={`w-full text-left px-3 py-2 rounded text-sm font-semibold transition-all duration-200 ${
                        typeFilter === "Full-time"
                          ? "bg-teal-500 text-white shadow-xl hover:bg-teal-600 scale-105"
                          : "bg-teal-400 text-white shadow-lg hover:bg-teal-500 hover:scale-105"
                      }`}
                    >
                      Full-time
                    </button>
                    <button
                      onClick={() => setTypeFilter(typeFilter === "Part-time" ? null : "Part-time")}
                      className={`w-full text-left px-3 py-2 rounded text-sm font-semibold transition-all duration-200 ${
                        typeFilter === "Part-time"
                          ? "bg-amber-500 text-white shadow-xl hover:bg-amber-600 scale-105"
                          : "bg-amber-400 text-white shadow-lg hover:bg-amber-500 hover:scale-105"
                      }`}
                    >
                      Part-time
                    </button>
                    <button
                      onClick={() => setTypeFilter(typeFilter === "Contract" ? null : "Contract")}
                      className={`w-full text-left px-3 py-2 rounded text-sm font-semibold transition-all duration-200 ${
                        typeFilter === "Contract"
                          ? "bg-amber-500 text-white shadow-xl hover:bg-amber-600 scale-105"
                          : "bg-amber-400 text-white shadow-lg hover:bg-amber-500 hover:scale-105"
                      }`}
                    >
                      Contract
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Jobs List - Floating Cards */}
          <div className="lg:col-span-2 space-y-6">
            {loading ? (
              <Card className="p-8 text-center" style={cardStyles}>
                <p style={{ color: textColors.secondary }}>Loading jobs...</p>
              </Card>
            ) : error ? (
              <Card className="p-8 text-center" style={cardStyles}>
                <p className="text-red-500 dark:text-red-400">Error: {error}</p>
                <Button
                  onClick={() => window.location.reload()}
                  className="mt-4"
                >
                  Retry
                </Button>
              </Card>
            ) : filteredJobs.length > 0 ? (
              filteredJobs.map((job) => (
                <Card
                  key={job.id}
                  onClick={() => setSelectedJob(job)}
                  className={`cursor-pointer transition-all p-6 ${
                    selectedJob?.id === job.id ? 'ring-2 ring-indigo-500/50' : ''
                  }`}
                  style={{ 
                    ...cardStyles,
                    boxShadow: selectedJob?.id === job.id 
                      ? (isDarkMode ? '0 12px 40px 0 rgba(0, 0, 0, 0.5)' : '0 12px 40px 0 rgba(0, 0, 0, 0.08)')
                      : cardStyles.boxShadow,
                  }}
                  onMouseEnter={(e) => {
                    if (selectedJob?.id !== job.id) {
                      e.currentTarget.style.boxShadow = '0 8px 30px rgba(0, 0, 0, 0.1)'
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedJob?.id !== job.id) {
                      e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.05)'
                    }
                  }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="w-12 h-12 rounded-lg bg-gray-900/90 dark:bg-gray-100/90 backdrop-blur-sm border border-gray-800/50 dark:border-gray-700/50 flex items-center justify-center text-white dark:text-gray-900 font-bold shadow-sm shrink-0">
                        V
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-lg font-semibold" style={{ color: textColors.bold }}>{job.title}</h3>
                          {job.status === "closed" && (
                            <span className="text-sm font-semibold text-red-600 dark:text-red-400">
                              Job Closed
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-medium" style={{ color: textColors.secondary }}>
                          {job.recruiterName || job.company}
                        </p>
                      </div>
                    </div>
                    <Badge className="bg-primary text-primary-foreground shrink-0">{job.type}</Badge>
                  </div>

                  <div className="flex flex-wrap gap-4 text-sm mb-4 items-center">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4" style={{ color: textColors.secondary }} />
                      <span style={{ color: textColors.secondary }}>{job.location}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4" style={{ color: textColors.secondary }} />
                      <span style={{ color: textColors.secondary }}>{job.salary}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4" style={{ color: textColors.secondary }} />
                      <span style={{ color: textColors.secondary }}>{job.postedDate}</span>
                    </span>
                  </div>

                  <p className="text-sm line-clamp-2" style={{ color: textColors.secondary }}>{job.description}</p>
                </Card>
              ))
            ) : (
              <Card 
                className="p-8 text-center"
                style={cardStyles}
              >
                <p style={{ color: textColors.secondary }}>No jobs found matching your criteria</p>
              </Card>
            )}
          </div>

          {/* Job Details - Floating Card */}
          {selectedJob && (
            <div className="lg:col-span-3 lg:col-start-1">
              <Card 
                className="p-8"
                style={cardStyles}
              >
                <div className="flex items-start gap-4 mb-6">
                  <div className="w-16 h-16 rounded-lg bg-gray-900/90 dark:bg-gray-100/90 backdrop-blur-sm border border-gray-800/50 dark:border-gray-700/50 flex items-center justify-center text-white dark:text-gray-900 font-bold text-2xl shadow-sm shrink-0">
                    V
                  </div>
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold mb-2">{selectedJob.title}</h2>
                    <p className="text-accent font-medium">{selectedJob.recruiterName || selectedJob.company}</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-8 pb-8 border-b border-border">
                  <div>
                    <p className="text-sm text-muted-foreground">Location</p>
                    <p className="font-semibold">{selectedJob.location}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Salary</p>
                    <p className="font-semibold">{selectedJob.salary}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Job Type</p>
                    <p className="font-semibold">{selectedJob.type}</p>
                  </div>
                </div>

                <div className="mb-8">
                  <h3 className="text-lg font-semibold mb-4">About the Role</h3>
                  <p className="text-muted-foreground leading-relaxed">{selectedJob.description}</p>
                </div>

                <div className="mb-8">
                  <h3 className="text-lg font-semibold mb-4">Key Requirements</h3>
                  <ul className="space-y-2">
                    {selectedJob.requirements.map((req, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-muted-foreground">
                        <span className="w-2 h-2 bg-accent rounded-full"></span>
                        {req}
                      </li>
                    ))}
                  </ul>
                </div>

                {selectedJob.status === "closed" ? (
                  <div className="space-y-3">
                    <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                      <p className="text-sm font-semibold text-red-600 dark:text-red-400 mb-1">
                        This job has been closed
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        This job posting is no longer accepting applications.
                      </p>
                    </div>
                    <Button 
                      className="w-full bg-gray-400 text-white cursor-not-allowed opacity-50"
                      disabled
                    >
                      Job Closed
                    </Button>
                  </div>
                ) : (
                  <div className="flex gap-3">
                    <Button 
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                      onClick={() => router.push(`/dashboard/jobs/apply/${selectedJob.id}`)}
                    >
                      Apply Now
                    </Button>
                    <Button variant="outline" className="border-border bg-transparent">
                      Save Job
                    </Button>
                  </div>
                )}
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
