"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ThemeToggle } from "@/components/theme-toggle"
import { BackButton } from "@/components/ui/back-button"

interface Report {
  id: string
  type: "job" | "user" | "content"
  title: string
  reportedBy: string
  reason: string
  status: "new" | "reviewing" | "resolved"
  date: string
}

export default function ModerationPage() {
  const [reports, setReports] = useState<Report[]>([
    {
      id: "1",
      type: "job",
      title: "Suspicious Job Offer - Too Good To Be True",
      reportedBy: "john_user",
      reason: "Unrealistic salary and suspicious company details",
      status: "new",
      date: "Jan 14, 2025",
    },
    {
      id: "2",
      type: "user",
      title: "Spam Account - Duplicate Accounts",
      reportedBy: "admin_review",
      reason: "User created multiple duplicate accounts",
      status: "reviewing",
      date: "Jan 13, 2025",
    },
    {
      id: "3",
      type: "content",
      title: "Inappropriate Language in Profile",
      reportedBy: "sarah_recruiter",
      reason: "Offensive content in job description",
      status: "resolved",
      date: "Jan 12, 2025",
    },
  ])

  const statusConfig = {
    new: "bg-accent text-accent-foreground",
    reviewing: "bg-blue-500/20 text-blue-200",
    resolved: "bg-green-500/20 text-green-200",
  }

  const typeConfig = {
    job: "Job",
    user: "User",
    content: "Content",
  }

  const handleResolve = (id: string) => {
    setReports(reports.map((r) => (r.id === id ? { ...r, status: "resolved" } : r)))
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-8 relative">
      {/* Dark Mode Toggle */}
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>
      <div className="max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <BackButton />
            <h1 className="text-3xl font-bold">Content Moderation</h1>
          </div>
          <p className="text-muted-foreground ml-11">Review reported content and user violations</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <Card className="border border-border bg-card p-6 text-center">
            <p className="text-2xl font-bold text-accent">12</p>
            <p className="text-sm text-muted-foreground">New Reports</p>
          </Card>
          <Card className="border border-border bg-card p-6 text-center">
            <p className="text-2xl font-bold text-blue-400">8</p>
            <p className="text-sm text-muted-foreground">Under Review</p>
          </Card>
          <Card className="border border-border bg-card p-6 text-center">
            <p className="text-2xl font-bold text-green-400">142</p>
            <p className="text-sm text-muted-foreground">Resolved</p>
          </Card>
        </div>

        {/* Reports */}
        <div className="space-y-4">
          {reports.map((report) => (
            <Card key={report.id} className="border border-border bg-card p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <Badge className="bg-primary/20 text-primary-foreground text-xs">{typeConfig[report.type]}</Badge>
                    <h3 className="font-semibold">{report.title}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">Reason: {report.reason}</p>
                  <div className="flex gap-4 text-xs text-muted-foreground">
                    <span>Reported by: {report.reportedBy}</span>
                    <span>{report.date}</span>
                  </div>
                </div>
                <Badge className={statusConfig[report.status as keyof typeof statusConfig]}>
                  {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                </Badge>
              </div>

              <div className="flex gap-2">
                <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                  Review
                </Button>
                {report.status !== "resolved" && (
                  <>
                    <Button
                      size="sm"
                      onClick={() => handleResolve(report.id)}
                      variant="outline"
                      className="border-border"
                    >
                      Mark Resolved
                    </Button>
                    <Button size="sm" variant="outline" className="border-border text-destructive bg-transparent">
                      Take Action
                    </Button>
                  </>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
