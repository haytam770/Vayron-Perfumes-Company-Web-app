"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { BackButton } from "@/components/ui/back-button"
import { MapPin, DollarSign } from "lucide-react"

interface SavedJob {
  id: string
  title: string
  company: string
  recruiterName?: string
  location: string
  salary: string
  type: string
  savedDate: string
}

import { useDarkMode, getCardStyles, getTextColors } from "@/hooks/use-dark-mode"

export default function SavedJobsPage() {
  const isDarkMode = useDarkMode()
  const cardStyles = getCardStyles(isDarkMode)
  const textColors = getTextColors(isDarkMode)
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([
    {
      id: "1",
      title: "Senior Frontend Developer",
      company: "Tech Corp",
      location: "San Francisco, CA",
      salary: "$120k - $160k",
      type: "Full-time",
      savedDate: "2 days ago",
    },
    {
      id: "2",
      title: "UX Designer",
      company: "Design Studio",
      location: "New York, NY",
      salary: "$90k - $130k",
      type: "Full-time",
      savedDate: "5 days ago",
    },
  ])

  const handleRemove = (id: string) => {
    setSavedJobs(savedJobs.filter((job) => job.id !== id))
  }

  return (
    <div className="min-h-screen bg-transparent text-foreground relative p-8">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header - Sits directly on background */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <BackButton />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Saved Jobs</h1>
          </div>
          <p className="text-gray-700 dark:text-gray-300 ml-11">Your collection of interesting job opportunities</p>
        </div>

        {/* Jobs Grid - Floating Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {savedJobs.length > 0 ? (
            savedJobs.map((job) => (
              <Card 
                key={job.id} 
                className="p-6 transition-all"
                style={cardStyles}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = isDarkMode ? '0 12px 40px 0 rgba(0, 0, 0, 0.5)' : '0 12px 40px 0 rgba(0, 0, 0, 0.08)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = isDarkMode ? '0 8px 32px 0 rgba(0, 0, 0, 0.3)' : '0 8px 32px 0 rgba(0, 0, 0, 0.05)'
                }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="w-12 h-12 rounded-lg bg-gray-900/90 dark:bg-gray-100/90 backdrop-blur-sm border border-gray-800/50 dark:border-gray-700/50 flex items-center justify-center text-white dark:text-gray-900 font-bold shadow-sm shrink-0">
                      V
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold mb-1" style={{ color: textColors.bold }}>{job.title}</h3>
                      <p className="text-sm font-medium" style={{ color: textColors.secondary }}>{job.recruiterName || job.company}</p>
                    </div>
                  </div>
                  <Badge className="bg-primary text-primary-foreground shrink-0">{job.type}</Badge>
                </div>

                <div className="flex flex-wrap gap-4 mb-4 text-sm items-center">
                  <span className="text-muted-foreground flex items-center gap-1.5">
                    <MapPin className="w-4 h-4" />
                    {job.location}
                  </span>
                  <span className="text-muted-foreground flex items-center gap-1.5">
                    <DollarSign className="w-4 h-4" />
                    {job.salary}
                  </span>
                </div>

                <p className="text-xs text-muted-foreground mb-4">Saved {job.savedDate}</p>

                <div className="flex gap-2">
                  <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 flex-1">
                    Apply
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-border flex-1 bg-transparent"
                    onClick={() => handleRemove(job.id)}
                  >
                    Remove
                  </Button>
                </div>
              </Card>
            ))
          ) : (
            <Card className="border border-border bg-card p-8 col-span-full text-center">
              <p className="text-muted-foreground mb-4">No saved jobs yet</p>
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90">Browse Jobs</Button>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
