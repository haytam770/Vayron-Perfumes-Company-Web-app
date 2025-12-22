"use client"

import { useState } from "react"
import { JobSeekerSidebar } from "@/components/dashboard/job-seeker-sidebar"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <div className="flex min-h-screen luxury-perfume-bg text-foreground">
      <JobSeekerSidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen((open) => !open)}
      />
      <main className="flex-1 overflow-y-auto bg-transparent px-4 py-6 lg:px-8 lg:ml-64">
        {children}
      </main>
    </div>
  )
}


