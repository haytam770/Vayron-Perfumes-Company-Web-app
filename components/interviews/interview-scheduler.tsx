"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface InterviewSchedulerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  candidateId: string
  candidateName: string
  jobTitle?: string
  onSchedule: (interviewData: any) => void
}

export function InterviewScheduler({
  open,
  onOpenChange,
  candidateId,
  candidateName,
  jobTitle,
  onSchedule,
}: InterviewSchedulerProps) {
  const [formData, setFormData] = useState({
    date: "",
    time: "",
    type: "online" as "online" | "in-person",
    location: "",
    message: "",
  })
  const [loading, setLoading] = useState(false)

  const roomOptions = [
    "Interview Room 101",
    "Interview Room 102",
    "Interview Room 103",
    "Interview Room 104",
    "Interview Room 105",
    "Interview Room 201",
    "Interview Room 202",
    "Interview Room 203",
    "Interview Room 204",
    "Interview Room 205",
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.date || !formData.time) {
      alert("Please select date and time")
      return
    }
    if (formData.type === "in-person" && !formData.location) {
      alert("Please select a room location for in-person interviews")
      return
    }

    setLoading(true)

    try {
      // Get recruiter email from localStorage
      const recruiterEmail = typeof window !== "undefined" ? localStorage.getItem("userEmail") : null
      
      if (!recruiterEmail) {
        alert("Please log in to schedule an interview.")
        setLoading(false)
        return
      }

      console.log("📤 Scheduling interview via API...")
      console.log("Application ID (candidateId):", candidateId)
      console.log("Recruiter email:", recruiterEmail)

      // Submit to API
      const response = await fetch("/api/interviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          recruiterEmail: recruiterEmail.trim().toLowerCase(),
          applicationId: candidateId, // candidateId is actually the application ID
          date: formData.date,
          time: formData.time,
          type: formData.type,
          location: formData.type === "in-person" ? formData.location : (formData.type === "online" ? formData.location || "Online Meeting" : "Office"),
          message: formData.message || null,
        }),
      })

      const data = await response.json()
      console.log("📥 Interview API Response:", data)

      if (!response.ok) {
        throw new Error(data.error || "Failed to schedule interview")
      }

      console.log("✅ Interview scheduled successfully:", data.interview?.id)

      // Call the onSchedule callback with the interview data
      const interviewData = {
        id: data.interview.id,
        candidateId,
        candidateName,
        jobTitle: jobTitle || "",
        date: formData.date,
        time: formData.time,
        type: formData.type,
        location: formData.type === "in-person" ? formData.location : "Online",
        message: formData.message,
        status: "scheduled" as const,
        createdAt: data.interview.scheduledAt || new Date().toISOString(),
      }

      onSchedule(interviewData)
      onOpenChange(false)
      
      // Reset form
      setFormData({
        date: "",
        time: "",
        type: "online",
        location: "",
        message: "",
      })
    } catch (error) {
      console.error("❌ Error scheduling interview:", error)
      alert(error instanceof Error ? error.message : "Failed to schedule interview. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Schedule Interview</DialogTitle>
          <DialogDescription>
            Schedule an interview with <span className="font-medium">{candidateName}</span>
            {jobTitle && ` for ${jobTitle}`}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date" className="text-sm font-medium">
                Date <span className="text-destructive">*</span>
              </Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="bg-input border-border"
                required
                min={new Date().toISOString().split("T")[0]}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="time" className="text-sm font-medium">
                Time <span className="text-destructive">*</span>
              </Label>
              <Input
                id="time"
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                className="bg-input border-border"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="type" className="text-sm font-medium">
              Interview Type <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.type}
              onValueChange={(value: "online" | "in-person") => {
                setFormData({ 
                  ...formData, 
                  type: value,
                  location: value === "online" ? "" : formData.location // Clear location when switching to online
                })
              }}
            >
              <SelectTrigger className="bg-input border-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="online">Online</SelectItem>
                <SelectItem value="in-person">In-Person</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {formData.type === "in-person" && (
            <div className="space-y-2">
              <Label htmlFor="location" className="text-sm font-medium">
                Location (Room) <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.location}
                onValueChange={(value) => setFormData({ ...formData, location: value })}
                required={formData.type === "in-person"}
              >
                <SelectTrigger className="bg-input border-border">
                  <SelectValue placeholder="Select a room..." />
                </SelectTrigger>
                <SelectContent>
                  {roomOptions.map((room) => (
                    <SelectItem key={room} value={room}>
                      {room}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="message" className="text-sm font-medium">
              Message (Optional)
            </Label>
            <Textarea
              id="message"
              placeholder="Add any additional notes or instructions for the candidate..."
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className="bg-input border-border min-h-[100px]"
              rows={4}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1 border-border bg-transparent"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {loading ? "Scheduling..." : "Schedule Interview"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

