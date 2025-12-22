"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ThemeToggle } from "@/components/theme-toggle"
import { BackButton } from "@/components/ui/back-button"
import { Check } from "lucide-react"
import { useDarkMode, getCardStyles, getTextColors } from "@/hooks/use-dark-mode"

interface TextSettings {
  landingPageDescription: string
  aboutSection: string
  defaultJobDescription: string
  defaultJobRequirements: string
}

export default function TextSettingsPage() {
  const isDarkMode = useDarkMode()
  const cardStyles = getCardStyles(isDarkMode)
  const textColors = getTextColors(isDarkMode)
  const [settings, setSettings] = useState<TextSettings>({
    landingPageDescription: "",
    aboutSection: "",
    defaultJobDescription: "",
    defaultJobRequirements: "",
  })
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = () => {
    if (typeof window !== "undefined") {
      const savedSettings = localStorage.getItem("companyTextSettings")
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings))
      } else {
        // Default values
        setSettings({
          landingPageDescription: "Welcome to VAYRON, where luxury meets opportunity. Discover your next career milestone with our exclusive hiring platform.",
          aboutSection: "VAYRON is a luxury perfume company dedicated to excellence. We connect talented professionals with exceptional opportunities in the fragrance industry.",
          defaultJobDescription: "We are looking for a talented professional to join our team. This role offers an exciting opportunity to work in a dynamic and innovative environment.",
          defaultJobRequirements: "• Relevant experience in the field\n• Strong communication skills\n• Ability to work in a team\n• Passion for excellence",
        })
      }
    }
  }

  const handleSave = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("companyTextSettings", JSON.stringify(settings))
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    }
  }

  const getCharacterCount = (text: string) => {
    return text ? text.length : 0
  }

  return (
    <div className="min-h-screen p-8 relative">
      {/* Dark Mode Toggle */}
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 pb-6 border-b" style={{ borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)' }}>
          <div>
            <div className="flex items-center gap-3 mb-2">
              <BackButton />
              <h1 className="text-4xl font-serif" style={{ fontFamily: "'Playfair Display', serif", color: textColors.bold }}>
                Company Text Settings
              </h1>
            </div>
            <p className="text-sm ml-11" style={{ color: textColors.secondary }}>Edit text content for landing page, about section, and job descriptions</p>
          </div>
          <Button
            onClick={handleSave}
            className="bg-amber-500 hover:bg-amber-600 text-white rounded-md shadow-md font-medium"
          >
            {saved ? (
              <>
                <Check className="w-4 h-4 mr-2" />
                Saved
              </>
            ) : (
              "Save Changes"
            )}
          </Button>
        </div>

        {/* Save Status */}
        {saved && (
          <div 
            className="mb-6 p-3 rounded-md text-sm border"
            style={{
              backgroundColor: isDarkMode ? 'rgba(34, 197, 94, 0.15)' : '#dcfce7',
              borderColor: isDarkMode ? 'rgba(34, 197, 94, 0.3)' : '#bbf7d0',
              color: isDarkMode ? '#86efac' : '#15803d',
            }}
          >
            Settings saved successfully
          </div>
        )}

        {/* Grid Layout */}
        <div className="space-y-6">
          {/* Row 1: Brand Identity */}
          <div>
            <h2 className="text-2xl font-serif mb-4" style={{ fontFamily: "'Playfair Display', serif", color: textColors.bold }}>
              Brand Identity
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Landing Page Description */}
              <Card className="rounded-md p-6" style={cardStyles}>
                <div className="space-y-3">
                  <Label className="font-medium" style={{ color: textColors.primary }}>Landing Page Description</Label>
                  <div className="relative">
                    <Textarea
                      value={settings.landingPageDescription}
                      onChange={(e) => setSettings({ ...settings, landingPageDescription: e.target.value })}
                      className="min-h-[200px] rounded-md p-4 resize-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                      placeholder="Enter the main description for the landing page..."
                      style={{
                        backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.6)' : 'rgba(255, 255, 255, 0.8)',
                        borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)',
                        color: textColors.primary,
                      }}
                    />
                    <div 
                      className="absolute bottom-3 right-3 text-xs px-2 py-1 rounded"
                      style={{
                        backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.8)' : 'rgba(255, 255, 255, 0.9)',
                        color: textColors.secondary,
                      }}
                    >
                      {getCharacterCount(settings.landingPageDescription)}/500
                    </div>
                  </div>
                </div>
              </Card>

              {/* About Section */}
              <Card className="rounded-md p-6" style={cardStyles}>
                <div className="space-y-3">
                  <Label className="font-medium" style={{ color: textColors.primary }}>About Section</Label>
                  <div className="relative">
                    <Textarea
                      value={settings.aboutSection}
                      onChange={(e) => setSettings({ ...settings, aboutSection: e.target.value })}
                      className="min-h-[200px] rounded-md p-4 resize-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                      placeholder="Enter information about VAYRON company..."
                      style={{
                        backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.6)' : 'rgba(255, 255, 255, 0.8)',
                        borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)',
                        color: textColors.primary,
                      }}
                    />
                    <div 
                      className="absolute bottom-3 right-3 text-xs px-2 py-1 rounded"
                      style={{
                        backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.8)' : 'rgba(255, 255, 255, 0.9)',
                        color: textColors.secondary,
                      }}
                    >
                      {getCharacterCount(settings.aboutSection)}/500
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          {/* Row 2: Recruitment Settings */}
          <div>
            <h2 className="text-2xl font-serif mb-4" style={{ fontFamily: "'Playfair Display', serif", color: textColors.bold }}>
              Recruitment Settings
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Default Job Description Template */}
              <Card className="rounded-md p-6" style={cardStyles}>
                <div className="space-y-3">
                  <Label className="font-medium" style={{ color: textColors.primary }}>Default Job Description Template</Label>
                  <div className="relative">
                    <Textarea
                      value={settings.defaultJobDescription}
                      onChange={(e) => setSettings({ ...settings, defaultJobDescription: e.target.value })}
                      className="min-h-[200px] rounded-md p-4 resize-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                      placeholder="Enter default job description template..."
                      style={{
                        backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.6)' : 'rgba(255, 255, 255, 0.8)',
                        borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)',
                        color: textColors.primary,
                      }}
                    />
                    <div 
                      className="absolute bottom-3 right-3 text-xs px-2 py-1 rounded"
                      style={{
                        backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.8)' : 'rgba(255, 255, 255, 0.9)',
                        color: textColors.secondary,
                      }}
                    >
                      {getCharacterCount(settings.defaultJobDescription)}/500
                    </div>
                  </div>
                </div>
              </Card>

              {/* Default Job Requirements Template */}
              <Card className="rounded-md p-6" style={cardStyles}>
                <div className="space-y-3">
                  <Label className="font-medium" style={{ color: textColors.primary }}>Default Job Requirements Template</Label>
                  <div className="relative">
                    <Textarea
                      value={settings.defaultJobRequirements}
                      onChange={(e) => setSettings({ ...settings, defaultJobRequirements: e.target.value })}
                      className="min-h-[200px] rounded-md p-4 resize-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                      placeholder="Enter default job requirements template..."
                      style={{
                        backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.6)' : 'rgba(255, 255, 255, 0.8)',
                        borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)',
                        color: textColors.primary,
                      }}
                    />
                    <div 
                      className="absolute bottom-3 right-3 text-xs px-2 py-1 rounded"
                      style={{
                        backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.8)' : 'rgba(255, 255, 255, 0.9)',
                        color: textColors.secondary,
                      }}
                    >
                      {getCharacterCount(settings.defaultJobRequirements)}/500
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
