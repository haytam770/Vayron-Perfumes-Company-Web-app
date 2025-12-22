"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ThemeToggle } from "@/components/theme-toggle"
import { User } from "lucide-react"
import { BackButton } from "@/components/ui/back-button"
import { useDarkMode, getCardStyles, getTextColors } from "@/hooks/use-dark-mode"

interface Candidate {
  id: string
  fullName?: string
  candidateName?: string
  email?: string
  phoneNumber?: string
  jobTitle?: string
  jobId?: string
  company?: string
  status: string
  appliedDate: string
  profilePicture?: string
  bio?: string
  skills?: string[]
  experience?: any[]
  location?: string
  coverLetter?: string
  cvFileName?: string
  currentJobTitle?: string
  yearsOfExperience?: string
  interviewStatus?: string
  recruiterEmail?: string
}

export default function CandidatesPage() {
  const isDarkMode = useDarkMode()
  const cardStyles = getCardStyles(isDarkMode)
  const textColors = getTextColors(isDarkMode)
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [filterJob, setFilterJob] = useState<string | null>(null)
  const [filterStatus, setFilterStatus] = useState<string | null>(null)
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null)
  const [showProfileDialog, setShowProfileDialog] = useState(false)
  const [jobs, setJobs] = useState<any[]>([])
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
    loadCandidates()
    loadJobs()
    
    // Auto-refresh every 5 seconds to sync with other admins
    const interval = setInterval(() => {
      console.log("🔄 Auto-refreshing candidates (admin sync)...")
      loadCandidates()
      loadJobs()
    }, 5000)
    
    // Also refresh when page becomes visible
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        console.log("👁️ Page visible, refreshing candidates...")
        loadCandidates()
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
      const response = await fetch(`/api/jobs?_t=${Date.now()}`, {
        cache: "no-store",
      })
      const data = await response.json()
      if (response.ok && data.success && data.jobs) {
        setJobs(data.jobs)
      }
    } catch (err) {
      console.error("Error fetching jobs:", err)
    }
  }

  const loadCandidates = async () => {
    try {
      let apiUrl = "/api/admin/candidates"
      const params = new URLSearchParams()
      if (filterJob) params.append("jobId", filterJob)
      if (filterStatus) params.append("status", filterStatus)
      if (params.toString()) apiUrl += `?${params.toString()}`

      console.log("🔍 Fetching candidates from API...", apiUrl)
      const separator = apiUrl.includes("?") ? "&" : "?"
      const response = await fetch(`${apiUrl}${separator}_t=${Date.now()}`, {
        cache: "no-store",
      })
      const data = await response.json()
      console.log("📥 Candidates API Response:", data)

      if (response.ok && data.success && data.candidates) {
        setCandidates(data.candidates)
        console.log(`✅ Loaded ${data.candidates.length} candidates`)
      } else {
        console.warn("⚠️ Failed to fetch candidates")
        setCandidates([])
      }
    } catch (err) {
      console.error("❌ Error fetching candidates:", err)
      setCandidates([])
    }
  }

  useEffect(() => {
    loadCandidates()
  }, [filterJob, filterStatus])

  const handleViewProfile = (candidate: Candidate) => {
    setSelectedCandidate(candidate)
    setShowProfileDialog(true)
  }

  const statusConfig: { [key: string]: { color: string; label: string } } = {
    submitted: { color: "bg-green-500/90 text-white border-2 border-green-600 font-semibold", label: "New" },
    interview: { color: "bg-blue-500/20 text-blue-700 dark:text-blue-400", label: "Interview" },
    offer: { color: "bg-emerald-500/90 text-white border-2 border-emerald-600 font-semibold", label: "Hired" },
    rejected: { color: "bg-red-500/90 text-white border-2 border-red-600 font-semibold", label: "Rejected" },
    withdrawn: { color: "bg-gray-500/90 text-white border-2 border-gray-600 font-semibold", label: "Withdrawn" },
  }

  return (
    <div className="min-h-screen p-8 relative">
      {/* Dark Mode Toggle */}
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <BackButton />
            <h1 className="text-4xl font-bold" style={{ color: textColors.bold }}>
              Candidate Management
            </h1>
          </div>
          <p className="text-muted-foreground ml-11">View all candidates and their application details (Read-only)</p>
        </div>

        {/* Filters */}
        <div className="flex gap-4 mb-8 pb-8 border-b" style={{ borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)' }}>
          <div className="flex-1">
            <label className="text-sm text-muted-foreground mb-2 block">Filter by Job</label>
            {isMounted ? (
              <Select value={filterJob || "all"} onValueChange={(value) => setFilterJob(value === "all" ? null : value)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="All Jobs" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Jobs</SelectItem>
                  {jobs.map((job) => (
                    <SelectItem key={job.id} value={job.id}>
                      {job.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <div className="h-10 w-full rounded-md border bg-background px-3 py-2 text-sm" style={{
                backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'rgba(255, 252, 245, 0.65)',
                borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)',
              }}>
                All Jobs
              </div>
            )}
          </div>
          <div className="flex-1">
            <label className="text-sm text-muted-foreground mb-2 block">Filter by Status</label>
            {isMounted ? (
              <Select value={filterStatus || "all"} onValueChange={(value) => setFilterStatus(value === "all" ? null : value)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="submitted">New</SelectItem>
                  <SelectItem value="interview">Interview</SelectItem>
                  <SelectItem value="offer">Hired</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            ) : (
              <div className="h-10 w-full rounded-md border bg-background px-3 py-2 text-sm" style={{
                backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'rgba(255, 252, 245, 0.65)',
                borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)',
              }}>
                All Statuses
              </div>
            )}
          </div>
        </div>

        {/* Candidates List */}
        <div className="space-y-4">
          {candidates.length > 0 ? (
            candidates.map((candidate, index) => {
              const colorSchemes = [
                "border-2 border-blue-200/60 dark:border-blue-700/50 bg-gradient-to-br from-blue-50/90 via-white to-amber-50/70 dark:from-blue-950/30 dark:via-gray-900/50 dark:to-amber-950/20",
                "border-2 border-amber-200/60 dark:border-amber-700/50 bg-gradient-to-br from-amber-50/90 via-white to-blue-50/70 dark:from-amber-950/30 dark:via-gray-900/50 dark:to-blue-950/20",
              ]
              const colorScheme = colorSchemes[index % colorSchemes.length]
              // Map database status to frontend status for display
              const getDisplayStatus = (dbStatus: string) => {
                const statusLower = dbStatus.toLowerCase()
                if (statusLower === "submitted") return "submitted"
                if (statusLower === "reviewing") return "submitted" // Map reviewing to submitted for display
                if (statusLower === "interview") return "interview"
                if (statusLower === "offer") return "offer"
                if (statusLower === "rejected") return "rejected"
                if (statusLower === "withdrawn") return "withdrawn"
                return "submitted" // Default fallback
              }
              const displayStatus = getDisplayStatus(candidate.status)
              const statusInfo = statusConfig[displayStatus] || statusConfig.submitted

              return (
                <Card key={candidate.id} className={`${colorScheme} p-6 shadow-lg hover:shadow-xl transition-all duration-300`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4 flex-1">
                      {candidate.profilePicture ? (
                        <div className="w-16 h-16 rounded-lg overflow-hidden border-2 border-blue-200/50 dark:border-blue-800/50 shrink-0">
                          <img
                            src={candidate.profilePicture}
                            alt={candidate.fullName || "Profile"}
                            className="w-full h-full object-cover"
                            style={{ objectPosition: "top" }}
                          />
                        </div>
                      ) : (
                        <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-blue-600/20 to-amber-600/20 flex items-center justify-center shrink-0">
                          {(candidate.fullName || candidate.candidateName) ? (
                            <span className="text-2xl font-bold">{(candidate.fullName || candidate.candidateName)[0].toUpperCase()}</span>
                          ) : (
                            <User className="w-8 h-8 text-muted-foreground" />
                          )}
                        </div>
                      )}
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold mb-1">
                          {candidate.name || candidate.fullName || candidate.candidateName || candidate.email?.split("@")[0] || "Unknown Candidate"}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-1">
                          {candidate.jobTitle || "Position not specified"}
                        </p>
                        <p className="text-xs text-muted-foreground">{candidate.company || "Company not specified"}</p>
                        {candidate.email && (
                          <p className="text-xs text-muted-foreground mt-1">📧 {candidate.email}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Badge className={`${statusInfo.color} px-3 py-1.5 text-sm shadow-md`}>{statusInfo.label}</Badge>
                      {candidate.interviewStatus && (
                        <Badge className={
                          candidate.interviewStatus === "scheduled"
                            ? "bg-blue-500/20 text-blue-700 dark:text-blue-400"
                            : "bg-green-500/20 text-green-700 dark:text-green-400"
                        }>
                          {candidate.interviewStatus === "scheduled" ? "Interview Scheduled" : "Interview Completed"}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t" style={{ borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)' }}>
                    <div className="text-sm" style={{ color: textColors.secondary }}>
                      Applied: {candidate.appliedDate}
                    </div>
                    <Button
                      size="sm"
                      onClick={() => handleViewProfile(candidate)}
                      className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700 shadow-md"
                    >
                      View Profile
                    </Button>
                  </div>
                </Card>
              )
            })
          ) : (
            <Card className="p-8 text-center" style={cardStyles}>
              <p style={{ color: textColors.secondary }}>No candidates found</p>
            </Card>
          )}
        </div>
      </div>

      {/* Profile Dialog */}
      <Dialog open={showProfileDialog} onOpenChange={setShowProfileDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" style={cardStyles}>
          {selectedCandidate && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold" style={{ color: textColors.bold }}>
                  Candidate Profile
                </DialogTitle>
                <DialogDescription>View candidate details and application information (Read-only)</DialogDescription>
              </DialogHeader>

              <div className="space-y-6 pt-4">
                {/* Profile Header */}
                <Card className="p-6" style={cardStyles}>
                  <div className="flex items-start gap-4">
                    {selectedCandidate.profilePicture ? (
                      <div className="w-24 h-24 rounded-lg overflow-hidden border-2 border-blue-200/50 dark:border-blue-800/50 shrink-0">
                        <img
                          src={selectedCandidate.profilePicture}
                          alt={selectedCandidate.name || selectedCandidate.fullName || selectedCandidate.candidateName || "Profile"}
                          className="w-full h-full object-cover"
                          style={{ objectPosition: "top" }}
                        />
                      </div>
                    ) : (
                      <div className="w-24 h-24 rounded-lg bg-gradient-to-br from-blue-600/20 to-amber-600/20 flex items-center justify-center shrink-0">
                        {(selectedCandidate.name || selectedCandidate.fullName || selectedCandidate.candidateName) ? (
                          <span className="text-4xl font-bold">{(selectedCandidate.name || selectedCandidate.fullName || selectedCandidate.candidateName)[0].toUpperCase()}</span>
                        ) : (
                          <User className="w-12 h-12 text-muted-foreground" />
                        )}
                      </div>
                    )}
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold mb-2">
                        {selectedCandidate.name || selectedCandidate.fullName || selectedCandidate.candidateName || selectedCandidate.email?.split("@")[0] || "Unknown Candidate"}
                      </h3>
                      <p className="text-muted-foreground mb-2">{selectedCandidate.currentJobTitle || "Job Seeker"}</p>
                      <div className="flex gap-2">
                        {(() => {
                          const getDisplayStatus = (dbStatus: string) => {
                            const statusLower = dbStatus.toLowerCase()
                            if (statusLower === "submitted") return "submitted"
                            if (statusLower === "reviewing") return "submitted"
                            if (statusLower === "interview") return "interview"
                            if (statusLower === "offer") return "offer"
                            if (statusLower === "rejected") return "rejected"
                            if (statusLower === "withdrawn") return "withdrawn"
                            return "submitted"
                          }
                          const displayStatus = getDisplayStatus(selectedCandidate.status)
                          const statusInfo = statusConfig[displayStatus] || statusConfig.submitted
                          return (
                            <Badge className={`${statusInfo.color} px-3 py-1.5 text-sm shadow-md`}>
                              {statusInfo.label}
                            </Badge>
                          )
                        })()}
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Application Details */}
                <Card className="p-6" style={cardStyles}>
                  <h3 className="text-lg font-semibold mb-4">Application Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Position Applied</p>
                      <p className="text-sm font-medium">{selectedCandidate.jobTitle || ""}</p>
                    </div>
                    {selectedCandidate.company && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Company</p>
                        <p className="text-sm font-medium">{selectedCandidate.company}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Applied Date</p>
                      <p className="text-sm font-medium">{selectedCandidate.appliedDate}</p>
                    </div>
                    {selectedCandidate.email && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Email</p>
                        <p className="text-sm font-medium">{selectedCandidate.email}</p>
                      </div>
                    )}
                    {selectedCandidate.phoneNumber && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Phone</p>
                        <p className="text-sm font-medium">{selectedCandidate.phoneNumber}</p>
                      </div>
                    )}
                    {selectedCandidate.location && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Location</p>
                        <p className="text-sm font-medium">{selectedCandidate.location}</p>
                      </div>
                    )}
                  </div>
                </Card>

                {/* Bio */}
                {selectedCandidate.bio && (
                  <Card className="p-6" style={cardStyles}>
                    <h3 className="text-lg font-semibold mb-4">About</h3>
                    <p className="text-sm leading-relaxed">{selectedCandidate.bio}</p>
                  </Card>
                )}

                {/* Skills */}
                {selectedCandidate.skills && selectedCandidate.skills.length > 0 && (
                  <Card className="p-6" style={cardStyles}>
                    <h3 className="text-lg font-semibold mb-4">Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedCandidate.skills.map((skill, idx) => (
                        <Badge key={idx} className="bg-blue-600/20 text-blue-700 dark:text-blue-400 border border-blue-300/50">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </Card>
                )}

                {/* Cover Letter */}
                {selectedCandidate.coverLetter && (
                  <Card className="p-6" style={cardStyles}>
                    <h3 className="text-lg font-semibold mb-4">Cover Letter</h3>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{selectedCandidate.coverLetter}</p>
                  </Card>
                )}

                {/* Interview Notes (if available) */}
                {(selectedCandidate as any).interviewNotes && (
                  <Card className="p-6" style={cardStyles}>
                    <h3 className="text-lg font-semibold mb-4">Interview Notes</h3>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{(selectedCandidate as any).interviewNotes}</p>
                    <p className="text-xs text-muted-foreground mt-2">Note: Admin cannot modify candidate status. Only recruiters can make hiring decisions.</p>
                  </Card>
                )}

                <div className="flex gap-3 pt-4 border-t" style={{ borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)' }}>
                  <Button
                    onClick={() => setShowProfileDialog(false)}
                    className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700"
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

