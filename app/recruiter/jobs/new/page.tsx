"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SalarySelector } from "@/components/ui/salary-selector"
import { ThemeToggle } from "@/components/theme-toggle"
import { BackButton } from "@/components/ui/back-button"

export default function PostJobPage() {
  const router = useRouter()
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

  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showCustomTitle, setShowCustomTitle] = useState(false)

  // Check for user email on mount - redirect if not logged in
  useEffect(() => {
    if (typeof window !== "undefined") {
      const userEmail = localStorage.getItem("userEmail")
      console.log("🔍 Post Job Page - Checking user email:", userEmail)
      
      if (!userEmail || userEmail.trim() === "") {
        console.log("❌ No user email found - redirecting to login")
        alert("Please log in again to post a job.")
        router.push("/login")
        return
      }
      
      console.log("✅ User email found:", userEmail)
    }
  }, [router])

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log("Form submitted, validating...")
    
    if (!isFormValid()) {
      setError("Please fill in all required fields")
      return
    }

    setError("")
    setLoading(true)
    setSubmitted(false)

    // Explicitly read email from localStorage again (double-check)
    const userEmail = typeof window !== "undefined" ? localStorage.getItem("userEmail") : null
    
    console.log("🔍 Form submit - Retrieved email from localStorage:", userEmail)
    
    if (!userEmail || userEmail.trim() === "") {
      console.log("❌ No user email found during form submit")
      setError("You must be logged in to post a job. Please log in and try again.")
      setLoading(false)
      router.push("/login")
      return
    }

    // Normalize email to ensure consistency
    const normalizedEmail = userEmail.trim().toLowerCase()
    console.log("✅ Using normalized email:", normalizedEmail)

    // Prepare job data for API - explicitly include userEmail
    const jobData = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      requirements: formData.requirements.trim(),
      salary: formData.salary.trim(),
      location: formData.location.trim(),
      type: formData.type,
      deadline: formData.deadline,
      department: formData.department.trim(),
      userEmail: normalizedEmail, // Explicitly send the email
    }

    console.log("📤 Submitting job to API with data:", { ...jobData, password: "[REDACTED]" })

    try {
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(jobData),
      })

      const data = await response.json()

      console.log("API response status:", response.status)
      console.log("API response data:", data)

      if (!response.ok) {
        console.error("❌ API error:", data)
        const errorMessage = data.error || data.details || "Failed to post job. Please try again."
        setError(errorMessage)
        setLoading(false)
        return
      }

      console.log("✅ Job posted successfully:", data)
      setSubmitted(true)
      
      // Redirect after a brief delay to show success message
      setTimeout(() => {
        router.push("/recruiter/jobs")
      }, 1000)
    } catch (error) {
      console.error("❌ Network/Fetch error:", error)
      console.error("Error details:", error instanceof Error ? error.message : String(error))
      setError(`Network error: ${error instanceof Error ? error.message : "Unknown error"}. Please check your connection and try again.`)
      setLoading(false)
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
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <BackButton />
            <h1 className="text-3xl font-bold">Post a New Job</h1>
          </div>
          <p className="text-muted-foreground ml-11">Create a job listing to attract top talent</p>
        </div>

        <Card className="border-2 border-border/50 bg-card/95 backdrop-blur-sm p-8 shadow-lg animate-fade-in">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Job Title */}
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

            {/* Description */}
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

            {/* Requirements */}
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
              {/* Salary */}
              <div>
                <Label className="text-sm font-medium">Salary Range *</Label>
                <SalarySelector
                  value={formData.salary}
                  onChange={(value) => setFormData({ ...formData, salary: value })}
                  className="mt-2"
                />
              </div>

              {/* Location */}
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

              {/* Job Type */}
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

              {/* Deadline */}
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

            {/* Department */}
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

            {/* Error Message */}
            {error && (
              <div className="p-4 bg-destructive/10 text-destructive text-sm rounded-lg border border-destructive/20">
                {error}
              </div>
            )}

            {/* Submission Status */}
            {submitted && (
              <div className="p-4 bg-green-500/20 border border-green-500/50 rounded-lg text-green-200">
                Job posted successfully! Redirecting...
              </div>
            )}

            {/* Submit Button */}
            <div className="flex gap-3 pt-4">
              <Button 
                type="submit" 
                disabled={loading || submitted}
                className="bg-gradient-to-r from-indigo-600 to-indigo-500 text-white hover:from-indigo-700 hover:to-indigo-600 flex-1 shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Posting..." : submitted ? "Posted!" : "Post Job"}
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                className="border-2 border-gray-300 bg-transparent hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 flex-1"
                onClick={handleCancel}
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
