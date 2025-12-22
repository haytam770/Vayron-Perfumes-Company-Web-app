"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { BackButton } from "@/components/ui/back-button"
import { User } from "lucide-react"

import { useDarkMode, getCardStyles, getTextColors } from "@/hooks/use-dark-mode"
import { loadJobSeekerProfile, saveJobSeekerProfile } from "@/lib/utils"

export default function ProfilePage() {
  const isDarkMode = useDarkMode()
  const cardStyles = getCardStyles(isDarkMode)
  const textColors = getTextColors(isDarkMode)
  const [isEditing, setIsEditing] = useState(false)
  const [profile, setProfile] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    location: "",
    bio: "",
    skills: [] as string[],
    experience: [] as any[],
    profilePicture: "",
  })
  const [profileImagePreview, setProfileImagePreview] = useState("")
  const [newSkill, setNewSkill] = useState("")
  const [newExperience, setNewExperience] = useState({
    title: "",
    company: "",
    startDate: "",
    endDate: "",
    isPresent: false,
    description: "",
  })

  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fetch profile from API instead of localStorage
    const fetchProfile = async () => {
      if (typeof window === "undefined") return

      try {
        setLoading(true)
        const userEmail = localStorage.getItem("userEmail")
        
        if (!userEmail) {
          console.log("❌ No user email found")
          setLoading(false)
          return
        }

        console.log("🔍 Fetching profile from API for:", userEmail)

        const normalizedEmail = userEmail.trim().toLowerCase()
        const apiUrl = `/api/profile?userEmail=${encodeURIComponent(normalizedEmail)}`

        const response = await fetch(apiUrl, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        })

        const data = await response.json()
        console.log("📥 Profile API Response:", data)

        if (!response.ok) {
          throw new Error(data.error || "Failed to fetch profile")
        }

        if (data.success && data.profile) {
          console.log("✅ Profile loaded from database:", data.profile)
          setProfile({
            firstName: data.profile.firstName || "",
            lastName: data.profile.lastName || "",
            email: data.profile.email || userEmail,
            phone: data.profile.phone || "",
            location: data.profile.location || "",
            bio: data.profile.bio || "",
            skills: data.profile.skills || [],
            experience: data.profile.experience || [],
            profilePicture: data.profile.profilePicture || "",
          })
          if (data.profile.profilePicture) {
            setProfileImagePreview(data.profile.profilePicture)
          }
        } else {
          // No profile found, set email only
          setProfile((prev) => ({ ...prev, email: userEmail }))
        }
      } catch (err) {
        console.error("❌ Error fetching profile:", err)
        // Fallback: set email only
        const userEmail = localStorage.getItem("userEmail")
        if (userEmail) {
          setProfile((prev) => ({ ...prev, email: userEmail }))
        }
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [])

  const handleSaveProfile = async () => {
    if (typeof window === "undefined") return

    try {
      let updatedProfile = { ...profile }
      
      // If there's a pending experience entry, add it directly to the profile before saving
      if (newExperience.title && newExperience.company && newExperience.startDate) {
        const duration = newExperience.isPresent
          ? `${newExperience.startDate} - Present`
          : newExperience.endDate
          ? `${newExperience.startDate} - ${newExperience.endDate}`
          : newExperience.startDate

        const exp = {
          id: `exp-${Date.now()}`,
          title: newExperience.title.trim(),
          company: newExperience.company.trim(),
          duration: duration,
          description: newExperience.description?.trim() || "",
          startDate: newExperience.startDate,
          endDate: newExperience.isPresent ? "" : newExperience.endDate,
          isPresent: newExperience.isPresent,
        }

        updatedProfile = {
          ...updatedProfile,
          experience: [...(updatedProfile.experience || []), exp],
        }

        // Clear the form after adding
        setNewExperience({
          title: "",
          company: "",
          startDate: "",
          endDate: "",
          isPresent: false,
          description: "",
        })
      }
      
      // Ensure experience array is included when saving
      const profileToSave = {
        ...updatedProfile,
        experience: updatedProfile.experience || [],
      }
      
      // Save to database via API
      const accountEmail = localStorage.getItem("userEmail") || profileToSave.email || ""
      console.log("💾 Saving profile to database...")

      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userEmail: accountEmail,
          firstName: profileToSave.firstName,
          lastName: profileToSave.lastName,
          phone: profileToSave.phone,
          location: profileToSave.location,
          bio: profileToSave.bio,
          profilePicture: profileToSave.profilePicture,
          headline: "", // Can be added later if needed
          resumeUrl: null, // Can be added later if needed
          skills: profileToSave.skills,
          experience: profileToSave.experience,
          socials: {}, // Can be added later if needed
        }),
      })

      const data = await response.json()
      console.log("📥 Profile Save API Response:", data)

      if (!response.ok) {
        throw new Error(data.error || "Failed to save profile")
      }

      console.log("✅ Profile saved successfully to database")
      setProfile(profileToSave) // Update state to reflect saved data
      setIsEditing(false)
    } catch (error) {
      console.error("❌ Error saving profile:", error)
      alert(error instanceof Error ? error.message : "Failed to save profile. Please try again.")
    }
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!file.type.startsWith("image/")) {
        alert("Please upload an image file")
        return
      }
      if (file.size > 5 * 1024 * 1024) {
        alert("Image size should be less than 5MB")
        return
      }

      const reader = new FileReader()
      reader.onloadend = () => {
        const result = reader.result as string
        setProfileImagePreview(result)
        setProfile({ ...profile, profilePicture: result })
      }
      reader.readAsDataURL(file)
    }
  }

  const handleAddSkill = () => {
    if (newSkill && !profile.skills.includes(newSkill)) {
      setProfile({
        ...profile,
        skills: [...profile.skills, newSkill],
      })
      setNewSkill("")
    }
  }

  const handleRemoveSkill = (skill: string) => {
    setProfile({
      ...profile,
      skills: profile.skills.filter((s) => s !== skill),
    })
  }

  const handleAddExperience = () => {
    if (!newExperience.title || !newExperience.company || !newExperience.startDate) {
      alert("Please fill in Job Title, Company, and Start Date")
      return
    }

    const duration = newExperience.isPresent
      ? `${newExperience.startDate} - Present`
      : newExperience.endDate
      ? `${newExperience.startDate} - ${newExperience.endDate}`
      : newExperience.startDate

    const exp = {
      id: `exp-${Date.now()}`,
      title: newExperience.title.trim(),
      company: newExperience.company.trim(),
      duration: duration,
      description: newExperience.description.trim() || "",
      startDate: newExperience.startDate,
      endDate: newExperience.isPresent ? "" : newExperience.endDate,
      isPresent: newExperience.isPresent,
    }

    setProfile({
      ...profile,
      experience: [...(profile.experience || []), exp],
    })

    setNewExperience({
      title: "",
      company: "",
      startDate: "",
      endDate: "",
      isPresent: false,
      description: "",
    })
  }

  const handleRemoveExperience = (id: string) => {
    setProfile({
      ...profile,
      experience: profile.experience.filter((exp) => exp.id !== id),
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-8">
        <div className="text-center">
          <p style={{ color: textColors.secondary }}>Loading profile...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-transparent text-foreground relative p-8">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <BackButton />
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">My Profile</h1>
            </div>
            <p className="text-gray-700 dark:text-gray-300 ml-11">Manage your professional profile</p>
          </div>
          <Button
            onClick={() => (isEditing ? handleSaveProfile() : setIsEditing(true))}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {isEditing ? "Save Profile" : "Edit Profile"}
          </Button>
        </div>

        <Card 
          className="p-8 mb-8 animate-fade-in border-0"
          style={{
            ...cardStyles,
            border: `2px solid ${isDarkMode ? 'rgba(212, 175, 55, 0.5)' : 'rgba(212, 175, 55, 0.4)'}`,
          }}
        >
          <div className="flex items-start gap-6 mb-8 pb-8 border-b-0" style={{ borderBottom: `2px solid ${isDarkMode ? 'rgba(0, 0, 0, 0.6)' : 'rgba(0, 0, 0, 0.4)'}` }}>
            <div className="relative group">
              <label
                htmlFor="profile-picture-upload"
                className="cursor-pointer block relative outline-none focus:outline-none"
              >
                {profile.profilePicture || profileImagePreview ? (
                  <div 
                    className="w-56 h-56 rounded-lg overflow-hidden border-0 shadow-md bg-muted"
                    style={{
                      border: `2px solid ${isDarkMode ? 'rgba(212, 175, 55, 0.5)' : 'rgba(212, 175, 55, 0.4)'}`,
                    }}
                  >
                    <img
                      src={profileImagePreview || profile.profilePicture}
                      alt="Profile"
                      className="w-full h-full object-cover outline-none"
                      style={{
                        objectPosition: "top",
                        imageRendering: "auto",
                        objectFit: "cover",
                        outline: "none",
                        border: "none",
                      }}
                    />
                  </div>
                ) : (
                  <div 
                    className="w-56 h-56 rounded-lg bg-primary/20 flex items-center justify-center border-2"
                    style={{
                      borderColor: isDarkMode ? 'rgba(212, 175, 55, 0.5)' : 'rgba(212, 175, 55, 0.4)',
                    }}
                  >
                    <User className="w-24 h-24 text-primary/40" />
                  </div>
                )}
                {isEditing && (
                  <div className="absolute inset-0 bg-black/40 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="bg-primary text-primary-foreground rounded-full p-3">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-8 w-8"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                  </div>
                )}
              </label>
              {isEditing && (
                <input
                  id="profile-picture-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  style={{ outline: "none" }}
                />
              )}
            </div>
            <div className="flex-1">
              {isEditing ? (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium">First Name</Label>
                    <Input
                      value={profile.firstName}
                      onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                      className="bg-input border-border mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Last Name</Label>
                    <Input
                      value={profile.lastName}
                      onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                      className="bg-input border-border mt-1"
                    />
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="text-2xl font-bold">
                    {profile.firstName} {profile.lastName}
                  </h2>
                  <p className="text-muted-foreground">{profile.location}</p>
                </>
              )}
            </div>
          </div>

          <div className="mb-8 pb-8 border-b-0" style={{ borderBottom: `2px solid ${isDarkMode ? 'rgba(0, 0, 0, 0.6)' : 'rgba(0, 0, 0, 0.4)'}` }}>
            <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Email</p>
                {isEditing ? (
                  <Input
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    className="bg-input border-border"
                  />
                ) : (
                  <p className="font-medium">{profile.email}</p>
                )}
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Phone</p>
                {isEditing ? (
                  <Input
                    value={profile.phone}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    className="bg-input border-border"
                  />
                ) : (
                  <p className="font-medium">{profile.phone}</p>
                )}
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Location</p>
                {isEditing ? (
                  <Input
                    value={profile.location}
                    onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                    className="bg-input border-border"
                  />
                ) : (
                  <p className="font-medium">{profile.location}</p>
                )}
              </div>
            </div>
          </div>

          <div className="mb-8 pb-8 border-b-0" style={{ borderBottom: `2px solid ${isDarkMode ? 'rgba(0, 0, 0, 0.6)' : 'rgba(0, 0, 0, 0.4)'}` }}>
            <h3 className="text-lg font-semibold mb-4">Professional Bio</h3>
            {isEditing ? (
              <Textarea
                value={profile.bio}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                className="w-full bg-input border border-border text-foreground focus:border-accent outline-none"
                rows={4}
              />
            ) : (
              <p className="text-muted-foreground leading-relaxed">{profile.bio}</p>
            )}
          </div>

          <div className="mb-8 pb-8 border-b-0" style={{ borderBottom: `2px solid ${isDarkMode ? 'rgba(0, 0, 0, 0.6)' : 'rgba(0, 0, 0, 0.4)'}` }}>
            <h3 className="text-lg font-semibold mb-4">Skills</h3>
            <div className="flex flex-wrap gap-2 mb-4">
              {profile.skills.map((skill) => (
                <Badge key={skill} className="bg-accent text-accent-foreground px-3 py-1 flex items-center gap-2">
                  {skill}
                  {isEditing && (
                    <button onClick={() => handleRemoveSkill(skill)} className="ml-1 hover:opacity-70">
                      ✕
                    </button>
                  )}
                </Badge>
              ))}
            </div>
            {isEditing && (
              <div className="flex gap-2">
                <Input
                  placeholder="Add a skill"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleAddSkill()}
                  className="bg-input border-border flex-1"
                />
                <Button onClick={handleAddSkill} variant="outline" className="border-border bg-transparent">
                  Add
                </Button>
              </div>
            )}
          </div>

          <div className="mb-8 pb-8 border-b-0" style={{ borderBottom: `2px solid ${isDarkMode ? 'rgba(0, 0, 0, 0.6)' : 'rgba(0, 0, 0, 0.4)'}` }}>
            <h3 className="text-lg font-semibold mb-4">Experience</h3>
            <div className="space-y-4 mb-4">
              {profile.experience && profile.experience.length > 0 ? (
                profile.experience.map((exp) => (
                  <div 
                    key={exp.id} 
                    className="border-0 rounded-lg p-4 transition-all duration-200"
                    style={{
                      border: `2px solid ${isDarkMode ? 'rgba(212, 175, 55, 0.6)' : 'rgba(212, 175, 55, 0.5)'}`,
                      boxShadow: isDarkMode 
                        ? '0 2px 8px 0 rgba(212, 175, 55, 0.15)' 
                        : '0 2px 8px 0 rgba(212, 175, 55, 0.12)',
                    }}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h4 className="font-semibold mb-1">{exp.title}</h4>
                        <p className="text-sm text-accent mb-1">{exp.company}</p>
                        <p className="text-sm text-muted-foreground">{exp.duration}</p>
                      </div>
                      {isEditing && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-destructive text-destructive bg-transparent ml-4"
                          onClick={() => handleRemoveExperience(exp.id)}
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                    {exp.description && (
                    <div 
                      className="mt-3 pt-3 border-t-0"
                      style={{
                        borderTop: `1px solid ${isDarkMode ? 'rgba(212, 175, 55, 0.4)' : 'rgba(212, 175, 55, 0.3)'}`,
                      }}
                    >
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">{exp.description}</p>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground italic">No experience added yet.</p>
              )}
            </div>
            {isEditing && (
              <div 
                className="border-0 rounded-lg p-4 space-y-4"
                style={{
                  border: `2px solid ${isDarkMode ? 'rgba(212, 175, 55, 0.6)' : 'rgba(212, 175, 55, 0.5)'}`,
                  boxShadow: isDarkMode 
                    ? '0 2px 8px 0 rgba(212, 175, 55, 0.15)' 
                    : '0 2px 8px 0 rgba(212, 175, 55, 0.12)',
                }}
              >
                <h4 className="font-semibold">Add Experience</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Job Title *</Label>
                    <Input
                      value={newExperience.title}
                      onChange={(e) => setNewExperience({ ...newExperience, title: e.target.value })}
                      className="bg-input border-border mt-1"
                      placeholder="e.g., Senior Developer"
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Company *</Label>
                    <Input
                      value={newExperience.company}
                      onChange={(e) => setNewExperience({ ...newExperience, company: e.target.value })}
                      className="bg-input border-border mt-1"
                      placeholder="e.g., Tech Corp"
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Start Date *</Label>
                    <Input
                      type="date"
                      value={newExperience.startDate}
                      onChange={(e) => setNewExperience({ ...newExperience, startDate: e.target.value })}
                      className="bg-input border-border mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-medium">End Date</Label>
                    <Input
                      type="date"
                      value={newExperience.endDate}
                      onChange={(e) => setNewExperience({ ...newExperience, endDate: e.target.value, isPresent: false })}
                      className="bg-input border-border mt-1"
                      disabled={newExperience.isPresent}
                    />
                    <div className="flex items-center gap-2 mt-2">
                      <input
                        type="checkbox"
                        id="isPresent"
                        checked={newExperience.isPresent}
                        onChange={(e) => setNewExperience({ ...newExperience, isPresent: e.target.checked, endDate: "" })}
                        className="rounded"
                      />
                      <Label htmlFor="isPresent" className="text-sm text-muted-foreground">
                        Present
                      </Label>
                    </div>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium">Description</Label>
                  <Textarea
                    value={newExperience.description}
                    onChange={(e) => setNewExperience({ ...newExperience, description: e.target.value })}
                    className="bg-input border-border mt-1"
                    rows={3}
                    placeholder="Describe your role and achievements..."
                  />
                </div>
                <Button onClick={handleAddExperience} className="bg-gradient-to-r from-blue-600 to-blue-500 text-white hover:from-blue-700 hover:to-blue-600 shadow-md hover:shadow-lg transition-all">
                  Add Experience
                </Button>
              </div>
            )}
          </div>

          {isEditing && (
            <div className="mt-8 pt-8 border-t-0" style={{ borderTop: `2px solid ${isDarkMode ? 'rgba(0, 0, 0, 0.6)' : 'rgba(0, 0, 0, 0.4)'}` }}>
              <Button
                onClick={handleSaveProfile}
                className="bg-gradient-to-r from-emerald-600 to-emerald-500 text-white hover:from-emerald-700 hover:to-emerald-600 w-full shadow-md hover:shadow-lg transition-all"
              >
                Save Profile
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
