"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useState } from "react"
import { removeJobSeekerProfiles } from "@/lib/utils"

export default function ClearDataPage() {
  const router = useRouter()
  const [cleared, setCleared] = useState(false)

  const handleClearData = () => {
    if (typeof window !== "undefined") {
      try {
        // Get all registered users
        const registeredUsers = JSON.parse(localStorage.getItem("registeredUsers") || "[]")
        
        // Filter to keep only admin accounts
        const adminUsers = registeredUsers.filter((user: any) => {
          const userType = user.userType || user.type || ""
          return userType === "admin"
        })
        
        // Get emails of users to be removed (recruiters and job seekers)
        const removedUserEmails = registeredUsers
          .filter((user: any) => {
            const userType = user.userType || user.type || ""
            return userType === "job-seeker" || userType === "recruiter" || userType === "employer"
          })
          .map((user: any) => (user.email || "").trim().toLowerCase())
        
        // Update registeredUsers to only include admins
        localStorage.setItem("registeredUsers", JSON.stringify(adminUsers))
        
        // Clear job applications from removed job seekers
        const jobApplications = JSON.parse(localStorage.getItem("jobApplications") || "[]")
        const remainingApplications = jobApplications.filter((app: any) => {
          const appEmail = (app.email || app.applicantEmail || "").trim().toLowerCase()
          return !removedUserEmails.includes(appEmail)
        })
        localStorage.setItem("jobApplications", JSON.stringify(remainingApplications))
        
        // Clear jobs posted by removed recruiters
        const postedJobs = JSON.parse(localStorage.getItem("postedJobs") || "[]")
        const remainingJobs = postedJobs.filter((job: any) => {
          const jobEmail = (job.recruiterEmail || "").trim().toLowerCase()
          return !removedUserEmails.includes(jobEmail)
        })
        localStorage.setItem("postedJobs", JSON.stringify(remainingJobs))
        
        // Clear job seeker profiles keyed by removed user emails
        removeJobSeekerProfiles(removedUserEmails)
        
        // Clear interviews related to removed users
        const interviews = JSON.parse(localStorage.getItem("interviews") || "[]")
        const remainingInterviews = interviews.filter((interview: any) => {
          const candidateEmail = (interview.candidateEmail || interview.applicantEmail || "").trim().toLowerCase()
          const recruiterEmail = (interview.recruiterEmail || "").trim().toLowerCase()
          return !removedUserEmails.includes(candidateEmail) && !removedUserEmails.includes(recruiterEmail)
        })
        localStorage.setItem("interviews", JSON.stringify(remainingInterviews))
        
        // Clear notifications for removed users
        const notifications = JSON.parse(localStorage.getItem("jobSeekerNotifications") || "[]")
        const remainingNotifications = notifications.filter((notif: any) => {
          const notifEmail = (notif.userEmail || "").trim().toLowerCase()
          return !removedUserEmails.includes(notifEmail)
        })
        localStorage.setItem("jobSeekerNotifications", JSON.stringify(remainingNotifications))
        
        // Clear suspended users list (only remove non-admin emails)
        const suspendedUsers = JSON.parse(localStorage.getItem("suspendedUsers") || "[]")
        const remainingSuspended = suspendedUsers.filter((email: string) => {
          const normalizedEmail = email.trim().toLowerCase()
          return !removedUserEmails.includes(normalizedEmail)
        })
        localStorage.setItem("suspendedUsers", JSON.stringify(remainingSuspended))
        
        // Clear authentication if current user was removed
        const currentUserEmail = (localStorage.getItem("userEmail") || "").trim().toLowerCase()
        if (removedUserEmails.includes(currentUserEmail)) {
          localStorage.removeItem("isAuthenticated")
          localStorage.removeItem("userEmail")
          localStorage.removeItem("userType")
        }
        
        setCleared(true)
        alert(`Successfully cleared ${removedUserEmails.length} recruiter and job seeker accounts. Admin accounts preserved.`)
        router.push("/")
        router.refresh()
      } catch (error) {
        console.error("Error clearing data:", error)
        alert("An error occurred while clearing data. Please try again.")
      }
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
      <Card className="border border-border bg-card p-8 text-center max-w-md w-full">
        <h1 className="text-2xl font-bold mb-4">Clear Recruiter & Job Seeker Data</h1>
        <p className="text-muted-foreground mb-6">
          This will remove all recruiter and job seeker accounts (emails and passwords) along with their related data (jobs, applications, profiles, interviews, notifications).
          <br /><br />
          <strong>Admin accounts will be preserved.</strong>
        </p>
        {cleared ? (
          <div className="text-green-600 dark:text-green-400 font-semibold">
            Data cleared successfully!
          </div>
        ) : (
          <Button
            onClick={handleClearData}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Clear Recruiter & Job Seeker Data
          </Button>
        )}
      </Card>
    </div>
  )
}






