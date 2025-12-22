"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { ThemeToggle } from "@/components/theme-toggle"
import { BackButton } from "@/components/ui/back-button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useDarkMode, getCardStyles, getTextColors } from "@/hooks/use-dark-mode"

interface Job {
  id: string
  title: string
  company: string
  location?: string
  type?: string
  description?: string
  requirements?: string
  status: "active" | "closed" | "draft"
  recruiterEmail?: string
  postedDate: string
  deadline?: string
  applications?: number
}

export default function JobsPage() {
  const isDarkMode = useDarkMode()
  const cardStyles = getCardStyles(isDarkMode)
  const textColors = getTextColors(isDarkMode)
  const [jobs, setJobs] = useState<Job[]>([])
  const [filterStatus, setFilterStatus] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    loadJobs()
    
    // Auto-refresh every 5 seconds to sync with other admins
    const interval = setInterval(() => {
      console.log("🔄 Auto-refreshing jobs (admin sync)...")
      loadJobs()
    }, 5000)
    
    // Also refresh when page becomes visible (when admin switches tabs/windows)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        console.log("👁️ Page visible, refreshing jobs...")
        loadJobs()
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  const loadJobs = async () => {
    try {
      console.log("🔍 Fetching all jobs from API (admin view)...")
      // Include all jobs (active, closed, etc.) for admin management
      const response = await fetch(`/api/jobs?includeAll=true&_t=${Date.now()}`, {
        cache: "no-store",
      })
      const data = await response.json()
      console.log("📥 Jobs API Response:", data)

      if (response.ok && data.success && data.jobs) {
        // Transform API jobs to match frontend format
        const jobsWithCounts: Job[] = data.jobs.map((job: any) => {
          // Handle applications count - could be array or number
          let applicationCount = 0
          if (Array.isArray(job.applications)) {
            applicationCount = job.applications.length
          } else if (typeof job.applications === 'number') {
            applicationCount = job.applications
          }

          // Handle requirements - could be array or string
          let requirementsStr = ""
          if (Array.isArray(job.requirements)) {
            requirementsStr = job.requirements.join("\n")
          } else if (typeof job.requirements === 'string') {
            requirementsStr = job.requirements
          }

          // Handle status mapping - database uses uppercase (ACTIVE, CLOSED, etc.)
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

          return {
            id: job.id,
            title: job.title,
            company: job.company || job.recruiter?.companyName || "",
            location: job.location,
            type: job.type || job.employmentType,
            description: job.description,
            requirements: requirementsStr,
            status,
            recruiterEmail: job.recruiterEmail,
            postedDate: job.postedDate || (job.createdAt ? new Date(job.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            }) : ""),
            deadline: job.deadline,
            applications: applicationCount,
          }
        })

        setJobs(jobsWithCounts)
        console.log(`✅ Loaded ${jobsWithCounts.length} jobs`)
      } else {
        console.warn("⚠️ Failed to fetch jobs")
        setJobs([])
      }
    } catch (err) {
      console.error("❌ Error fetching jobs:", err)
      setJobs([])
    }
  }

  const handleCloseJob = async (jobId: string) => {
    if (!confirm("Are you sure you want to close this job? Job seekers will no longer be able to apply.")) return

    try {
      const adminEmail = localStorage.getItem("userEmail")
      if (!adminEmail) {
        alert("Please log in to close jobs.")
        return
      }

      console.log("🔒 Closing job:", jobId)
      console.log("📧 Admin email from localStorage:", adminEmail)

      // First, verify the user exists and is an admin by checking their profile
      try {
        const profileResponse = await fetch(`/api/profile?userEmail=${encodeURIComponent(adminEmail)}`)
        const profileData = await profileResponse.json()
        
        if (!profileResponse.ok || !profileData.success) {
          console.warn("⚠️ Could not verify user profile, proceeding anyway...")
        } else {
          console.log("✅ User profile verified:", profileData.user?.email, "Role:", profileData.user?.role)
          
          // Check if user is admin
          if (profileData.user?.role !== "ADMIN" && profileData.user?.roleDisplay !== "Admin") {
            alert("Only administrators can close jobs. Your account does not have admin privileges.")
            return
          }
        }
      } catch (profileError) {
        console.warn("⚠️ Profile check failed, proceeding with job close:", profileError)
      }

      // Use the original email, let the API handle normalization
      const apiUrl = `/api/jobs/${jobId}/close?adminEmail=${encodeURIComponent(adminEmail)}`

      console.log("API URL:", apiUrl)

      const response = await fetch(apiUrl, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
      })

      const data = await response.json()
      console.log("Close job response:", data)

      if (!response.ok) {
        // Provide more detailed error message
        const errorMsg = data.error || "Failed to close job"
        console.error("❌ Close job failed:", errorMsg, data)
        
        // If user not found, provide helpful message
        if (errorMsg.includes("User not found")) {
          throw new Error(`User account not found. Please log out and log back in with an admin account. Email used: ${adminEmail}`)
        }
        
        throw new Error(errorMsg)
      }

      console.log("✅ Job closed successfully")
      alert("Job closed successfully. Job seekers will no longer be able to apply.")
      // Refresh jobs immediately after closing
      await loadJobs()
    } catch (err) {
      console.error("❌ Error closing job:", err)
      const errorMessage = err instanceof Error ? err.message : "Failed to close job. Please try again."
      alert(errorMessage)
    }
  }


  const statusConfig = {
    active: { color: "bg-amber-100 text-amber-800 border border-amber-200", label: "Active" },
    closed: { color: "bg-red-50 text-red-700 border border-red-200", label: "Closed" },
    draft: { color: "bg-amber-100 text-amber-800 border border-amber-200", label: "Draft" },
  }

  // Filter and search
  const filteredJobs = jobs.filter((job) => {
    const matchesStatus = !filterStatus || job.status === filterStatus
    const matchesSearch = !searchQuery || 
      (job.title || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (job.company || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (job.location && job.location.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesStatus && matchesSearch
  })

  return (
    <div className="min-h-screen p-8 relative">
      {/* Dark Mode Toggle */}
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <BackButton />
            <h1 className="text-4xl font-serif" style={{ fontFamily: "'Playfair Display', serif", color: textColors.bold }}>
              Job Management
            </h1>
          </div>
          <p className="text-sm ml-11" style={{ color: textColors.secondary }}>Manage all job postings across the platform</p>
        </div>

        {/* Toolbar with Search and Filters */}
        <Card className="rounded-md mb-6 p-4" style={cardStyles}>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search jobs by title, company, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="rounded-md"
                style={{
                  backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'rgba(255, 252, 245, 0.65)',
                  borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)',
                  color: textColors.primary,
                }}
              />
            </div>
            <div className="flex gap-2">
          <button
            onClick={() => setFilterStatus(null)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all shadow-lg ${
                  filterStatus === null 
                    ? "bg-amber-600 text-white shadow-xl scale-105" 
                    : "border text-white hover:scale-105"
            }`}
                style={filterStatus === null ? {} : {
                  backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'rgba(255, 252, 245, 0.65)',
                  borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)',
                  color: textColors.primary,
                }}
          >
            All
          </button>
              {Object.entries(statusConfig).map(([status, config]) => {
                const count = jobs.filter((j) => j.status === status).length
                const isActive = filterStatus === status
                return (
            <button
              key={status}
                    onClick={() => setFilterStatus(status as any)}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all shadow-lg ${
                      isActive 
                        ? "bg-amber-500 text-white shadow-xl scale-105" 
                        : "border text-white hover:scale-105"
                    }`}
                    style={isActive ? {} : {
                      backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'rgba(255, 252, 245, 0.65)',
                      borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)',
                      color: textColors.primary,
                    }}
                >
                  {config.label} ({count})
                </button>
              )
            })}
          </div>
          </div>
        </Card>

        {/* Jobs Table */}
        <Card className="rounded-md" style={cardStyles}>
          {filteredJobs.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow 
                  className="hover:bg-transparent"
                  style={{ 
                    borderBottomColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)',
                    backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.3)' : 'rgba(0, 0, 0, 0.02)'
                  }}
                >
                  <TableHead className="font-semibold" style={{ color: textColors.bold }}>Title</TableHead>
                  <TableHead className="font-semibold" style={{ color: textColors.bold }}>Posted Date</TableHead>
                  <TableHead className="font-semibold" style={{ color: textColors.bold }}>Applications</TableHead>
                  <TableHead className="font-semibold" style={{ color: textColors.bold }}>Type</TableHead>
                  <TableHead className="font-semibold" style={{ color: textColors.bold }}>Status</TableHead>
                  <TableHead className="font-semibold text-right" style={{ color: textColors.bold }}>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
          {filteredJobs.map((job) => (
                  <TableRow 
                    key={job.id} 
                    className="hover:bg-transparent"
                    style={{ 
                      borderBottomColor: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                    }}
                  >
                    <TableCell className="font-medium" style={{ color: textColors.bold }}>
                      <div>
                        <div className="font-semibold" style={{ color: textColors.bold }}>{job.title}</div>
                        <div className="text-xs mt-0.5" style={{ color: textColors.secondary }}>{job.company}</div>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm" style={{ color: textColors.secondary }}>
                      {job.postedDate}
                    </TableCell>
                    <TableCell className="font-medium" style={{ color: textColors.bold }}>
                      {job.applications || 0}
                    </TableCell>
                    <TableCell className="text-sm" style={{ color: textColors.secondary }}>
                      {job.type || ""}
                    </TableCell>
                    <TableCell>
                      {job.status === "closed" ? (
                        <Badge className="bg-red-500/20 text-red-700 dark:text-red-400 border border-red-500/30 rounded-md text-xs font-semibold px-3 py-1">
                          Job Closed
                        </Badge>
                      ) : (
                        <Badge className={`${statusConfig[job.status as keyof typeof statusConfig].color} rounded-md text-xs font-medium`}>
                          {statusConfig[job.status as keyof typeof statusConfig].label}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                            </svg>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent 
                          align="end" 
                          className="rounded-md shadow-md"
                          style={cardStyles}
                        >
                          {job.status === "active" ? (
                            <DropdownMenuItem
                              onClick={() => handleCloseJob(job.id)}
                              className="cursor-pointer"
                              style={{ color: textColors.primary }}
                            >
                              Close Job
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem disabled className="text-gray-400 cursor-not-allowed">
                              Job Already Closed
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="p-8 text-center">
              <p style={{ color: textColors.secondary }}>No jobs found</p>
            </div>
          )}
        </Card>
      </div>


    </div>
  )
}
