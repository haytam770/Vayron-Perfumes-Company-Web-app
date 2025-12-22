"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { useRouter } from "next/navigation"
import { InterviewScheduler } from "@/components/interviews/interview-scheduler"
import { ThemeToggle } from "@/components/theme-toggle"
import { Star, User, X } from "lucide-react"
import { BackButton } from "@/components/ui/back-button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"

interface Candidate {
  id: string
  name: string
  title: string
  location: string
  skills: string[]
  rating: number
  status: "new" | "applied" | "rejected" | "interested"
  profilePicture?: string
  email?: string
  phoneNumber?: string
  appliedDate?: string
  jobTitle?: string
  company?: string
  interviewStatus?: "scheduled" | "completed" | null
}

import { useDarkMode, getCardStyles, getTextColors } from "@/hooks/use-dark-mode"

export default function CandidatesPage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [schedulerOpen, setSchedulerOpen] = useState(false)
  const isDarkMode = useDarkMode()
  const cardStyles = getCardStyles(isDarkMode)
  const textColors = getTextColors(isDarkMode)
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null)
  const [profileDialogOpen, setProfileDialogOpen] = useState(false)
  const [viewingCandidateProfile, setViewingCandidateProfile] = useState<any>(null)
  const [contactDialogOpen, setContactDialogOpen] = useState(false)
  const [contactingCandidate, setContactingCandidate] = useState<Candidate | null>(null)
  const [contactSubject, setContactSubject] = useState("Invitation to Interview")
  const [contactMessage, setContactMessage] = useState("")
  const [isSending, setIsSending] = useState(false)
  const { toast } = useToast()

  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fetch candidates from API instead of localStorage
    const fetchCandidates = async () => {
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
        console.log("🔍 Candidates Page - Fetching applications for:", normalizedEmail)

        // Fetch applications and interviews in parallel
        const applicationsUrl = `/api/applications?recruiterEmail=${encodeURIComponent(normalizedEmail)}`
        const interviewsUrl = `/api/interviews?recruiterEmail=${encodeURIComponent(normalizedEmail)}`

        const [applicationsResponse, interviewsResponse] = await Promise.all([
          fetch(applicationsUrl, { method: "GET", headers: { "Content-Type": "application/json" } }),
          fetch(interviewsUrl, { method: "GET", headers: { "Content-Type": "application/json" } }),
        ])

        const [applicationsData, interviewsData] = await Promise.all([
          applicationsResponse.json(),
          interviewsResponse.json(),
        ])

        console.log("📥 Applications API Response:", applicationsData)
        console.log("📥 Interviews API Response:", interviewsData)

        if (!applicationsResponse.ok) {
          throw new Error(applicationsData.error || "Failed to fetch applications")
        }

        const recruiterApplications = applicationsData.success && applicationsData.applications ? applicationsData.applications : []
        const interviews = interviewsData.success && interviewsData.interviews ? interviewsData.interviews : []

        console.log(`✅ Found ${recruiterApplications.length} applications and ${interviews.length} interviews`)

        // Deduplicate interviews by ID first
        const uniqueInterviews = interviews.reduce((acc: any[], interview: any) => {
          const exists = acc.find((i) => i.id === interview.id)
          if (!exists) {
            acc.push(interview)
          } else {
            console.warn(`⚠️ Duplicate interview found in candidates page: ${interview.id}, skipping...`)
          }
          return acc
        }, [])

        // Create a map of application IDs to interviews for quick lookup
        const interviewMap = new Map()
        uniqueInterviews.forEach((interview: any) => {
          // Map interview by applicationId (which is stored as candidateId in the formatted interview)
          interviewMap.set(interview.candidateId, interview)
        })

        // Format candidates from applications
        const formattedCandidates: Candidate[] = recruiterApplications.map((app: any) => {
          const interview = interviewMap.get(app.id)
          const candidateRating = interview?.rating || 0
          
          return {
            id: app.id,
            name: app.fullName || app.candidateName || "Unknown",
            title: app.currentJobTitle || app.jobTitle || "Job Seeker",
            location: app.location || "Not specified",
            skills: app.skills || [],
            rating: candidateRating,
            status: app.status === "submitted" || app.status === "applied" ? "new" : (app.status || "new"),
            profilePicture: app.profilePicture || "",
            email: app.email || app.applicantEmail || "",
            phoneNumber: app.phoneNumber || "",
            appliedDate: app.appliedDate || "",
            jobTitle: app.jobTitle || "",
            company: app.company || "",
            interviewStatus: interview?.status || null,
          }
        })

        setCandidates(formattedCandidates)
      } catch (err) {
        console.error("❌ Error fetching candidates:", err)
        setCandidates([])
      } finally {
        setLoading(false)
      }
    }

    fetchCandidates()
  }, [])

  const statusConfig: { [key: string]: { color: string; label: string } } = {
    new: { color: "bg-green-500/90 text-white border-2 border-green-600 font-semibold", label: "New" },
    applied: { color: "bg-green-500/90 text-white border-2 border-green-600 font-semibold", label: "New" },
    rejected: { color: "bg-red-500/90 text-white border-2 border-red-600 font-semibold", label: "Rejected" },
    hired: { color: "bg-emerald-500/90 text-white border-2 border-emerald-600 font-semibold", label: "Hired" },
    interested: { color: "bg-green-500/90 text-white border-2 border-green-600 font-semibold", label: "Interested" },
  }

  const filteredCandidates = candidates.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.location && c.location.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  const handleViewProfile = async (candidate: Candidate) => {
    // Fetch candidate profile from API
    try {
      const candidateEmail = candidate.email
      if (!candidateEmail) {
        // Use candidate data as fallback if no email
        setViewingCandidateProfile({
          firstName: candidate.name.split(' ')[0] || candidate.name,
          lastName: candidate.name.split(' ').slice(1).join(' ') || '',
          email: candidate.email || '',
          phone: candidate.phoneNumber || '',
          location: candidate.location || '',
          bio: '',
          skills: candidate.skills || [],
          experience: [],
          profilePicture: candidate.profilePicture || '',
        })
        setProfileDialogOpen(true)
        return
      }

      // Fetch profile from API
      const profileUrl = `/api/profile?userEmail=${encodeURIComponent(candidateEmail)}`
      const response = await fetch(profileUrl, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      })

      const data = await response.json()
      
      if (response.ok && data.success && data.profile) {
        // Use profile from API
        setViewingCandidateProfile({
          firstName: data.profile.firstName || candidate.name.split(' ')[0] || candidate.name,
          lastName: data.profile.lastName || candidate.name.split(' ').slice(1).join(' ') || '',
          email: data.profile.email || candidate.email || '',
          phone: data.profile.phone || candidate.phoneNumber || '',
          location: data.profile.location || candidate.location || '',
          bio: data.profile.bio || '',
          skills: data.profile.skills || candidate.skills || [],
          experience: data.profile.experience || [],
          profilePicture: data.profile.profilePicture || candidate.profilePicture || '',
        })
      } else {
        // Use candidate data as fallback
        setViewingCandidateProfile({
          firstName: candidate.name.split(' ')[0] || candidate.name,
          lastName: candidate.name.split(' ').slice(1).join(' ') || '',
          email: candidate.email || '',
          phone: candidate.phoneNumber || '',
          location: candidate.location || '',
          bio: '',
          skills: candidate.skills || [],
          experience: [],
          profilePicture: candidate.profilePicture || '',
        })
      }
      setProfileDialogOpen(true)
    } catch (err) {
      console.error("Error fetching candidate profile:", err)
      // Use candidate data as fallback
      setViewingCandidateProfile({
        firstName: candidate.name.split(' ')[0] || candidate.name,
        lastName: candidate.name.split(' ').slice(1).join(' ') || '',
        email: candidate.email || '',
        phone: candidate.phoneNumber || '',
        location: candidate.location || '',
        bio: '',
        skills: candidate.skills || [],
        experience: [],
        profilePicture: candidate.profilePicture || '',
      })
      setProfileDialogOpen(true)
    }
  }

  const handleContact = (candidate: Candidate) => {
    setContactingCandidate(candidate)
    // Pre-fill message template
    const messageTemplate = `Dear ${candidate.name},\n\nWe were impressed by your profile and would like to invite you for an interview. Your experience and skills align well with what we're looking for.\n\nPlease let us know your availability, and we can schedule a time that works for you.\n\nBest regards,\nRecruitment Team`
    setContactMessage(messageTemplate)
    setContactSubject("Invitation to Interview")
    setContactDialogOpen(true)
  }

  const handleSendMessage = async () => {
    if (!contactingCandidate) return
    
    setIsSending(true)
    
    // Simulate sending (wait 1 second)
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    setIsSending(false)
    setContactDialogOpen(false)
    
    // Show success toast
    toast({
      title: "Message Sent!",
      description: `Message sent to ${contactingCandidate.name}!`,
    })
    
    // Reset form
    setContactingCandidate(null)
    setContactSubject("Invitation to Interview")
    setContactMessage("")
  }

  return (
    <div className="min-h-screen bg-transparent text-foreground p-8 relative">
      {/* Dark Mode Toggle */}
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>
      <div className="max-w-6xl mx-auto">
        {/* Header - Sits directly on background */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <BackButton />
            <h1 className="text-3xl font-bold" style={{ color: textColors.bold }}>Candidates</h1>
          </div>
          <p className="ml-11" style={{ color: textColors.secondary }}>Your saved and contacted candidates</p>
        </div>

        {/* Search */}
        <div className="mb-8">
          <Input
            placeholder="Search candidates by name, title, or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-input border-border max-w-md"
          />
        </div>

        {/* Candidates Grid - Floating Cards */}
        {loading ? (
          <Card className="p-12 text-center border-2 border-emerald-200/60 dark:border-emerald-700/50 bg-gradient-to-br from-emerald-50 via-white to-teal-50/50 dark:from-emerald-950/30 dark:via-gray-900/50 dark:to-teal-950/20" style={{
            ...cardStyles,
            backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'transparent',
          }}>
            <p style={{ color: textColors.secondary }}>Loading candidates...</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCandidates.map((candidate, index) => {
            return (
            <Card 
              key={candidate.id} 
              className="p-6 hover:scale-[1.02] transition-all duration-300 animate-fade-in border-2 border-emerald-200/60 dark:border-emerald-700/50 bg-gradient-to-br from-emerald-50 via-white to-teal-50/50 dark:from-emerald-950/30 dark:via-gray-900/50 dark:to-teal-950/20"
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
              <div className="flex items-start gap-4 mb-4">
                {candidate.profilePicture ? (
                  <div className="w-16 h-16 rounded-lg overflow-hidden border-2 border-border shadow-sm shrink-0 bg-muted">
                    <img
                      src={candidate.profilePicture}
                      alt={candidate.name}
                      className="w-full h-full object-cover"
                      style={{ 
                        objectPosition: "top",
                        imageRendering: "auto",
                        objectFit: "cover"
                      }}
                    />
                  </div>
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-primary/20 flex items-center justify-center text-2xl shrink-0 border-2 border-border">
                    {candidate.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-lg mb-1 truncate" style={{ color: textColors.bold }}>{candidate.name}</h3>
                  <p className="text-sm truncate" style={{ color: textColors.secondary }}>{candidate.title}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm mb-4" style={{ color: textColors.secondary }}>
                <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="truncate">{candidate.location}</span>
              </div>

              {candidate.skills && candidate.skills.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-medium mb-2" style={{ color: textColors.secondary }}>Skills</p>
                  <div className="flex flex-wrap gap-1.5">
                    {candidate.skills.slice(0, 3).map((skill, idx) => (
                      <Badge key={idx} className="bg-green-500/10 text-green-700 dark:text-green-400 border border-green-500/20 text-xs px-2 py-0.5">
                        {skill}
                      </Badge>
                    ))}
                    {candidate.skills.length > 3 && (
                      <Badge className="bg-muted text-muted-foreground text-xs px-2 py-0.5">
                        +{candidate.skills.length - 3}
                      </Badge>
                    )}
                  </div>
                </div>
              )}

              {candidate.rating > 0 && (
                <div className="mb-4">
                  <p className="text-xs font-medium mb-2" style={{ color: textColors.secondary }}>Rating</p>
                  <div className="flex gap-1 items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star 
                        key={i} 
                        className={`w-4 h-4 ${i < candidate.rating ? "text-amber-500 fill-amber-500" : "text-muted-foreground/30"}`}
                      />
                    ))}
                    <span className="ml-2 text-xs" style={{ color: textColors.secondary }}>
                      ({candidate.rating}/5)
                    </span>
                  </div>
                </div>
              )}

              <div className="mb-4 flex flex-col items-end gap-3">
                {/* Status Badges - Right Aligned */}
                <div className="flex flex-wrap gap-2 justify-end">
                  <Badge className={`${statusConfig[candidate.status as keyof typeof statusConfig]?.color || statusConfig.new.color} px-3 py-1.5 text-sm shadow-md`}>
                    {statusConfig[candidate.status as keyof typeof statusConfig]?.label || "New"}
                  </Badge>
                  {candidate.interviewStatus === "scheduled" && (
                    <Badge className="bg-blue-500/20 text-blue-700 dark:text-blue-400 border border-blue-500/30">
                      Interview Scheduled
                    </Badge>
                  )}
                  {candidate.interviewStatus === "completed" && (
                    <Badge className="bg-green-500/20 text-green-700 dark:text-green-400 border border-green-500/30">
                      Interview Completed
                    </Badge>
                  )}
                </div>

                {/* View Profile Button - Right Aligned */}
                <Button 
                  size="sm" 
                  className="bg-gradient-to-r from-amber-500 to-yellow-500 text-white hover:from-amber-600 hover:to-yellow-600 shadow-md hover:shadow-lg transition-all"
                  onClick={() => handleViewProfile(candidate)}
                >
                  View Profile
                </Button>
              </div>

              <div className="flex gap-2 mt-4">
                {!candidate.interviewStatus && (
                  <Button 
                    size="sm" 
                    className="bg-gradient-to-r from-amber-600 to-amber-500 text-white hover:from-amber-700 hover:to-amber-600 flex-1 shadow-md hover:shadow-lg transition-all"
                    onClick={() => {
                      setSelectedCandidate(candidate)
                      setSchedulerOpen(true)
                    }}
                  >
                    Schedule Interview
                  </Button>
                )}
                <Button 
                  size="sm" 
                  className="bg-gradient-to-r from-blue-600 to-blue-500 text-white hover:from-blue-700 hover:to-blue-600 flex-1 shadow-md hover:shadow-lg transition-all"
                  onClick={() => handleContact(candidate)}
                >
                  Contact
                </Button>
              </div>
            </Card>
            )
          })}
          </div>
        )}

        {!loading && filteredCandidates.length === 0 && (
          <Card className="border-2 border-teal-200/40 dark:border-teal-700/30 bg-gradient-to-br from-teal-50/50 via-white to-emerald-50/30 dark:from-teal-950/20 dark:via-gray-900/50 dark:to-emerald-950/10 p-8 text-center shadow-sm">
            <p style={{ color: textColors.secondary }}>
              {searchQuery ? "No candidates found matching your search" : "No candidates found"}
            </p>
            <p className="text-sm mt-2" style={{ color: textColors.secondary }}>
              Candidates will appear here when job seekers apply to your posted jobs.
            </p>
          </Card>
        )}
      </div>

      {/* Interview Scheduler */}
      {selectedCandidate && (
        <InterviewScheduler
          open={schedulerOpen}
          onOpenChange={setSchedulerOpen}
          candidateId={selectedCandidate.id}
          candidateName={selectedCandidate.name}
          jobTitle={selectedCandidate.jobTitle}
          onSchedule={async () => {
            // Refresh candidates list from API
            console.log("🔄 Refreshing candidates after interview scheduled...")
            try {
              const recruiterEmail = localStorage.getItem("userEmail")
              if (recruiterEmail) {
                const normalizedEmail = recruiterEmail.trim().toLowerCase()
                
                // Fetch applications and interviews again
                const [applicationsResponse, interviewsResponse] = await Promise.all([
                  fetch(`/api/applications?recruiterEmail=${encodeURIComponent(normalizedEmail)}`, {
                    method: "GET",
                    headers: { "Content-Type": "application/json" },
                  }),
                  fetch(`/api/interviews?recruiterEmail=${encodeURIComponent(normalizedEmail)}`, {
                    method: "GET",
                    headers: { "Content-Type": "application/json" },
                  }),
                ])

                const [applicationsData, interviewsData] = await Promise.all([
                  applicationsResponse.json(),
                  interviewsResponse.json(),
                ])

                if (applicationsResponse.ok && applicationsData.success && applicationsData.applications) {
                  const interviews = interviewsData.success && interviewsData.interviews ? interviewsData.interviews : []
                  const interviewMap = new Map()
                  interviews.forEach((interview: any) => {
                    interviewMap.set(interview.candidateId, interview)
                  })

                  const formattedCandidates: Candidate[] = applicationsData.applications.map((app: any) => {
                    const interview = interviewMap.get(app.id)
                    return {
                      id: app.id,
                      name: app.fullName || app.candidateName || "Unknown",
                      title: app.currentJobTitle || app.jobTitle || "Job Seeker",
                      location: app.location || "Not specified",
                      skills: app.skills || [],
                      rating: interview?.rating || 0,
                      status: app.status === "submitted" || app.status === "applied" ? "new" : (app.status || "new"),
                      profilePicture: app.profilePicture || "",
                      email: app.email || app.applicantEmail || "",
                      phoneNumber: app.phoneNumber || "",
                      appliedDate: app.appliedDate || "",
                      jobTitle: app.jobTitle || "",
                      company: app.company || "",
                      interviewStatus: interview?.status || null,
                    }
                  })

                  setCandidates(formattedCandidates)
                }
              }
            } catch (err) {
              console.error("Error refreshing candidates:", err)
            }
          }}
        />
      )}

      {/* Candidate Profile Dialog */}
      <Dialog open={profileDialogOpen} onOpenChange={setProfileDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold" style={{ color: textColors.bold }}>
              Candidate Profile
            </DialogTitle>
            <DialogDescription style={{ color: textColors.secondary }}>
              {viewingCandidateProfile?.firstName} {viewingCandidateProfile?.lastName}'s complete profile
            </DialogDescription>
          </DialogHeader>

          {viewingCandidateProfile && (
            <div className="space-y-6 mt-4">
              {/* Profile Header */}
              <div className="flex items-start gap-6 pb-6 border-b-0" style={{ borderBottom: `2px solid ${isDarkMode ? 'rgba(0, 0, 0, 0.3)' : 'rgba(0, 0, 0, 0.1)'}` }}>
                {viewingCandidateProfile.profilePicture ? (
                  <div className="w-32 h-32 rounded-lg overflow-hidden border-0 shadow-md bg-muted shrink-0" style={{ border: `2px solid ${isDarkMode ? 'rgba(212, 175, 55, 0.5)' : 'rgba(212, 175, 55, 0.4)'}` }}>
                    <img
                      src={viewingCandidateProfile.profilePicture}
                      alt="Profile"
                      className="w-full h-full"
                      style={{ 
                        objectPosition: "top",
                        imageRendering: "auto",
                        objectFit: "cover"
                      }}
                    />
                  </div>
                ) : (
                  <div className="w-32 h-32 rounded-lg bg-primary/20 flex items-center justify-center text-4xl shrink-0 border-0" style={{ border: `2px solid ${isDarkMode ? 'rgba(212, 175, 55, 0.5)' : 'rgba(212, 175, 55, 0.4)'}` }}>
                    {(viewingCandidateProfile.firstName || 'U').charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="flex-1">
                  <h2 className="text-2xl font-bold mb-2" style={{ color: textColors.bold }}>
                    {viewingCandidateProfile.firstName} {viewingCandidateProfile.lastName}
                  </h2>
                  {viewingCandidateProfile.email && (
                    <p className="text-sm mb-1" style={{ color: textColors.secondary }}>
                      {viewingCandidateProfile.email}
                    </p>
                  )}
                  {viewingCandidateProfile.phone && (
                    <p className="text-sm mb-1" style={{ color: textColors.secondary }}>
                      {viewingCandidateProfile.phone}
                    </p>
                  )}
                  {viewingCandidateProfile.location && (
                    <p className="text-sm" style={{ color: textColors.secondary }}>
                      📍 {viewingCandidateProfile.location}
                    </p>
                  )}
                </div>
              </div>

              {/* Bio */}
              {viewingCandidateProfile.bio && (
                <div className="pb-6 border-b-0" style={{ borderBottom: `2px solid ${isDarkMode ? 'rgba(0, 0, 0, 0.3)' : 'rgba(0, 0, 0, 0.1)'}` }}>
                  <h3 className="text-lg font-semibold mb-3" style={{ color: textColors.bold }}>About</h3>
                  <p className="text-sm whitespace-pre-wrap" style={{ color: textColors.primary }}>
                    {viewingCandidateProfile.bio}
                  </p>
                </div>
              )}

              {/* Skills */}
              {viewingCandidateProfile.skills && viewingCandidateProfile.skills.length > 0 && (
                <div className="pb-6 border-b-0" style={{ borderBottom: `2px solid ${isDarkMode ? 'rgba(0, 0, 0, 0.3)' : 'rgba(0, 0, 0, 0.1)'}` }}>
                  <h3 className="text-lg font-semibold mb-3" style={{ color: textColors.bold }}>Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {viewingCandidateProfile.skills.map((skill: string, idx: number) => (
                      <Badge key={idx} className="bg-green-500/10 text-green-700 dark:text-green-400 border border-green-500/20">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Experience */}
              {viewingCandidateProfile.experience && viewingCandidateProfile.experience.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-3" style={{ color: textColors.bold }}>Experience</h3>
                  <div className="space-y-4">
                    {viewingCandidateProfile.experience.map((exp: any) => (
                      <div 
                        key={exp.id || exp.title}
                        className="border-0 rounded-lg p-4 transition-all duration-200"
                        style={{
                          border: `2px solid ${isDarkMode ? 'rgba(212, 175, 55, 0.6)' : 'rgba(212, 175, 55, 0.5)'}`,
                          boxShadow: isDarkMode 
                            ? '0 2px 8px 0 rgba(212, 175, 55, 0.15)' 
                            : '0 2px 8px 0 rgba(212, 175, 55, 0.12)',
                        }}
                      >
                        <h4 className="font-semibold mb-1" style={{ color: textColors.bold }}>{exp.title}</h4>
                        <p className="text-sm mb-1" style={{ color: textColors.secondary }}>{exp.company}</p>
                        <p className="text-xs mb-2" style={{ color: textColors.secondary }}>{exp.duration || `${exp.startDate} - ${exp.endDate || 'Present'}`}</p>
                        {exp.description && (
                          <p className="text-sm whitespace-pre-wrap" style={{ color: textColors.primary }}>
                            {exp.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(!viewingCandidateProfile.experience || viewingCandidateProfile.experience.length === 0) && 
               (!viewingCandidateProfile.skills || viewingCandidateProfile.skills.length === 0) && 
               !viewingCandidateProfile.bio && (
                <p className="text-sm text-center py-8" style={{ color: textColors.secondary }}>
                  No additional profile information available.
                </p>
              )}
            </div>
          )}

          <div className="flex justify-end mt-6">
            <Button
              variant="outline"
              onClick={() => setProfileDialogOpen(false)}
              className="border-border bg-transparent"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Contact Simulation Modal */}
      <Dialog open={contactDialogOpen} onOpenChange={setContactDialogOpen}>
        <DialogContent 
          className="max-w-2xl"
          style={{
            backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.95)' : 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: isDarkMode ? '1px solid rgba(255, 255, 255, 0.15)' : '1px solid rgba(255, 255, 255, 0.4)',
            boxShadow: isDarkMode ? '0 8px 32px 0 rgba(0, 0, 0, 0.5)' : '0 8px 32px 0 rgba(0, 0, 0, 0.1)',
          }}
        >
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold" style={{ color: textColors.bold }}>
              Contact {contactingCandidate?.name || "Candidate"}
            </DialogTitle>
            <DialogDescription style={{ color: textColors.secondary }}>
              Send a message to the candidate
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            {/* To Field - Read-only */}
            <div className="space-y-2">
              <Label htmlFor="contact-to" className="text-sm font-medium" style={{ color: textColors.bold }}>
                To
              </Label>
              <Input
                id="contact-to"
                value={contactingCandidate?.email || `${contactingCandidate?.name || ""} (${contactingCandidate?.email || "No email"})`}
                readOnly
                className="bg-muted/50 border-border cursor-not-allowed"
                style={{ color: textColors.secondary }}
              />
            </div>

            {/* Subject Field */}
            <div className="space-y-2">
              <Label htmlFor="contact-subject" className="text-sm font-medium" style={{ color: textColors.bold }}>
                Subject
              </Label>
              <Input
                id="contact-subject"
                value={contactSubject}
                onChange={(e) => setContactSubject(e.target.value)}
                className="bg-input border-border"
                style={{ color: textColors.primary }}
                placeholder="Invitation to Interview"
              />
            </div>

            {/* Message Field */}
            <div className="space-y-2">
              <Label htmlFor="contact-message" className="text-sm font-medium" style={{ color: textColors.bold }}>
                Message
              </Label>
              <Textarea
                id="contact-message"
                value={contactMessage}
                onChange={(e) => setContactMessage(e.target.value)}
                className="bg-input border-border min-h-[200px]"
                style={{ color: textColors.primary }}
                placeholder="Enter your message here..."
                rows={8}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                className="flex-1 border-border bg-transparent"
                onClick={() => {
                  setContactDialogOpen(false)
                  setContactingCandidate(null)
                  setContactSubject("Invitation to Interview")
                  setContactMessage("")
                }}
                disabled={isSending}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 bg-gradient-to-r from-[#D4AF37] to-[#F4D03F] text-black hover:from-[#C19B2F] hover:to-[#E4C02F] shadow-md hover:shadow-lg transition-all font-semibold"
                onClick={handleSendMessage}
                disabled={isSending || !contactMessage.trim()}
              >
                {isSending ? "Sending..." : "Send Message"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
