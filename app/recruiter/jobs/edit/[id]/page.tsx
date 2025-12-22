"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SalarySelector } from "@/components/ui/salary-selector"
import { ThemeToggle } from "@/components/theme-toggle"
import { BackButton } from "@/components/ui/back-button"

export default function EditJobPage() {
  const router = useRouter()
  const params = useParams()
  const jobId = params.id as string
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    requirements: "",
    salary: "",
    location: "",
    type: "Full-time",
    deadline: "",
    department: "",
  })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showCustomTitle, setShowCustomTitle] = useState(false)

  const locationOptions = [
    "Paris, France",
    "Dubai, UAE",
    "New York, USA",
    "London, UK",
  ]

  const departmentOptions = [
    "Fragrance Development",
    "Creative & Packaging",
    "Retail & Boutiques",
    "Marketing & Communications",
    "Digital & Technology",
    "Operations & Logistics",
    "Human Resources",
    "Finance & Strategy",
  ]

  const jobTitles = [
    "Perfumer (Scent Creator)",
    "Bottle Designer",
    "Lab Assistant",
    "Quality Tester",
    "Web Developer",
    "Graphic Designer",
    "Social Media Manager",
    "Store Manager",
    "Sales Associate",
    "Marketing Manager",
  ]

  useEffect(() => {
    const fetchJobData = async () => {
      if (typeof window === "undefined" || !jobId) return

      try {
        console.log("🔍 Edit Job Page - Fetching job data for ID:", jobId)
        
        const response = await fetch(`/api/jobs/${jobId}`)
        const data = await response.json()
        console.log("📥 Job Details API Response:", data)

        if (!response.ok) {
          throw new Error(data.error || "Failed to fetch job details")
        }

        if (data.success && data.job) {
          console.log("✅ Job details received:", data.job)
          
          const job = data.job
          const title = job.title || ""
          
          // Check if the title is in the predefined list, otherwise show custom input
          const isCustomTitle = title && !jobTitles.includes(title)
          setShowCustomTitle(isCustomTitle)
          
          // Format salary from min/max to display format
          let salaryDisplay = ""
          if (job.salaryMin && job.salaryMax) {
            if (job.salaryMin === job.salaryMax) {
              salaryDisplay = `$${job.salaryMin.toLocaleString()}/month`
            } else {
              salaryDisplay = `$${job.salaryMin.toLocaleString()} - $${job.salaryMax.toLocaleString()}/month`
            }
          } else if (job.salaryMin) {
            salaryDisplay = `$${job.salaryMin.toLocaleString()}/month+`
          } else if (job.salary) {
            salaryDisplay = job.salary
          }
          
          // Format requirements (could be array or string)
          let requirementsStr = ""
          if (Array.isArray(job.requirements)) {
            requirementsStr = job.requirements.join("\n")
          } else if (typeof job.requirements === "string") {
            requirementsStr = job.requirements
          }
          
          setFormData({
            title: title,
            description: job.description || "",
            requirements: requirementsStr,
            salary: salaryDisplay,
            location: job.location || "",
            type: job.type || job.employmentType || "Full-time",
            deadline: job.deadline || "",
            department: job.department || "",
          })
          
          console.log("✅ Form pre-filled with job data")
        } else {
          console.warn("⚠️ Job not found or invalid data")
          setError("Job not found. Please try again.")
        }
      } catch (err) {
        console.error("❌ Error fetching job details:", err)
        setError(err instanceof Error ? err.message : "Failed to load job details.")
      }
    }

    fetchJobData()
  }, [jobId])

  const isFormValid = () => {
    return (
      formData.title.trim() !== "" &&
      formData.description.trim() !== "" &&
      formData.requirements.trim() !== "" &&
      formData.salary.trim() !== "" &&
      formData.location.trim() !== "" &&
      formData.department.trim() !== "" &&
      formData.deadline.trim() !== ""
    )
  }

  const handleUpdate = async () => {
    if (!isFormValid()) {
      setError("Please fill in all required fields")
      return
    }
    setError("")
    setLoading(true)

    try {
      const userEmail = localStorage.getItem("userEmail")
      if (!userEmail) {
        setError("You must be logged in to update a job.")
        setLoading(false)
        router.push("/login")
        return
      }

      const normalizedEmail = userEmail.trim().toLowerCase()
      
      // Parse salary from display format (e.g., "$5000 - $8000/month" or "$5000/month")
      let salaryMin: number | null = null
      let salaryMax: number | null = null
      const salaryStr = formData.salary.trim()
      const salaryMatch = salaryStr.match(/\$?([\d,]+)(?:\s*-\s*\$?([\d,]+))?/)
      if (salaryMatch) {
        salaryMin = parseInt(salaryMatch[1].replace(/,/g, ""))
        salaryMax = salaryMatch[2] ? parseInt(salaryMatch[2].replace(/,/g, "")) : salaryMin
      }

      const jobData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        requirements: formData.requirements.trim(),
        salaryMin,
        salaryMax,
        location: formData.location.trim(),
        type: formData.type,
        deadline: formData.deadline || null,
        department: formData.department.trim(),
        userEmail: normalizedEmail,
      }

      console.log("📤 Updating job via API...", { jobId, jobData })

      const response = await fetch(`/api/jobs/${jobId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(jobData),
      })

      const data = await response.json()
      console.log("📥 Update Job API Response:", data)

      if (!response.ok) {
        throw new Error(data.error || "Failed to update job")
      }

      console.log("✅ Job updated successfully")
      router.push("/recruiter/jobs")
    } catch (err) {
      console.error("❌ Error updating job:", err)
      setError(err instanceof Error ? err.message : "Failed to update job. Please try again.")
      setLoading(false)
    }
  }

  const handleRemove = () => {
    if (confirm("Are you sure you want to remove this job posting? This action cannot be undone.")) {
      if (typeof window !== "undefined") {
        const postedJobs = JSON.parse(localStorage.getItem("postedJobs") || "[]")
        const filteredJobs = postedJobs.filter((j: any) => j.id !== jobId)
        localStorage.setItem("postedJobs", JSON.stringify(filteredJobs))
      }
      router.push("/recruiter/jobs")
    }
  }

  const handleCancel = () => {
    router.push("/recruiter/jobs")
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-8 relative">
      {/* Dark Mode Toggle */}
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>
      <div className="max-w-4xl">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <BackButton />
            <h1 className="text-3xl font-bold">Edit Job</h1>
          </div>
          <p className="text-muted-foreground ml-11">Update job listing details</p>
        </div>

        <Card className="border-2 border-border/50 bg-card/95 backdrop-blur-sm p-8 shadow-lg animate-fade-in">
          <form className="space-y-6">
            <div>
              <Label className="text-sm font-medium">Job Title *</Label>
              {!showCustomTitle ? (
                <Select
                  value={formData.title}
                  onValueChange={(value) => {
                    if (value === "other") {
                      setShowCustomTitle(true)
                      setFormData({ ...formData, title: "" })
                    } else {
                      setFormData({ ...formData, title: value })
                    }
                  }}
                >
                  <SelectTrigger className="bg-input border-border mt-2 w-full">
                    <SelectValue placeholder="Select a job title..." />
                  </SelectTrigger>
                  <SelectContent>
                    {jobTitles.map((title) => (
                      <SelectItem key={title} value={title}>
                        {title}
                      </SelectItem>
                    ))}
                    <SelectItem value="other">Other...</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <div className="space-y-2">
                  <Input
                    placeholder="Enter custom job title..."
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="bg-input border-border mt-2"
                    required
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setShowCustomTitle(false)
                      setFormData({ ...formData, title: "" })
                    }}
                    className="text-xs text-muted-foreground hover:text-foreground"
                  >
                    ← Back to dropdown
                  </Button>
                </div>
              )}
            </div>

            <div>
              <Label className="text-sm font-medium">Job Description *</Label>
              <textarea
                placeholder="Describe the role, responsibilities, and what makes it exciting..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-input border border-border rounded-lg p-3 text-foreground focus:border-accent outline-none mt-2"
                rows={6}
                required
              />
            </div>

            <div>
              <Label className="text-sm font-medium">Requirements *</Label>
              <textarea
                placeholder="List key requirements, skills, and qualifications (one per line)"
                value={formData.requirements}
                onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                className="w-full bg-input border border-border rounded-lg p-3 text-foreground focus:border-accent outline-none mt-2"
                rows={4}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label className="text-sm font-medium">Salary Range *</Label>
                <SalarySelector
                  value={formData.salary}
                  onChange={(value) => setFormData({ ...formData, salary: value })}
                  className="mt-2"
                />
              </div>

              <div>
                <Label className="text-sm font-medium">Location *</Label>
                <Select
                  value={formData.location}
                  onValueChange={(value) => setFormData({ ...formData, location: value })}
                >
                  <SelectTrigger className="bg-input border-border mt-2 w-full">
                    <SelectValue placeholder="Select a location..." />
                  </SelectTrigger>
                  <SelectContent>
                    {locationOptions.map((location) => (
                      <SelectItem key={location} value={location}>
                        {location}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-sm font-medium">Job Type *</Label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full bg-input border border-border rounded-lg p-2 text-foreground focus:border-accent outline-none mt-2"
                >
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Contract</option>
                </select>
              </div>

              <div>
                <Label className="text-sm font-medium">Application Deadline *</Label>
                <Input
                  type="date"
                  value={formData.deadline}
                  onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                  className="bg-input border-border mt-2"
                  required
                />
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium">Department *</Label>
              <Select
                value={formData.department}
                onValueChange={(value) => setFormData({ ...formData, department: value })}
              >
                <SelectTrigger className="bg-input border-border mt-2 w-full">
                  <SelectValue placeholder="Select a department..." />
                </SelectTrigger>
                <SelectContent>
                  {departmentOptions.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {error && (
              <div className="p-4 bg-destructive/10 text-destructive text-sm rounded-lg border border-destructive/20">
                {error}
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                onClick={handleUpdate}
                disabled={loading}
                className="bg-gradient-to-r from-indigo-600 to-indigo-500 text-white hover:from-indigo-700 hover:to-indigo-600 flex-1 shadow-md hover:shadow-lg transition-all disabled:opacity-50"
              >
                {loading ? "Updating..." : "Update Job"}
              </Button>
              <Button
                type="button"
                onClick={handleRemove}
                className="bg-gradient-to-r from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600 flex-1 shadow-md hover:shadow-lg transition-all"
              >
                Remove Job
              </Button>
              <Button
                type="button"
                onClick={handleCancel}
                variant="outline"
                className="border-2 border-gray-300 bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 flex-1"
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}

