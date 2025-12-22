"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

interface Application {
  id: string
  candidateName: string
  position: string
  status: "new" | "shortlisted" | "rejected"
  appliedDate: string
}

export function RecruiterDashboard() {
  const [activeTab, setActiveTab] = useState<"overview" | "applications" | "jobs">("overview")

  const applications: Application[] = [
    {
      id: "1",
      candidateName: "John Smith",
      position: "Senior Developer",
      status: "new",
      appliedDate: "2 days ago",
    },
    {
      id: "2",
      candidateName: "Sarah Johnson",
      position: "Product Manager",
      status: "shortlisted",
      appliedDate: "5 days ago",
    },
  ]

  const statusColor = {
    new: "bg-accent",
    shortlisted: "bg-primary",
    rejected: "bg-destructive",
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Recruiter Dashboard</h1>
          <p className="text-muted-foreground mt-1">Manage your jobs and candidates</p>
        </div>
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90">+ Post Job</Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Active Jobs</p>
          <p className="text-2xl font-bold mt-2">8</p>
        </Card>
        <Card className="border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Applications</p>
          <p className="text-2xl font-bold mt-2">24</p>
        </Card>
        <Card className="border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Shortlisted</p>
          <p className="text-2xl font-bold mt-2">6</p>
        </Card>
        <Card className="border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Interviews</p>
          <p className="text-2xl font-bold mt-2">3</p>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-border">
        {(["overview", "applications", "jobs"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === tab ? "text-accent border-b-2 border-accent" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Content */}
      {activeTab === "applications" && (
        <div className="space-y-4">
          {applications.map((app) => (
            <Card key={app.id} className="border border-border bg-card p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold">{app.candidateName}</h3>
                  <p className="text-sm text-muted-foreground">{app.position}</p>
                </div>
                <Badge className={`${statusColor[app.status]} text-white`}>
                  {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-4">Applied {app.appliedDate}</p>
              <div className="flex gap-2">
                <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                  Review Profile
                </Button>
                <Button size="sm" variant="outline" className="border-border bg-transparent">
                  Send Message
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {activeTab === "overview" && (
        <Card className="border border-border bg-card p-6">
          <p className="text-muted-foreground">Recent activity and analytics will appear here</p>
        </Card>
      )}

      {activeTab === "jobs" && (
        <Card className="border border-border bg-card p-6">
          <p className="text-muted-foreground">Your posted jobs will appear here</p>
        </Card>
      )}
    </div>
  )
}
