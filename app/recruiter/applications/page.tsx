"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { InterviewScheduler } from "@/components/interviews/interview-scheduler"
import { ThemeToggle } from "@/components/theme-toggle"
import { BackButton } from "@/components/ui/back-button"
import { User, X } from "lucide-react"
import { useDarkMode, getCardStyles, getTextColors } from "@/hooks/use-dark-mode"

interface Application {
  id: string
  jobId: string
  jobTitle: string
  company: string
  recruiterEmail?: string
  candidateName?: string
  fullName?: string
  position?: string
  status: "new" | "applied" | "rejected" | "hired"
  appliedDate: string
  lastUpdate: string
  rating?: number
  email?: string
  applicantEmail?: string
  phoneNumber?: string
  cvFileName?: string
  cvFileData?: string
  _cvRemoved?: boolean // Flag indicating CV was removed due to storage limits
  coverLetter?: string
  currentJobTitle?: string
  yearsOfExperience?: string
  profilePicture?: string
  bio?: string
  skills?: string[]
  experience?: any[]
  location?: string
  interviewStatus?: "scheduled" | "completed"
}

function ApplicationsPageContent() {
  const searchParams = useSearchParams()
  const jobId = searchParams.get("jobId")
  const [filterStatus, setFilterStatus] = useState<string | null>(null)
  const [selectedApp, setSelectedApp] = useState<Application | null>(null)
  const [applications, setApplications] = useState<Application[]>([])
  const [jobTitle, setJobTitle] = useState<string>("")
  const [showInterviewDialog, setShowInterviewDialog] = useState(false)
  const isDarkMode = useDarkMode()
  const cardStyles = getCardStyles(isDarkMode)
  const textColors = getTextColors(isDarkMode)

  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fetch applications from API instead of localStorage
    const fetchApplications = async () => {
      if (typeof window === "undefined") return

      try {
        setLoading(true)
        const recruiterEmail = localStorage.getItem("userEmail")
        
        if (!recruiterEmail) {
          console.log("❌ No recruiter email found")
          setLoading(false)
          return
        }

        console.log("🔍 Recruiter Applications Page - Fetching applications for:", recruiterEmail)

        const normalizedEmail = recruiterEmail.trim().toLowerCase()
        let apiUrl = `/api/applications?recruiterEmail=${encodeURIComponent(normalizedEmail)}`
        
        if (jobId) {
          apiUrl += `&jobId=${encodeURIComponent(jobId)}`
        }

        console.log("📤 Fetching from:", apiUrl)

        const response = await fetch(apiUrl, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        })

        const data = await response.json()
        console.log("📥 Applications API Response:", data)

        if (!response.ok) {
          throw new Error(data.error || "Failed to fetch applications")
        }

        if (data.success && data.applications) {
          console.log(`✅ Received ${data.applications.length} applications from API`)

          // Deduplicate applications by ID
          const uniqueApplications = data.applications.reduce((acc: any[], app: any) => {
            const exists = acc.find((a) => a.id === app.id)
            if (!exists) {
              acc.push(app)
            } else {
              console.warn(`⚠️ Duplicate application found: ${app.id}, skipping...`)
            }
            return acc
          }, [])
          
          console.log(`✅ After deduplication: ${uniqueApplications.length} unique applications`)

          // Transform to match frontend format
          const formattedApplications: Application[] = uniqueApplications.map((app: any) => ({
            id: app.id,
            jobId: app.jobId,
            jobTitle: app.jobTitle,
            company: app.company,
            recruiterEmail: normalizedEmail,
            candidateName: app.candidateName || app.fullName || "Unknown",
            fullName: app.fullName || app.candidateName || "Unknown",
            position: app.jobTitle || "Unknown Position",
            status: app.status === "submitted" ? "new" : app.status === "applied" ? "new" : app.status,
            appliedDate: app.appliedDate,
            lastUpdate: app.lastUpdate || app.appliedDate,
            email: app.email || app.applicantEmail || "",
            applicantEmail: app.applicantEmail || app.email || "",
            phoneNumber: app.phoneNumber || "",
            cvFileName: app.cvFileName || "",
            cvFileData: app.cvFileData || "",
            coverLetter: app.coverLetter || "",
            currentJobTitle: app.currentJobTitle || "",
            yearsOfExperience: app.yearsOfExperience || "",
            profilePicture: app.profilePicture || "",
            bio: app.bio || "",
            skills: app.skills || [],
            experience: app.experience || [],
            location: app.location || "",
          }))

          // If filtering by jobId, get the job title
          if (jobId && formattedApplications.length > 0) {
            setJobTitle(formattedApplications[0].jobTitle)
          }

          setApplications(formattedApplications)
        } else {
          console.warn("⚠️ API returned unexpected format:", data)
          setApplications([])
        }
      } catch (err) {
        console.error("❌ Error fetching applications:", err)
        setApplications([])
      } finally {
        setLoading(false)
      }
    }

    fetchApplications()
  }, [jobId])

  const statusConfig: { [key: string]: { color: string; label: string } } = {
    new: { color: "bg-green-500/90 text-white border-2 border-green-600 font-semibold", label: "New" },
    applied: { color: "bg-green-500/90 text-white border-2 border-green-600 font-semibold", label: "New" },
    rejected: { color: "bg-red-500/90 text-white border-2 border-red-600 font-semibold", label: "Rejected" },
    hired: { color: "bg-emerald-500/90 text-white border-2 border-emerald-600 font-semibold", label: "Hired" },
  }

  const filteredApplications = filterStatus
    ? applications.filter((app) => {
        const normalizedStatus = app.status === "applied" ? "new" : app.status
        return normalizedStatus === filterStatus
      })
    : applications

  const handleStatusChange = async (newStatus: string) => {
    if (!selectedApp) return

    try {
      const recruiterEmail = localStorage.getItem("userEmail")
      if (!recruiterEmail) {
        alert("Please log in to update application status.")
        return
      }

      console.log("📤 Updating application status...", {
        applicationId: selectedApp.id,
        newStatus,
        recruiterEmail,
      })

      const normalizedEmail = recruiterEmail.trim().toLowerCase()
      const apiUrl = `/api/applications/${selectedApp.id}?recruiterEmail=${encodeURIComponent(normalizedEmail)}`

      const response = await fetch(apiUrl, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      })

      const data = await response.json()
      console.log("📥 Status Update API Response:", data)

      if (!response.ok) {
        throw new Error(data.error || "Failed to update application status")
      }

      console.log("✅ Application status updated successfully")

      // Show success message
      if (newStatus === "rejected") {
        alert("Application rejected successfully. The candidate has been notified.")
      } else if (newStatus === "hired") {
        alert("Candidate hired successfully. The candidate has been notified.")
      }

      // Refresh applications from API to get updated data
      try {
        const recruiterEmail = localStorage.getItem("userEmail")
        if (recruiterEmail) {
          const normalizedEmail = recruiterEmail.trim().toLowerCase()
          let apiUrl = `/api/applications?recruiterEmail=${encodeURIComponent(normalizedEmail)}`
          
          if (jobId) {
            apiUrl += `&jobId=${encodeURIComponent(jobId)}`
          }

          const refreshResponse = await fetch(apiUrl, {
            method: "GET",
            headers: { "Content-Type": "application/json" },
          })

          const refreshData = await refreshResponse.json()
          if (refreshResponse.ok && refreshData.success && refreshData.applications) {
            // Deduplicate applications
            const uniqueApplications = refreshData.applications.reduce((acc: any[], app: any) => {
              const exists = acc.find((a) => a.id === app.id)
              if (!exists) {
                acc.push(app)
              }
              return acc
            }, [])

            // Transform to match frontend format
            const formattedApplications: Application[] = uniqueApplications.map((app: any) => ({
              id: app.id,
              jobId: app.jobId,
              jobTitle: app.jobTitle,
              company: app.company,
              recruiterEmail: normalizedEmail,
              candidateName: app.candidateName || app.fullName || "Unknown",
              fullName: app.candidateName || app.fullName || "Unknown",
              email: app.email || app.applicantEmail || "",
              phoneNumber: app.phoneNumber || "",
              location: app.location || "",
              status: app.status === "submitted" ? "new" : app.status,
              appliedDate: app.appliedDate,
              lastUpdate: app.lastUpdate || app.appliedDate,
              coverLetter: app.coverLetter || "",
              resumeUrl: app.resumeUrl || "",
              cvFileName: app.cvFileName || "",
              cvFileData: app.cvFileData || "",
              currentJobTitle: app.currentJobTitle || "",
              yearsOfExperience: app.yearsOfExperience || "",
              interviewStatus: app.interviewStatus,
              position: app.jobTitle,
            }))

            setApplications(formattedApplications)
            
            // Update selected app if it still exists
            const updatedSelectedApp = formattedApplications.find((app) => app.id === selectedApp.id)
            if (updatedSelectedApp) {
              setSelectedApp(updatedSelectedApp)
            }
          }
        }
      } catch (refreshError) {
        console.error("⚠️ Error refreshing applications:", refreshError)
        // Fallback to local state update if refresh fails
        const updatedApp = {
          ...selectedApp,
          status: newStatus as any,
          lastUpdate: new Date().toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
        }
        setSelectedApp(updatedApp)
        setApplications((prev) =>
          prev.map((app) => (app.id === selectedApp.id ? updatedApp : app))
        )
      }
    } catch (error) {
      console.error("❌ Error updating application status:", error)
      alert(error instanceof Error ? error.message : "Failed to update application status. Please try again.")
    }
  }

  return (
    <div className="min-h-screen bg-transparent text-foreground p-8 relative">
      {/* Dark Mode Toggle */}
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <BackButton />
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                {jobId && jobTitle ? `Applications for ${jobTitle}` : "Applications"}
              </h1>
            </div>
            <p className="text-gray-700 dark:text-gray-300">
              {jobId ? "Review applications for this specific job" : "Review and manage candidate applications"}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            {/* All Button - Strong Purple */}
            <button
              onClick={() => setFilterStatus(null)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                filterStatus === null 
                  ? "bg-amber-600 text-white shadow-xl hover:bg-amber-700 scale-105" 
                  : "bg-amber-500 text-white shadow-lg hover:bg-amber-600 hover:scale-105"
              }`}
            >
              All
            </button>
            {/* Rejected Button - Strong Red */}
              <button
              onClick={() => setFilterStatus("rejected")}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                filterStatus === "rejected" 
                  ? "bg-red-600 text-white shadow-xl hover:bg-red-700 scale-105" 
                  : "bg-red-500 text-white shadow-lg hover:bg-red-600 hover:scale-105"
              }`}
            >
              Rejected
              </button>
          </div>

          <div className="space-y-6">
            {loading ? (
              <Card className="p-12 text-center border-2 border-emerald-200/60 dark:border-emerald-700/50 bg-gradient-to-br from-emerald-50 via-white to-teal-50/50 dark:from-emerald-950/30 dark:via-gray-900/50 dark:to-teal-950/20" style={{
                ...cardStyles,
                backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'transparent',
              }}>
                <p style={{ color: textColors.secondary }}>Loading applications...</p>
              </Card>
            ) : filteredApplications.length > 0 ? (
              filteredApplications.map((app, index) => {
                return (
              <Card
                key={app.id}
                      className={`transition-all duration-200 p-4 hover:scale-[1.01] animate-fade-in border-2 border-emerald-200/60 dark:border-emerald-700/50 bg-gradient-to-br from-emerald-50 via-white to-teal-50/50 dark:from-emerald-950/30 dark:via-gray-900/50 dark:to-teal-950/20 ${
                        selectedApp?.id === app.id ? 'ring-2 ring-indigo-500/50' : ''
                      }`}
                      style={{ 
                        ...cardStyles,
                        backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'transparent',
                        boxShadow: selectedApp?.id === app.id 
                          ? (isDarkMode ? '0 12px 40px 0 rgba(0, 0, 0, 0.5)' : '0 12px 40px 0 rgba(0, 0, 0, 0.08)')
                          : cardStyles.boxShadow,
                      }}
                      onMouseEnter={(e) => {
                        if (selectedApp?.id !== app.id) {
                          e.currentTarget.style.boxShadow = '0 8px 30px rgba(0, 0, 0, 0.1)'
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (selectedApp?.id !== app.id) {
                          e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.05)'
                        }
                      }}
                    >
                  <div className="flex items-center gap-3">
                    {app.profilePicture ? (
                      <div className="w-12 h-12 rounded-lg overflow-hidden border border-border shrink-0 bg-muted">
                        <img
                          src={app.profilePicture}
                          alt={app.fullName || app.candidateName || "Profile"}
                          className="w-full h-full object-cover"
                          style={{ 
                            objectPosition: "top",
                            imageRendering: "auto",
                            objectFit: "cover"
                          }}
                        />
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-accent/20 flex items-center justify-center shrink-0">
                        {(app.fullName || app.candidateName) ? (
                          <span className="text-lg font-bold">{(app.fullName || app.candidateName || '')[0]?.toUpperCase() || '?'}</span>
                        ) : (
                          <User className="w-6 h-6 text-muted-foreground" />
                        )}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold">{app.fullName || app.candidateName}</h4>
                    <p className="text-sm text-muted-foreground">{app.position}</p>
                    <p className="text-xs text-muted-foreground mt-1">Applied {app.appliedDate}</p>
                    {(app.interviewStatus === "scheduled" || app.interviewStatus === "completed") && (
                      <Badge className={`mt-2 text-xs ${
                        app.interviewStatus === "scheduled" 
                          ? "bg-blue-500/20 text-blue-700 dark:text-blue-400" 
                          : "bg-green-500/20 text-green-700 dark:text-green-400"
                      }`}>
                        {app.interviewStatus === "scheduled" ? "Interview Scheduled" : "Interview Completed"}
                      </Badge>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge className={`${(() => {
                      const normalizedStatus = app.status === "applied" ? "new" : app.status
                      const config = statusConfig[normalizedStatus as keyof typeof statusConfig]
                      return config?.color || statusConfig.new.color
                    })()} px-3 py-1.5 text-sm shadow-md`}>
                      {(() => {
                        const normalizedStatus = app.status === "applied" ? "new" : app.status
                        const config = statusConfig[normalizedStatus as keyof typeof statusConfig]
                        return config?.label || statusConfig.new.label
                      })()}
                  </Badge>
                  <Button
                    size="sm"
                    onClick={() => setSelectedApp(app)}
                    className="bg-gradient-to-r from-amber-500 to-yellow-500 text-white hover:from-amber-600 hover:to-yellow-600 shadow-md hover:shadow-lg transition-all mt-2"
                  >
                    Open Application
                  </Button>
                  </div>
                </div>
                    </Card>
                )
              })
            ) : (
              <Card 
                className="p-8 text-center border-2 border-emerald-200/60 dark:border-emerald-700/50 bg-gradient-to-br from-emerald-50 via-white to-teal-50/50 dark:from-emerald-950/30 dark:via-gray-900/50 dark:to-teal-950/20"
                style={{
                  ...cardStyles,
                  backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'transparent',
                }}
              >
                {filterStatus === "rejected" ? (
                  <>
                    <p className="text-gray-700 dark:text-gray-300">
                      No rejected candidates found.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-gray-700 dark:text-gray-300">
                      {jobId ? "No applications found for this job yet." : "No applications found."}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                      Applications will appear here when job seekers apply to your posted jobs.
                    </p>
                  </>
                )}
              </Card>
            )}
          </div>
        </div>

        {selectedApp && (
          <div className="lg:col-span-1">
                <Card 
              className="p-0 sticky top-8 max-h-[90vh] overflow-y-auto animate-scale-in border-2 border-emerald-200/60 dark:border-emerald-700/50 bg-gradient-to-br from-emerald-50 via-white to-teal-50/50 dark:from-emerald-950/30 dark:via-gray-900/50 dark:to-teal-950/20"
              style={{
                ...cardStyles,
                backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'transparent',
              }}
            >
              <div className="bg-linear-to-br from-primary/10 to-accent/10 p-6 border-b border-border relative">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSelectedApp(null)}
                  className="absolute top-4 right-4 h-8 w-8 rounded-full hover:bg-destructive/10 hover:text-destructive transition-all"
                  aria-label="Close application details"
                >
                  <X className="h-4 w-4" />
                </Button>
                <div className="flex items-start gap-4 mb-4">
                  {selectedApp.profilePicture ? (
                    <div className="w-20 h-20 rounded-lg overflow-hidden border-2 border-border shadow-md shrink-0 bg-muted">
                      <img
                        src={selectedApp.profilePicture}
                        alt={selectedApp.fullName || "Profile"}
                        className="w-full h-full object-cover"
                        style={{ 
                          objectPosition: "top",
                          imageRendering: "auto",
                          objectFit: "cover"
                        }}
                      />
                    </div>
                  ) : (
                    <div className="w-20 h-20 rounded-lg bg-accent/20 flex items-center justify-center shrink-0">
                      {selectedApp.fullName ? (
                        <span className="text-3xl font-bold">{selectedApp.fullName[0].toUpperCase()}</span>
                      ) : (
                        <User className="w-10 h-10 text-muted-foreground" />
                      )}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h2 className="text-xl font-bold mb-1">{selectedApp.fullName || selectedApp.candidateName || "Unknown"}</h2>
                    <p className="text-sm text-muted-foreground mb-2">{selectedApp.currentJobTitle || "Job Seeker"}</p>
                    <Badge className={`${(() => {
                      const normalizedStatus = selectedApp.status === "applied" ? "new" : selectedApp.status
                      const config = statusConfig[normalizedStatus as keyof typeof statusConfig]
                      return config?.color || statusConfig.new.color
                    })()} px-3 py-1.5 text-sm shadow-md`}>
                      {(() => {
                      const normalizedStatus = selectedApp.status === "applied" ? "new" : selectedApp.status
                      const config = statusConfig[normalizedStatus as keyof typeof statusConfig]
                      return config?.label || statusConfig.new.label
                      })()}
                    </Badge>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  Applied on {selectedApp.appliedDate}
                </div>
              </div>

              {selectedApp.bio && (
                <div className="p-6 border-b border-border">
                  <h3 className="text-lg font-semibold mb-4">About</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{selectedApp.bio}</p>
                </div>
              )}

              {selectedApp.skills && selectedApp.skills.length > 0 && (
                <div className="p-6 border-b border-border">
                  <h3 className="text-lg font-semibold mb-4">Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedApp.skills.map((skill: string, idx: number) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-accent/20 text-accent rounded-full text-sm"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-6 border-b border-border">
                <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
                <div className="space-y-3">
                  {selectedApp.email && (
                    <div className="flex items-start gap-3">
                      <span className="text-muted-foreground text-sm min-w-[100px]">Email:</span>
                      <a href={`mailto:${selectedApp.email}`} className="text-sm font-medium text-primary hover:underline">
                        {selectedApp.email}
                      </a>
                    </div>
                  )}
                  {selectedApp.phoneNumber && (
                    <div className="flex items-start gap-3">
                      <span className="text-muted-foreground text-sm min-w-[100px]">Phone:</span>
                      <a href={`tel:${selectedApp.phoneNumber}`} className="text-sm font-medium text-primary hover:underline">
                        {selectedApp.phoneNumber}
                      </a>
                    </div>
                  )}
                  {selectedApp.location && (
                    <div className="flex items-start gap-3">
                      <span className="text-muted-foreground text-sm min-w-[100px]">Location:</span>
                      <span className="text-sm font-medium">{selectedApp.location}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-6 border-b border-border">
                <h3 className="text-lg font-semibold mb-4">Professional Experience</h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Current Position</p>
                    <p className="text-sm font-medium">{selectedApp.currentJobTitle || "Not specified"}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Years of Experience</p>
                    <p className="text-sm font-medium">{selectedApp.yearsOfExperience ? `${selectedApp.yearsOfExperience} years` : "Not specified"}</p>
                  </div>
                </div>
                {selectedApp.experience && selectedApp.experience.length > 0 && (
                  <div className="mt-4 space-y-3">
                    <p className="text-sm font-medium mb-2">Work History:</p>
                    {selectedApp.experience.map((exp: any, idx: number) => (
                      <div key={idx} className="border border-border rounded-lg p-3 bg-muted/30">
                        <div className="flex items-start justify-between mb-1">
                          <div>
                            <p className="text-sm font-semibold">{exp.title}</p>
                            <p className="text-xs text-accent">{exp.company}</p>
                          </div>
                          <p className="text-xs text-muted-foreground">{exp.duration}</p>
                        </div>
                        {exp.description && (
                          <p className="text-xs text-muted-foreground mt-1">{exp.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-6 border-b border-border">
                <h3 className="text-lg font-semibold mb-4">Application Details</h3>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Position Applied For</p>
                    <p className="text-sm font-medium">{selectedApp.jobTitle || selectedApp.position || ""}</p>
                  </div>
                  {selectedApp.company && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Company</p>
                      <p className="text-sm font-medium">{selectedApp.company}</p>
                    </div>
                  )}
                </div>
              </div>

              {selectedApp.coverLetter && (
                <div className="p-6 border-b border-border">
                  <h3 className="text-lg font-semibold mb-4">Cover Letter</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {selectedApp.coverLetter}
                  </p>
                </div>
              )}

                  {selectedApp.cvFileName && (
                    <div className="p-6 border-b border-border">
                      <h3 className="text-lg font-semibold mb-3">Resume</h3>
                      <Button
                        size="sm"
                        onClick={() => {
                          if (selectedApp.cvFileData && selectedApp.cvFileData.trim() !== "") {
                            // Convert base64 to blob and download
                            const base64Data = selectedApp.cvFileData.split(',')[1] || selectedApp.cvFileData
                            const byteCharacters = atob(base64Data)
                            const byteNumbers = new Array(byteCharacters.length)
                            for (let i = 0; i < byteCharacters.length; i++) {
                              byteNumbers[i] = byteCharacters.charCodeAt(i)
                            }
                            const byteArray = new Uint8Array(byteNumbers)
                            const blob = new Blob([byteArray], { type: 'application/pdf' })
                            const url = URL.createObjectURL(blob)
                            const link = document.createElement('a')
                            link.href = url
                            link.download = selectedApp.cvFileName || 'resume.pdf'
                            document.body.appendChild(link)
                            link.click()
                            document.body.removeChild(link)
                            URL.revokeObjectURL(url)
                          } else {
                            // CV data not available (removed due to storage limits or not uploaded)
                            alert(selectedApp._cvRemoved 
                              ? "CV file was removed due to storage limits. Please contact the candidate to resubmit their CV." 
                              : "CV file is not available for download.")
                          }
                        }}
                        className="bg-gradient-to-r from-amber-600 to-amber-500 text-white hover:from-amber-700 hover:to-amber-600 shadow-md hover:shadow-lg transition-all text-xs"
                        disabled={!selectedApp.cvFileData || selectedApp.cvFileData.trim() === ""}
                      >
                        {selectedApp._cvRemoved ? "CV Unavailable" : "Download CV"}
                      </Button>
                      <p className="text-xs text-muted-foreground mt-2 truncate">
                        {selectedApp.cvFileName || "No CV file"}
                        {selectedApp._cvRemoved && (
                          <span className="block text-red-500 dark:text-red-400 mt-1">
                            (Removed due to storage limits)
                          </span>
                        )}
                      </p>
                    </div>
                  )}

                  {(() => {
                    const allInterviews = JSON.parse(localStorage.getItem("interviews") || "[]")
                    const interview = allInterviews.find((i: any) => i.candidateId === selectedApp.id)
                    return interview?.notes ? (
                      <div className="p-6 border-b border-border">
                        <h3 className="text-lg font-semibold mb-4">Interview Notes</h3>
                        <div className="bg-muted/30 rounded-lg p-4 border border-border">
                          <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                            {interview.notes}
                          </p>
                        </div>
                      </div>
                    ) : null
                  })()}

                  <div className="p-6 space-y-2 border-t border-border">
                    {(() => {
                      const allInterviews = JSON.parse(localStorage.getItem("interviews") || "[]")
                      const hasInterview = allInterviews.some((i: any) => i.candidateId === selectedApp.id)
                      const normalizedStatus = selectedApp.status === "applied" ? "new" : selectedApp.status
                      
                      // Check if candidate is hired - "offer" status means hired in the database
                      const isHired = normalizedStatus === "hired" || normalizedStatus === "offer"
                      
                      // If candidate is hired, show message and don't show any buttons (including Schedule Interview)
                      if (isHired) {
                        return (
                          <div className="p-3 rounded-lg text-center" style={{
                            backgroundColor: "rgba(16, 185, 129, 0.1)",
                            border: "1px solid rgba(16, 185, 129, 0.2)"
                          }}>
                            <p className="text-sm font-medium" style={{
                              color: "rgb(16, 185, 129)"
                            }}>
                              ✓ Candidate is already hired
                            </p>
                          </div>
                        )
                      }
                      
                      // If candidate is rejected, show message
                      if (normalizedStatus === "rejected") {
                        return (
                          <div className="p-3 rounded-lg text-center" style={{
                            backgroundColor: "rgba(239, 68, 68, 0.1)",
                            border: "1px solid rgba(239, 68, 68, 0.2)"
                          }}>
                            <p className="text-sm font-medium" style={{
                              color: "rgb(239, 68, 68)"
                            }}>
                              ✗ Application Rejected
                            </p>
                          </div>
                        )
                      }
                      
                      // Only show Schedule Interview button if candidate is NOT hired and NOT rejected
                      return !hasInterview ? (
                        <Button
                          size="sm"
                          onClick={() => setShowInterviewDialog(true)}
                          className="w-full bg-gradient-to-r from-amber-600 to-amber-500 text-white hover:from-amber-700 hover:to-amber-600 shadow-md hover:shadow-lg transition-all"
                        >
                          Schedule Interview
                        </Button>
                      ) : (
                        <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                          <p className="text-sm text-green-700 dark:text-green-400 font-medium text-center">
                            Interview Already Scheduled
                          </p>
                        </div>
                      )
                    })()}
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* Interview Scheduler Dialog */}
      {selectedApp && (
        <InterviewScheduler
          open={showInterviewDialog}
          onOpenChange={setShowInterviewDialog}
          candidateId={selectedApp.id}
          candidateName={selectedApp.fullName || selectedApp.candidateName || "Unknown"}
          jobTitle={selectedApp.jobTitle || selectedApp.position || ""}
          onSchedule={async (interviewData) => {
            // Refresh applications from API to show updated interview status
            console.log("🔄 Refreshing applications after interview scheduled...")
            try {
              const recruiterEmail = localStorage.getItem("userEmail")
              if (recruiterEmail) {
                const normalizedEmail = recruiterEmail.trim().toLowerCase()
                const apiUrl = `/api/applications?recruiterEmail=${encodeURIComponent(normalizedEmail)}`
                
                const response = await fetch(apiUrl, {
                  method: "GET",
                  headers: { "Content-Type": "application/json" },
                })
                
                const data = await response.json()
                if (response.ok && data.success && data.applications) {
                  // Find and update the selected application
                  const updatedApp = data.applications.find((app: any) => app.id === selectedApp.id)
                  if (updatedApp) {
                    setSelectedApp({
                      ...selectedApp,
                      interviewStatus: "scheduled",
                    })
                    setApplications((prev) =>
                      prev.map((app) => (app.id === selectedApp.id ? { ...app, interviewStatus: "scheduled" } : app))
                    )
                  }
                }
              }
            } catch (err) {
              console.error("Error refreshing applications:", err)
            }
          }}
        />
      )}
    </div>
  )
}

export default function ApplicationsPage() {
  return (
    <Suspense fallback={<div>Loading applications...</div>}>
      <ApplicationsPageContent />
    </Suspense>
  )
}
