"use client"

import { Card } from "@/components/ui/card"
import { ThemeToggle } from "@/components/theme-toggle"
import { BackButton } from "@/components/ui/back-button"

import { useDarkMode, getCardStyles, getTextColors } from "@/hooks/use-dark-mode"

export default function AnalyticsPage() {
  const isDarkMode = useDarkMode()
  const cardStyles = getCardStyles(isDarkMode)
  const textColors = getTextColors(isDarkMode)
  const stats = [
    { label: "Total Hires", value: "12", trend: "+20%", trendPos: true },
    { label: "Avg. Time to Hire", value: "24 days", trend: "-5%", trendPos: true },
    { label: "Offer Acceptance", value: "92%", trend: "+8%", trendPos: true },
    { label: "Active Candidates", value: "47", trend: "+12%", trendPos: true },
  ]

  return (
    <div className="min-h-screen bg-transparent text-foreground p-8 relative">
      {/* Dark Mode Toggle */}
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>
      <div className="max-w-6xl">
        {/* Header - Sits directly on background */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <BackButton />
            <h1 className="text-3xl font-bold" style={{ color: textColors.bold }}>Analytics</h1>
          </div>
          <p className="ml-11" style={{ color: textColors.secondary }}>Track your hiring metrics and performance</p>
        </div>

        {/* Key Metrics - Floating Cards */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          {stats.map((stat, idx) => (
            <Card 
              key={idx} 
              className="p-6"
              style={cardStyles}
            >
              <p className="text-sm mb-2" style={{ color: textColors.secondary }}>{stat.label}</p>
              <div className="flex items-end justify-between">
                <p className="text-3xl font-bold">{stat.value}</p>
                <span className={`text-sm font-medium ${stat.trendPos ? "text-green-400" : "text-destructive"}`}>
                  {stat.trend}
                </span>
              </div>
            </Card>
          ))}
        </div>

        {/* Charts Placeholder - Floating Cards */}
        <div className="grid grid-cols-2 gap-8">
          <Card 
            className="border-0 bg-white dark:bg-gray-900 p-6 h-80 flex items-center justify-center"
            style={{ boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)' }}
          >
            <p style={{ color: textColors.secondary }}>Application Pipeline Chart</p>
          </Card>
          <Card 
            className="border-0 bg-white dark:bg-gray-900 p-6 h-80 flex items-center justify-center"
            style={{ boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)' }}
          >
            <p style={{ color: textColors.secondary }}>Hiring Metrics Chart</p>
          </Card>
        </div>
      </div>
    </div>
  )
}
