"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { BackButton } from "@/components/ui/back-button"
import { Briefcase, Calendar, FileText, ClipboardList } from "lucide-react"

interface Application {
  id: string
  jobTitle: string
  company: string
  recruiterName?: string
  status: "applied" | "interview" | "rejected" | "new" | "shortlisted" | "submitted" | "offer" | "withdrawn" | "hired"
  appliedDate: string
  lastUpdate: string
  coverLetter: string
  jobId?: string
  applicantEmail?: string
  email?: string
  phoneNumber?: string
  cvFileName?: string
  currentJobTitle?: string
  yearsOfExperience?: string
  fullName?: string
  interviewStatus?: string
  hasInterview?: boolean // Flag to indicate if application has interviews
}

import { useDarkMode, getCardStyles, getTextColors } from "@/hooks/use-dark-mode"

export default function ApplicationsPage() {
  const [filterStatus, setFilterStatus] = useState<string | null>(null)
  const [applications, setApplications] = useState<Application[]>([])
  const [selectedApp, setSelectedApp] = useState<Application | null>(null)
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)
  const isDarkMode = useDarkMode()
  const cardStyles = getCardStyles(isDarkMode)
  const textColors = getTextColors(isDarkMode)

  useEffect(() => {
    // Fetch applications from API instead of localStorage
    const fetchApplications = async () => {
      if (typeof window === "undefined") return

      try {
        const userEmail = localStorage.getItem("userEmail")
        if (!userEmail) {
          console.log("❌ No user email found")
          return
        }

        console.log("🔍 Fetching applications from API for:", userEmail)

        const normalizedEmail = userEmail.trim().toLowerCase()
        const apiUrl = `/api/applications?userEmail=${encodeURIComponent(normalizedEmail)}`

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
          
          // Transform to match frontend format
          const formattedApplications: Application[] = data.applications.map((app: any) => {
            // Normalize status to lowercase for consistent filtering
            let normalizedStatus = app.status?.toLowerCase() || "submitted"
            
            // Map database statuses to frontend statuses
            if (normalizedStatus === "reviewing") {
              normalizedStatus = "submitted" // Map reviewing to submitted for display
            }
            if (normalizedStatus === "offer") {
              normalizedStatus = "hired" // Map offer to hired for display
            }
            
            return {
              id: app.id,
              jobId: app.jobId,
              jobTitle: app.jobTitle,
              company: app.company,
              location: app.location,
              status: normalizedStatus, // Keep actual status (not overridden to "interview")
              appliedDate: app.appliedDate,
              submittedAt: app.submittedAt,
              coverLetter: app.coverLetter,
              resumeUrl: app.resumeUrl,
              fullName: app.fullName,
              email: app.email,
              phoneNumber: app.phoneNumber,
              cvFileName: app.cvFileName,
              currentJobTitle: app.currentJobTitle,
              yearsOfExperience: app.yearsOfExperience,
              interviewStatus: app.interviewStatus,
              hasInterview: app.hasInterview || false, // Include hasInterview flag
            }
          })

          setApplications(formattedApplications)
        } else {
          console.warn("⚠️ API returned unexpected format:", data)
          setApplications([])
        }
      } catch (err) {
        console.error("❌ Error fetching applications:", err)
        setApplications([])
      }
    }

    fetchApplications()
  }, [])

  const handleViewDetails = (app: Application) => {
    setSelectedApp(app)
    setShowDetailsDialog(true)
  }

  const statusConfig: { [key: string]: { color: string; label: string } } = {
    submitted: { color: "bg-green-500/90 text-white border-2 border-green-600 font-semibold", label: "New" },
    new: { color: "bg-green-500/90 text-white border-2 border-green-600 font-semibold", label: "New" },
    applied: { color: "bg-green-500/90 text-white border-2 border-green-600 font-semibold", label: "New" },
    interview: { color: "bg-indigo-500 text-white", label: "Interview" },
    rejected: { color: "bg-red-500/90 text-white border-2 border-red-600 font-semibold", label: "Rejected" },
    offer: { color: "bg-emerald-500/90 text-white border-2 border-emerald-600 font-semibold", label: "Hired" },
    hired: { color: "bg-emerald-500/90 text-white border-2 border-emerald-600 font-semibold", label: "Hired" },
    withdrawn: { color: "bg-gray-500/90 text-white border-2 border-gray-600 font-semibold", label: "Withdrawn" },
  }

  // Helper function to get display status for a card
  const getDisplayStatus = (app: Application): string => {
    // If filtering by interview, show interview status on the card
    if (filterStatus === "interview" && app.hasInterview) {
      if (app.interviewStatus === "completed") {
        return "Interview Completed"
      }
      return "Interview Scheduled"
    }
    // Otherwise, show the actual application status
    return statusConfig[app.status]?.label || app.status
  }

  const filteredApplications = filterStatus
    ? applications.filter((app) => {
        // Normalize both app status and filter status to lowercase for comparison
        const appStatus = (app.status || "").toLowerCase()
        const filterStatusLower = filterStatus.toLowerCase()
        
        // Special handling for interview filter - show applications that have interviews
        if (filterStatusLower === "interview") {
          // Show applications that have interviews (regardless of final status)
          return app.hasInterview === true
        }
        if (filterStatusLower === "rejected") {
          // Match rejected status
          return appStatus === "rejected"
        }
        
        // Direct match for other statuses
        return appStatus === filterStatusLower
      })
    : applications

  return (
    <div className="min-h-screen bg-transparent text-foreground relative p-8">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <BackButton />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">My Applications</h1>
          </div>
          <p className="text-gray-700 dark:text-gray-300 ml-11">Track your job applications and their status</p>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-8">
          <Card 
            className="p-4 text-center"
            style={cardStyles}
          >
            <p className="text-2xl font-bold">{applications.length}</p>
            <p className="text-sm" style={{ color: textColors.secondary }}>Total</p>
          </Card>
          <Card 
            className="p-4 text-center"
            style={cardStyles}
          >
            <p className="text-2xl font-bold">{applications.filter((a) => a.hasInterview === true).length}</p>
            <p className="text-sm" style={{ color: textColors.secondary }}>Interviews</p>
          </Card>
          <Card 
            className="p-4 text-center"
            style={cardStyles}
          >
            <p className="text-2xl font-bold">{applications.filter((a) => a.status === "rejected").length}</p>
            <p className="text-sm" style={{ color: textColors.secondary }}>Rejected</p>
          </Card>
        </div>

        <div className="flex flex-wrap gap-2 mb-8 pb-8 border-b border-gray-200/50 dark:border-gray-700/50">
          {/* All Button - Strong Amber */}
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
          {/* Interview Button - Strong Indigo/Purple */}
          <button
            onClick={() => setFilterStatus("interview")}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
              filterStatus === "interview" 
                ? "bg-indigo-600 text-white shadow-xl hover:bg-indigo-700 scale-105" 
                : "bg-indigo-500 text-white shadow-lg hover:bg-indigo-600 hover:scale-105"
            }`}
          >
            Interview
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
          {filteredApplications.length > 0 ? (
            filteredApplications.map((app, index) => {
              // Premium color gradients for each application card (rotating through schemes)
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
                key={app.id} 
                className={`p-6 hover:scale-[1.01] transition-all duration-300 animate-fade-in ${colors.border} ${colors.gradient}`}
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
                    <h3 className="text-lg font-semibold mb-1">{app.jobTitle}</h3>
                    <p className="text-sm text-muted-foreground">{app.recruiterName || app.company}</p>
                  </div>
                  <Badge className={`${statusConfig[app.status as keyof typeof statusConfig]?.color || "bg-muted text-muted-foreground"} px-3 py-1.5 text-sm shadow-md`}>
                    {getDisplayStatus(app)}
                  </Badge>
                </div>

                <p className="text-sm mb-4 line-clamp-2" style={{ color: textColors.secondary }}>
                  {app.coverLetter || "No cover letter provided"}
                </p>

                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-4 sm:gap-6 text-sm" style={{ color: textColors.secondary }}>
                    <span>Applied: {app.appliedDate}</span>
                    <span>Updated: {app.lastUpdate}</span>
                  </div>
                  <Button 
                    size="sm" 
                    onClick={() => handleViewDetails(app)}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-md hover:shadow-lg transition-all shrink-0 w-full sm:w-auto"
                  >
                    View Details
                  </Button>
                </div>
              </Card>
              )
            })
          ) : (
            <Card className="border-2 border-blue-200/40 dark:border-blue-700/30 bg-gradient-to-br from-blue-50/50 via-white to-indigo-50/30 dark:from-blue-950/20 dark:via-gray-900/50 dark:to-indigo-950/10 p-8 text-center shadow-sm">
              <p className="text-muted-foreground">No applications found</p>
            </Card>
          )}
        </div>
      </div>

      {/* Application Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-white via-blue-50/30 to-indigo-50/20 dark:from-gray-900 dark:via-blue-950/30 dark:to-indigo-950/20 border-2 border-blue-200/50 dark:border-blue-800/50 shadow-2xl">
          {selectedApp && (
            <>
              <DialogHeader className="pb-4 border-b border-border/50">
                <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Application Details
                </DialogTitle>
                <DialogDescription className="text-muted-foreground">
                  Complete information about your application
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6 pt-4">
                {/* Job Information */}
                <Card className="border-2 border-blue-200/60 dark:border-blue-700/50 bg-gradient-to-br from-blue-50/90 via-white to-indigo-50/70 dark:from-blue-950/30 dark:via-gray-900/50 dark:to-indigo-950/20 p-6 shadow-lg">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    Job Information
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Position</p>
                      <p className="text-lg font-semibold">{selectedApp.jobTitle}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Recruiter</p>
                      <p className="text-base font-medium">{selectedApp.recruiterName || selectedApp.company}</p>
                    </div>
                    <div className="flex items-center gap-4 pt-2">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Status</p>
                        <Badge className={`${statusConfig[selectedApp.status as keyof typeof statusConfig]?.color || "bg-muted text-muted-foreground"} px-3 py-1.5 text-sm shadow-md`}>
                          {getDisplayStatus(selectedApp)}
                        </Badge>
                      </div>
                      {selectedApp.interviewStatus && (
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Interview</p>
                          <Badge className={`${
                            selectedApp.interviewStatus === "scheduled" 
                              ? "bg-blue-500/20 text-blue-700 dark:text-blue-400" 
                              : "bg-green-500/20 text-green-700 dark:text-green-400"
                          }`}>
                            {selectedApp.interviewStatus === "scheduled" ? "Interview Scheduled" : "Interview Completed"}
                          </Badge>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>

                {/* Application Timeline */}
                <Card className="border-2 border-emerald-200/60 dark:border-emerald-700/50 bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/70 dark:from-emerald-950/30 dark:via-gray-900/50 dark:to-teal-950/20 p-6 shadow-lg">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    Application Timeline
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                      <div>
                        <p className="text-sm font-medium">Applied Date</p>
                        <p className="text-xs text-muted-foreground mt-1">{selectedApp.appliedDate}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
                      <div>
                        <p className="text-sm font-medium">Last Updated</p>
                        <p className="text-xs text-muted-foreground mt-1">{selectedApp.lastUpdate}</p>
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Cover Letter */}
                {selectedApp.coverLetter && (
                  <Card className="border-2 border-blue-200/60 dark:border-blue-700/50 bg-gradient-to-br from-blue-50/90 via-white to-cyan-50/70 dark:from-blue-950/30 dark:via-gray-900/50 dark:to-cyan-950/20 p-6 shadow-lg">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                      Cover Letter
                    </h3>
                    <div className="bg-white/50 dark:bg-gray-800/50 rounded-lg p-4">
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{selectedApp.coverLetter}</p>
                    </div>
                  </Card>
                )}

                {/* Application Details */}
                <Card className="border-2 border-amber-200/60 dark:border-amber-700/50 bg-gradient-to-br from-amber-50/90 via-white to-orange-50/70 dark:from-amber-950/30 dark:via-gray-900/50 dark:to-orange-950/20 p-6 shadow-lg">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <ClipboardList className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    Application Information
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    {selectedApp.fullName && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Full Name</p>
                        <p className="text-sm font-medium">{selectedApp.fullName}</p>
                      </div>
                    )}
                    {selectedApp.email && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Email</p>
                        <p className="text-sm font-medium">{selectedApp.email}</p>
                      </div>
                    )}
                    {selectedApp.phoneNumber && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Phone Number</p>
                        <p className="text-sm font-medium">{selectedApp.phoneNumber}</p>
                      </div>
                    )}
                    {selectedApp.currentJobTitle && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Current Position</p>
                        <p className="text-sm font-medium">{selectedApp.currentJobTitle}</p>
                      </div>
                    )}
                    {selectedApp.yearsOfExperience && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Years of Experience</p>
                        <p className="text-sm font-medium">{selectedApp.yearsOfExperience}</p>
                      </div>
                    )}
                    {selectedApp.cvFileName && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">CV File</p>
                        <p className="text-sm font-medium">{selectedApp.cvFileName}</p>
                      </div>
                    )}
                  </div>
                </Card>

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4 border-t border-border/50">
                  <Button
                    onClick={() => setShowDetailsDialog(false)}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-md hover:shadow-lg transition-all"
                  >
                    Close
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
