"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BackButton } from "@/components/ui/back-button"

export default function NotificationSettingsPage() {
  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    applicationStatusUpdates: true,
    newJobRecommendations: true,
    messages: true,
    interviewSchedule: true,
    weeklyDigest: false,
    pushNotifications: true,
  })

  const [saved, setSaved] = useState(false)

  const handleToggle = (key: keyof typeof preferences) => {
    setPreferences({
      ...preferences,
      [key]: !preferences[key],
    })
  }

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="min-h-screen bg-background text-foreground p-8 relative">
      <div className="max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <BackButton />
            <h1 className="text-3xl font-bold">Notification Settings</h1>
          </div>
          <p className="text-muted-foreground ml-11">Manage how you receive notifications</p>
        </div>

        {/* Email Notifications */}
        <Card className="border border-border bg-card p-8 mb-8">
          <h3 className="text-xl font-semibold mb-6">Email Notifications</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-card/50 transition-colors">
              <div>
                <p className="font-medium">Application Status Updates</p>
                <p className="text-sm text-muted-foreground">Get notified when your application status changes</p>
              </div>
              <input
                type="checkbox"
                checked={preferences.applicationStatusUpdates}
                onChange={() => handleToggle("applicationStatusUpdates")}
                className="w-5 h-5 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-card/50 transition-colors">
              <div>
                <p className="font-medium">New Job Recommendations</p>
                <p className="text-sm text-muted-foreground">
                  Receive personalized job recommendations based on your profile
                </p>
              </div>
              <input
                type="checkbox"
                checked={preferences.newJobRecommendations}
                onChange={() => handleToggle("newJobRecommendations")}
                className="w-5 h-5 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-card/50 transition-colors">
              <div>
                <p className="font-medium">Messages</p>
                <p className="text-sm text-muted-foreground">Get notified when you receive new messages</p>
              </div>
              <input
                type="checkbox"
                checked={preferences.messages}
                onChange={() => handleToggle("messages")}
                className="w-5 h-5 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-card/50 transition-colors">
              <div>
                <p className="font-medium">Interview Schedule</p>
                <p className="text-sm text-muted-foreground">Get notified when an interview is scheduled</p>
              </div>
              <input
                type="checkbox"
                checked={preferences.interviewSchedule}
                onChange={() => handleToggle("interviewSchedule")}
                className="w-5 h-5 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-card/50 transition-colors">
              <div>
                <p className="font-medium">Weekly Digest</p>
                <p className="text-sm text-muted-foreground">Receive a weekly summary of your activity</p>
              </div>
              <input
                type="checkbox"
                checked={preferences.weeklyDigest}
                onChange={() => handleToggle("weeklyDigest")}
                className="w-5 h-5 cursor-pointer"
              />
            </div>
          </div>
        </Card>

        {/* Other Notifications */}
        <Card className="border border-border bg-card p-8 mb-8">
          <h3 className="text-xl font-semibold mb-6">Other Notifications</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-card/50 transition-colors">
              <div>
                <p className="font-medium">Push Notifications</p>
                <p className="text-sm text-muted-foreground">Receive push notifications on your device</p>
              </div>
              <input
                type="checkbox"
                checked={preferences.pushNotifications}
                onChange={() => handleToggle("pushNotifications")}
                className="w-5 h-5 cursor-pointer"
              />
            </div>
          </div>
        </Card>

        {/* Save Status */}
        {saved && (
          <div className="mb-8 p-4 bg-green-500/20 border border-green-500/50 rounded-lg text-green-200">
            Notification preferences saved successfully!
          </div>
        )}

        {/* Save Button */}
        <Button onClick={handleSave} className="bg-primary text-primary-foreground hover:bg-primary/90">
          Save Preferences
        </Button>
      </div>
    </div>
  )
}
