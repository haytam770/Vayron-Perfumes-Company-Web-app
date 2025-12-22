"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ThemeToggle } from "@/components/theme-toggle"
import { BackButton } from "@/components/ui/back-button"
import { Upload, FileText } from "lucide-react"
import { useDarkMode, getCardStyles } from "@/hooks/use-dark-mode"
import { safeSetItem } from "@/lib/utils"

export default function ApplyJobPage() {
  const router = useRouter()
  const params = useParams()
  const jobId = params.id as string
  const [job, setJob] = useState<any>(null)
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    coverLetter: "",
    currentJobTitle: "",
    yearsOfExperience: "",
  })
  const [cvFile, setCvFile] = useState<File | null>(null)
  const [cvFileName, setCvFileName] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const isDarkMode = useDarkMode()
  const cardStyles = getCardStyles(isDarkMode)

  useEffect(() => {
    // Fetch job details from API
    const fetchJobDetails = async () => {
      if (typeof window === "undefined" || !jobId) return

      try {
        console.log("🔍 Apply Job Page - Fetching job details for ID:", jobId)

        const userEmail = localStorage.getItem("userEmail")
        if (userEmail) {
          setFormData((prev) => ({ ...prev, email: userEmail }))
        }

        // Fetch job from API
        const response = await fetch(`/api/jobs/${jobId}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        })

        const data = await response.json()
        console.log("📥 Job Details API Response:", data)

        if (!response.ok) {
          throw new Error(data.error || "Failed to fetch job details")
        }

        if (data.success && data.job) {
          console.log("✅ Job details received:", data.job)
          // Check if job is closed
          if (data.job.status === "closed") {
            setError("This job has been closed and is no longer accepting applications.")
          } else {
            setJob(data.job)
          }
        } else {
          console.warn("⚠️ API returned unexpected format:", data)
          setError("Job not found. Please go back and try again.")
        }
      } catch (err) {
        console.error("❌ Error fetching job details:", err)
        setError(err instanceof Error ? err.message : "Failed to load job details. Please try again.")
      }
    }

    fetchJobDetails()
  }, [jobId])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.type !== "application/pdf") {
        setError("Please upload a PDF file")
        return
      }
      setCvFile(file)
      setCvFileName(file.name)
      setError("")
    }
  }

  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = (error) => reject(error)
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    // Validate all required fields
    if (!formData.fullName?.trim()) {
      setError("Please enter your full name")
      return
    }
    if (!formData.email?.trim()) {
      setError("Please enter your email address")
      return
    }
    if (!formData.phoneNumber?.trim()) {
      setError("Please enter your phone number")
      return
    }
    if (!cvFile) {
      setError("Please upload your CV (PDF file)")
      return
    }
    if (!formData.yearsOfExperience) {
      setError("Please select your years of experience")
      return
    }
    if (!formData.currentJobTitle?.trim()) {
      setError("Please enter your current job title")
      return
    }

    setLoading(true)

    const userEmail = localStorage.getItem("userEmail") || formData.email
    let profileData: any = null
    if (typeof window !== "undefined" && userEmail) {
      // Try to load profile using email-specific key first
      const profileKey = `jobSeekerProfile:${userEmail.trim().toLowerCase()}`
      const savedProfile = localStorage.getItem(profileKey) || localStorage.getItem("jobSeekerProfile")
      if (savedProfile) {
        try {
          profileData = JSON.parse(savedProfile)
          // Only use if email matches
          if (profileData.email && profileData.email.trim().toLowerCase() !== userEmail.trim().toLowerCase()) {
            profileData = null
          }
        } catch (e) {
          profileData = null
        }
      }
    }

    // Convert CV file to base64 for storage
    let cvFileData = ""
    if (cvFile) {
      try {
        cvFileData = await convertFileToBase64(cvFile)
      } catch (error) {
        setError("Failed to process CV file. Please try again.")
        setLoading(false)
        return
      }
    }

    // Submit application to API
    try {
      console.log("📤 Submitting application to API...")
      console.log("Job ID:", jobId)
      console.log("User Email:", userEmail)

      const applicationData = {
        userEmail: userEmail.trim().toLowerCase(),
        jobId: jobId,
        coverLetter: formData.coverLetter || null,
        resumeUrl: null, // We'll store file in answers for now
        fullName: formData.fullName,
        phoneNumber: formData.phoneNumber,
        currentJobTitle: formData.currentJobTitle,
        yearsOfExperience: formData.yearsOfExperience,
        cvFileName: cvFileName,
        cvFileData: cvFileData, // Base64 encoded file
      }

      const response = await fetch("/api/applications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(applicationData),
      })

      const data = await response.json()
      console.log("📥 Application API Response:", data)

      if (!response.ok) {
        throw new Error(data.error || "Failed to submit application")
      }

      console.log("✅ Application submitted successfully:", data.application?.id)

      // Success - navigate to dashboard
      setLoading(false)
      router.push("/dashboard")
    } catch (error: any) {
      console.error("❌ Error submitting application:", error)
      setError(error instanceof Error ? error.message : "Failed to submit application. Please try again.")
      setLoading(false)
    }
  }

  if (!job && !error) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Loading job details...</p>
          <p className="text-sm text-muted-foreground">Job ID: {jobId}</p>
        </div>
      </div>
    )
  }

  if (error && !job) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-8">
        <div className="text-center max-w-md">
          <p className="text-red-500 dark:text-red-400 mb-4">{error}</p>
          <Button onClick={() => router.push("/dashboard/jobs")} variant="outline">
            Go Back to Jobs
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-8 relative">
      {/* Dark Mode Toggle */}
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <BackButton />
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-gray-900/90 dark:bg-gray-100/90 backdrop-blur-sm border border-gray-800/50 dark:border-gray-700/50 flex items-center justify-center text-white dark:text-gray-900 font-bold shadow-sm shrink-0">
                V
              </div>
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold">Apply for {job.title}</h1>
                <span className="text-xl font-semibold text-muted-foreground">•</span>
                <span className="text-xl font-semibold text-foreground/80">{job.recruiterName || job.company || "VAYRON PERFUMES"}</span>
              </div>
            </div>
          </div>
        </div>

        <Card 
          className="border-2 border-border/50 backdrop-blur-sm p-8 shadow-lg animate-fade-in"
          style={{
            ...cardStyles,
            backgroundColor: 'transparent',
            borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
          }}
        >
          {job.status === "closed" ? (
            <div className="space-y-6">
              <div className="p-4 bg-red-500/10 text-red-600 dark:text-red-400 text-sm rounded-lg border border-red-500/20">
                <p className="font-semibold mb-2">This job has been closed</p>
                <p>This job posting is no longer accepting applications. The job has been closed by an administrator.</p>
              </div>
              <Button
                type="button"
                variant="outline"
                className="w-full border-2 border-gray-300 bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
                onClick={() => router.push("/dashboard/jobs")}
              >
                Go Back to Jobs
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="p-4 bg-destructive/10 text-destructive text-sm rounded-lg border border-destructive/20">
                  {error}
                </div>
              )}

            <div className="space-y-2">
              <Label htmlFor="fullName" className="text-sm font-medium">
                Full Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="fullName"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="bg-input border-border"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">
                Email Address <span className="text-destructive">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="bg-input border-border"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phoneNumber" className="text-sm font-medium">
                Phone Number <span className="text-destructive">*</span>
              </Label>
              <Input
                id="phoneNumber"
                type="tel"
                value={formData.phoneNumber}
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                className="bg-input border-border"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cv" className="text-sm font-medium">
                CV (PDF) <span className="text-destructive">*</span>
              </Label>
              <div className="flex items-center gap-3">
                <input
                  id="cv"
                  type="file"
                  accept="application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById("cv")?.click()}
                  className="flex items-center gap-2 border-2 border-dashed hover:border-primary transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  {cvFileName ? "Change File" : "Choose File"}
                </Button>
                {cvFileName && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <FileText className="w-4 h-4" />
                    <span className="truncate max-w-[200px]">{cvFileName}</span>
                  </div>
                )}
              </div>
              {!cvFileName && (
                <p className="text-xs text-muted-foreground">Please upload a PDF file</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="coverLetter" className="text-sm font-medium">
                Cover Letter (Optional)
              </Label>
              <Textarea
                id="coverLetter"
                value={formData.coverLetter}
                onChange={(e) => setFormData({ ...formData, coverLetter: e.target.value })}
                className="bg-input border-border min-h-[120px]"
                placeholder="Tell us why you're interested in this position..."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="currentJobTitle" className="text-sm font-medium">
                Current Job Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="currentJobTitle"
                value={formData.currentJobTitle}
                onChange={(e) => setFormData({ ...formData, currentJobTitle: e.target.value })}
                className="bg-input border-border"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="yearsOfExperience" className="text-sm font-medium">
                Years of Experience <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.yearsOfExperience}
                onValueChange={(value) => setFormData({ ...formData, yearsOfExperience: value })}
              >
                <SelectTrigger className="bg-input border-border w-full">
                  <SelectValue placeholder="Select years of experience..." />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 30 }, (_, i) => i + 2).map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      {year} {year === 1 ? 'year' : 'years'}
                    </SelectItem>
                  ))}
                  <SelectItem value="31+">31+ years</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-4 pt-4">
              <Button
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white hover:from-emerald-700 hover:to-emerald-600 shadow-md hover:shadow-lg transition-all disabled:opacity-50"
              >
                {loading ? "Submitting..." : "Submit Application"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="border-2 border-gray-300 bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
                onClick={() => router.back()}
              >
                Cancel
              </Button>
            </div>
          </form>
          )}
        </Card>
      </div>
    </div>
  )
}

