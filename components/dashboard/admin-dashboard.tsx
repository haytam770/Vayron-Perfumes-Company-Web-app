"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "jobs">("overview")

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-1">Manage platform settings and users</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Total Users</p>
          <p className="text-2xl font-bold mt-2">1,234</p>
        </Card>
        <Card className="border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Active Jobs</p>
          <p className="text-2xl font-bold mt-2">342</p>
        </Card>
        <Card className="border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Applications</p>
          <p className="text-2xl font-bold mt-2">5,678</p>
        </Card>
        <Card className="border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">Pending Review</p>
          <p className="text-2xl font-bold mt-2">18</p>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-border">
        {(["overview", "users", "jobs"] as const).map((tab) => (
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
      <Card className="border border-border bg-card p-6">
        <p className="text-muted-foreground">
          {activeTab === "overview" && "Platform statistics and recent activity will appear here"}
          {activeTab === "users" && "User management interface will appear here"}
          {activeTab === "jobs" && "Job moderation interface will appear here"}
        </p>
      </Card>
    </div>
  )
}
