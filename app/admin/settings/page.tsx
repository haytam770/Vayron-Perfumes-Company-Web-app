"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ThemeToggle } from "@/components/theme-toggle"
import { BackButton } from "@/components/ui/back-button"

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    platformName: "VAYRON",
    supportEmail: "support@vayron.com",
    maxJobDuration: "60",
    applicationTimeout: "30",
    enableNotifications: true,
    enableModeration: true,
    maintenanceMode: false,
  })

  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="min-h-screen p-8 relative">
      {/* Dark Mode Toggle */}
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>
      <div className="max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <BackButton />
            <h1 className="text-3xl font-bold">Platform Settings</h1>
          </div>
          <p className="text-muted-foreground ml-11">Configure system-wide settings and features</p>
        </div>

        {/* General Settings */}
        <Card className="border border-border bg-card p-8 mb-8">
          <h3 className="text-xl font-semibold mb-6">General Settings</h3>
          <div className="space-y-6">
            <div>
              <Label className="text-sm font-medium">Platform Name</Label>
              <Input
                value={settings.platformName}
                onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
                className="bg-input border-border mt-2"
              />
            </div>

            <div>
              <Label className="text-sm font-medium">Support Email</Label>
              <Input
                type="email"
                value={settings.supportEmail}
                onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                className="bg-input border-border mt-2"
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label className="text-sm font-medium">Max Job Duration (days)</Label>
                <Input
                  type="number"
                  value={settings.maxJobDuration}
                  onChange={(e) => setSettings({ ...settings, maxJobDuration: e.target.value })}
                  className="bg-input border-border mt-2"
                />
              </div>
              <div>
                <Label className="text-sm font-medium">Application Timeout (days)</Label>
                <Input
                  type="number"
                  value={settings.applicationTimeout}
                  onChange={(e) => setSettings({ ...settings, applicationTimeout: e.target.value })}
                  className="bg-input border-border mt-2"
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Feature Toggles */}
        <Card className="border border-border bg-card p-8 mb-8">
          <h3 className="text-xl font-semibold mb-6">Feature Toggles</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border border-border rounded-lg">
              <div>
                <p className="font-medium">Email Notifications</p>
                <p className="text-sm text-muted-foreground">Enable/disable notification system</p>
              </div>
              <input
                type="checkbox"
                checked={settings.enableNotifications}
                onChange={(e) => setSettings({ ...settings, enableNotifications: e.target.checked })}
                className="w-5 h-5"
              />
            </div>

            <div className="flex items-center justify-between p-4 border border-border rounded-lg">
              <div>
                <p className="font-medium">Content Moderation</p>
                <p className="text-sm text-muted-foreground">Enable/disable moderation system</p>
              </div>
              <input
                type="checkbox"
                checked={settings.enableModeration}
                onChange={(e) => setSettings({ ...settings, enableModeration: e.target.checked })}
                className="w-5 h-5"
              />
            </div>

            <div className="flex items-center justify-between p-4 border border-border rounded-lg">
              <div>
                <p className="font-medium">Maintenance Mode</p>
                <p className="text-sm text-muted-foreground">Put platform in maintenance mode</p>
              </div>
              <input
                type="checkbox"
                checked={settings.maintenanceMode}
                onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
                className="w-5 h-5"
              />
            </div>
          </div>
        </Card>

        {/* Dangerous Zone */}
        <Card className="border border-destructive/50 bg-destructive/10 p-8">
          <h3 className="text-xl font-semibold mb-4 text-destructive">Danger Zone</h3>
          <p className="text-sm text-muted-foreground mb-4">Irreversible actions</p>
          <div className="flex gap-3">
            <Button className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Clear All Cache
            </Button>
            <Button variant="outline" className="border-destructive text-destructive bg-transparent">
              Reset Database
            </Button>
          </div>
        </Card>

        {/* Save Status */}
        {saved && (
          <div className="mt-8 p-4 bg-green-500/20 border border-green-500/50 rounded-lg text-green-200">
            Settings saved successfully!
          </div>
        )}

        {/* Save Button */}
        <div className="mt-8">
          <Button onClick={handleSave} className="bg-primary text-primary-foreground hover:bg-primary/90">
            Save Settings
          </Button>
        </div>
      </div>
    </div>
  )
}
