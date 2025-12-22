"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ThemeToggle } from "@/components/theme-toggle"
import { BackButton } from "@/components/ui/back-button"
import { Star } from "lucide-react"

interface Interview {
  id: string
  candidateId: string
  candidateName: string
  jobTitle: string
  date: string
  time: string
  type: "online" | "in-person"
  location: string
  message?: string
  status: "scheduled" | "completed"
  createdAt: string
  notes?: string
  outcome?: "rejected" | "hired" | null
  rating?: number
}

import { useDarkMode, getCardStyles, getTextColors } from "@/hooks/use-dark-mode"

export default function InterviewsPage() {
  const isDarkMode = useDarkMode()
  const cardStyles = getCardStyles(isDarkMode)
  const textColors = getTextColors(isDarkMode)
  const [interviews, setInterviews] = useState<Interview[]>([])
  const [selectedInterview, setSelectedInterview] = useState<Interview | null>(null)
  const [notes, setNotes] = useState("")
  const [showNotesDialog, setShowNotesDialog] = useState(false)
  const [rating, setRating] = useState(0)

  const [loading, setLoading] = useState(true)

  const loadInterviews = async () => {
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
      console.log("🔍 Interviews Page - Fetching interviews for:", normalizedEmail)

      const interviewsUrl = `/api/interviews?recruiterEmail=${encodeURIComponent(normalizedEmail)}`

      const response = await fetch(interviewsUrl, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      })

      const data = await response.json()
      console.log("📥 Interviews API Response:", data)

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch interviews")
      }

      if (data.success && data.interviews) {
        console.log(`✅ Found ${data.interviews.length} interviews`)
        
        // Deduplicate interviews by ID to prevent duplicates
        const uniqueInterviews = data.interviews.reduce((acc: Interview[], interview: Interview) => {
          const exists = acc.find((i) => i.id === interview.id)
          if (!exists) {
            acc.push(interview)
          } else {
            console.warn(`⚠️ Duplicate interview found: ${interview.id}, skipping...`)
          }
          return acc
        }, [] as Interview[])
        
        console.log(`✅ After deduplication: ${uniqueInterviews.length} unique interviews`)
        setInterviews(uniqueInterviews)
      } else {
        console.warn("⚠️ API returned unexpected format:", data)
        setInterviews([])
      }
    } catch (err) {
      console.error("❌ Error fetching interviews:", err)
      setInterviews([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadInterviews()
  }, [])

  const upcomingInterviews = interviews
    .filter((i) => i.status === "scheduled")
    .sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time}`)
      const dateB = new Date(`${b.date}T${b.time}`)
      return dateA.getTime() - dateB.getTime()
    })

  const completedInterviews = interviews
    .filter((i) => i.status === "completed")
    .sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time}`)
      const dateB = new Date(`${b.date}T${b.time}`)
      return dateB.getTime() - dateA.getTime()
    })

  const handleCompleteInterview = async (interviewId: string) => {
    try {
      const recruiterEmail = localStorage.getItem("userEmail")
      if (!recruiterEmail) {
        alert("Please log in to complete interviews.")
        return
      }

      console.log("📤 Marking interview as completed...", interviewId)

      const normalizedEmail = recruiterEmail.trim().toLowerCase()
      const apiUrl = `/api/interviews/${interviewId}?recruiterEmail=${encodeURIComponent(normalizedEmail)}`

      const response = await fetch(apiUrl, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: "completed",
        }),
      })

      const data = await response.json()
      console.log("📥 Complete Interview API Response:", data)

      if (!response.ok) {
        throw new Error(data.error || "Failed to complete interview")
      }

      console.log("✅ Interview marked as completed successfully")
      
      // Reload interviews to reflect the change
      await loadInterviews()
    } catch (error) {
      console.error("❌ Error completing interview:", error)
      alert(error instanceof Error ? error.message : "Failed to complete interview. Please try again.")
    }
  }

  const handleSaveNotes = async () => {
    if (!selectedInterview) return

    try {
      const recruiterEmail = localStorage.getItem("userEmail")
      if (!recruiterEmail) {
        alert("Please log in to save notes.")
        return
      }

      console.log("📤 Saving interview notes...", {
        interviewId: selectedInterview.id,
        hasNotes: !!notes.trim(),
        rating,
        currentStatus: selectedInterview.status,
      })

      const normalizedEmail = recruiterEmail.trim().toLowerCase()
      const apiUrl = `/api/interviews/${selectedInterview.id}?recruiterEmail=${encodeURIComponent(normalizedEmail)}`

      // Prepare update data
      const updateData: any = {
        notes: notes.trim() || null,
        rating: rating || null,
      }

      // If notes are being saved and interview is still scheduled, automatically mark as completed
      if (notes.trim() !== "" && selectedInterview.status === "scheduled") {
        updateData.status = "completed"
        console.log("📝 Auto-marking interview as completed since notes were added")
      }

      const response = await fetch(apiUrl, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updateData),
      })

      const data = await response.json()
      console.log("📥 Save Notes API Response:", data)

      if (!response.ok) {
        throw new Error(data.error || "Failed to save notes")
      }

      console.log("✅ Notes saved successfully")

      // Reload interviews to reflect the saved notes and status change
      await loadInterviews()

      setShowNotesDialog(false)
      setNotes("")
      setRating(0)
      setSelectedInterview(null)
    } catch (error) {
      console.error("❌ Error saving notes:", error)
      alert(error instanceof Error ? error.message : "Failed to save notes. Please try again.")
    }
  }

  const handlePostInterviewAction = async (interviewId: string, action: "rejected" | "hired") => {
    try {
      const recruiterEmail = localStorage.getItem("userEmail")
      if (!recruiterEmail) {
        alert("Please log in to perform this action.")
        return
      }

      console.log("📤 Updating interview outcome...", { interviewId, action })

      const normalizedEmail = recruiterEmail.trim().toLowerCase()
      const apiUrl = `/api/interviews/${interviewId}?recruiterEmail=${encodeURIComponent(normalizedEmail)}`

      const response = await fetch(apiUrl, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          outcome: action,
        }),
      })

      const data = await response.json()
      console.log("📥 Post-Interview Action API Response:", data)

      if (!response.ok) {
        throw new Error(data.error || `Failed to ${action} candidate`)
      }

      console.log(`✅ Candidate ${action} successfully`)

      // Reload interviews to reflect the change
      await loadInterviews()
    } catch (error) {
      console.error("❌ Error updating interview outcome:", error)
      alert(error instanceof Error ? error.message : `Failed to ${action} candidate. Please try again.`)
    }
  }

  const formatDateTime = (date: string, time: string) => {
    const dateObj = new Date(`${date}T${time}`)
    const dateStr = dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    const timeStr = dateObj.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })
    return { dateStr, timeStr }
  }

  const InterviewCard = ({ interview }: { interview: Interview }) => {
    const { dateStr, timeStr } = formatDateTime(interview.date, interview.time)
    const isPast = new Date(`${interview.date}T${interview.time}`) < new Date()

    return (
      <Card 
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
            <h3 className="text-lg font-bold mb-1" style={{ color: textColors.bold }}>{interview.candidateName}</h3>
            <p className="text-sm mb-2" style={{ color: textColors.secondary }}>{interview.jobTitle}</p>
            <div className="flex items-center gap-4 text-sm" style={{ color: textColors.secondary }}>
              <span className="flex items-center gap-1.5">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {dateStr}
              </span>
              <span className="flex items-center gap-1.5">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {timeStr}
              </span>
            </div>
          </div>
          <Badge className={interview.status === "scheduled" ? "bg-blue-500/20 text-blue-700 dark:text-blue-400" : "bg-green-500/20 text-green-700 dark:text-green-400"}>
            {interview.status === "scheduled" ? "Scheduled" : "Completed"}
          </Badge>
        </div>

        <div className="flex items-center gap-2 mb-4 text-sm" style={{ color: textColors.secondary }}>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={interview.type === "online" ? "M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" : "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"} />
          </svg>
          <span>{interview.location}</span>
        </div>

            {interview.status === "scheduled" && isPast && (
              <div className="mb-4">
                <Button
                  size="sm"
                  className="w-full bg-gradient-to-r from-indigo-600 to-indigo-500 text-white hover:from-indigo-700 hover:to-indigo-600 shadow-md hover:shadow-lg transition-all"
                  onClick={() => handleCompleteInterview(interview.id)}
                >
                  Mark as Completed
                </Button>
              </div>
            )}

            {interview.status === "completed" && !interview.outcome && (
              <div className="space-y-3 mb-4">
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    className="flex-1 bg-gradient-to-r from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600 shadow-md hover:shadow-lg transition-all"
                    onClick={() => handlePostInterviewAction(interview.id, "rejected")}
                  >
                    Reject
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white hover:from-emerald-700 hover:to-emerald-600 shadow-md hover:shadow-lg transition-all"
                    onClick={() => handlePostInterviewAction(interview.id, "hired")}
                  >
                    Hire
                  </Button>
                </div>
              </div>
            )}

        {interview.rating && interview.rating > 0 && (
          <div className="mb-4 flex items-center gap-2">
            <span className="text-sm font-medium" style={{ color: textColors.secondary }}>Rating:</span>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-4 h-4 ${
                    star <= interview.rating!
                      ? "text-amber-500 fill-amber-500"
                      : "text-muted-foreground/30"
                  }`}
                />
              ))}
            </div>
            <span className="text-sm" style={{ color: textColors.secondary }}>
              ({interview.rating}/5)
            </span>
          </div>
        )}

        {interview.outcome && (
          <Badge className={`mb-4 px-3 py-1.5 text-sm shadow-md ${
            interview.outcome === "hired" ? "bg-emerald-500/90 text-white border-2 border-emerald-600 font-semibold" :
            "bg-red-500/90 text-white border-2 border-red-600 font-semibold"
          }`}>
            {interview.outcome.charAt(0).toUpperCase() + interview.outcome.slice(1)}
          </Badge>
        )}

            <div className="flex flex-col gap-2">
              <Button
                size="sm"
                className="w-full bg-gradient-to-r from-amber-600 to-amber-500 text-white hover:from-amber-700 hover:to-amber-600 shadow-md hover:shadow-lg transition-all"
                onClick={() => {
                  setSelectedInterview(interview)
                  setNotes(interview.notes || "")
                  setRating(interview.rating || 0)
                  setShowNotesDialog(true)
                }}
              >
                {interview.notes ? "View/Edit Notes" : "Add Notes"}
              </Button>
          {interview.notes && (
            <div className="mt-2 p-3 bg-muted/30 rounded-lg border border-border">
              <p className="text-xs font-medium mb-1" style={{ color: textColors.secondary }}>Notes Preview:</p>
              <p className="text-sm line-clamp-2" style={{ color: textColors.primary }}>{interview.notes}</p>
            </div>
          )}
        </div>
      </Card>
    )
  }

  return (
    <div className="min-h-screen bg-transparent text-foreground p-8 relative">
      {/* Dark Mode Toggle */}
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <BackButton />
            <h1 className="text-3xl font-bold" style={{ color: textColors.bold }}>Interviews</h1>
          </div>
          <p className="ml-11" style={{ color: textColors.secondary }}>Manage and track candidate interviews</p>
        </div>

        {/* Upcoming Interviews */}
        <div className="mb-12">
          <h2 className="text-xl font-bold mb-4" style={{ color: textColors.bold }}>Upcoming Interviews</h2>
          {loading ? (
            <Card className="p-8 text-center border-2 border-emerald-200/60 dark:border-emerald-700/50 bg-gradient-to-br from-emerald-50 via-white to-teal-50/50 dark:from-emerald-950/30 dark:via-gray-900/50 dark:to-teal-950/20" style={{
              ...cardStyles,
              backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'transparent',
            }}>
              <p style={{ color: textColors.secondary }}>Loading interviews...</p>
            </Card>
          ) : upcomingInterviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {upcomingInterviews.map((interview) => (
                <InterviewCard key={interview.id} interview={interview} />
              ))}
            </div>
          ) : (
            <Card 
              className="p-8 text-center border-2 border-emerald-200/60 dark:border-emerald-700/50 bg-gradient-to-br from-emerald-50 via-white to-teal-50/50 dark:from-emerald-950/30 dark:via-gray-900/50 dark:to-teal-950/20"
              style={{
                ...cardStyles,
                backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'transparent',
              }}
            >
              <p style={{ color: textColors.secondary }}>No upcoming interviews scheduled</p>
            </Card>
          )}
        </div>

        {/* Completed Interviews */}
        <div>
          <h2 className="text-xl font-bold mb-4" style={{ color: textColors.bold }}>Completed Interviews</h2>
          {loading ? (
            <Card className="p-8 text-center border-2 border-emerald-200/60 dark:border-emerald-700/50 bg-gradient-to-br from-emerald-50 via-white to-teal-50/50 dark:from-emerald-950/30 dark:via-gray-900/50 dark:to-teal-950/20" style={{
              ...cardStyles,
              backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'transparent',
            }}>
              <p style={{ color: textColors.secondary }}>Loading interviews...</p>
            </Card>
          ) : completedInterviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {completedInterviews.map((interview) => (
                <InterviewCard key={interview.id} interview={interview} />
              ))}
            </div>
          ) : (
            <Card 
              className="p-8 text-center border-2 border-emerald-200/60 dark:border-emerald-700/50 bg-gradient-to-br from-emerald-50 via-white to-teal-50/50 dark:from-emerald-950/30 dark:via-gray-900/50 dark:to-teal-950/20"
              style={{
                ...cardStyles,
                backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'transparent',
              }}
            >
              <p style={{ color: textColors.secondary }}>No completed interviews yet</p>
            </Card>
          )}
        </div>
      </div>

      {/* Notes Dialog */}
      <Dialog open={showNotesDialog} onOpenChange={setShowNotesDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">Interview Notes</DialogTitle>
            <DialogDescription>
              Evaluation notes for {selectedInterview?.candidateName}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            {/* Rating Section */}
            <div>
              <label className="text-sm font-medium mb-2 block" style={{ color: textColors.bold }}>
                Rate Candidate (1-5 stars)
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="focus:outline-none transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        star <= rating
                          ? "text-amber-500 fill-amber-500"
                          : "text-muted-foreground/30"
                      }`}
                    />
                  </button>
                ))}
                {rating > 0 && (
                  <span className="ml-2 text-sm" style={{ color: textColors.secondary }}>
                    {rating} / 5
                  </span>
                )}
              </div>
            </div>

            <Textarea
              placeholder="Add your evaluation notes, observations, and feedback here..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="bg-input border-border min-h-[300px]"
              rows={12}
            />

            {selectedInterview?.notes && notes !== selectedInterview.notes && (
              <div className="p-3 bg-muted/30 rounded-lg border border-border">
                <p className="text-xs font-medium mb-1" style={{ color: textColors.secondary }}>Previous Notes:</p>
                <p className="text-sm whitespace-pre-wrap" style={{ color: textColors.primary }}>{selectedInterview.notes}</p>
              </div>
            )}

            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1 border-border bg-transparent"
                onClick={() => {
                  setShowNotesDialog(false)
                  setNotes("")
                  setRating(0)
                  setSelectedInterview(null)
                }}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                onClick={handleSaveNotes}
              >
                {selectedInterview?.notes ? "Update Notes" : "Save Notes"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

