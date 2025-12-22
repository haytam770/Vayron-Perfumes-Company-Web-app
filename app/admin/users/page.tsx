"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ThemeToggle } from "@/components/theme-toggle"
import { BackButton } from "@/components/ui/back-button"
import { useDarkMode, getCardStyles, getTextColors } from "@/hooks/use-dark-mode"

interface User {
  id: string
  name: string
  email: string
  type: "job-seeker" | "recruiter"
  status: "active" | "suspended" | "inactive"
  joinDate: string
  applications: number
}

export default function UsersPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [filterType, setFilterType] = useState<string | null>(null)
  const [filterStatus, setFilterStatus] = useState<string | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const isDarkMode = useDarkMode()
  const cardStyles = getCardStyles(isDarkMode)
  const textColors = getTextColors(isDarkMode)

  useEffect(() => {
    loadUsers()
    
    // Auto-refresh every 5 seconds to sync with other admins
    const interval = setInterval(() => {
      console.log("🔄 Auto-refreshing users (admin sync)...")
      loadUsers()
    }, 5000)
    
    // Also refresh when page becomes visible
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        console.log("👁️ Page visible, refreshing users...")
        loadUsers()
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  const loadUsers = async () => {
    try {
      console.log("🔍 Fetching users from API...")
      const response = await fetch(`/api/admin/users?_t=${Date.now()}`, {
        cache: "no-store",
      })
      const data = await response.json()
      console.log("📥 Users API Response:", data)

      if (response.ok && data.success && data.users) {
        setUsers(data.users)
        console.log(`✅ Loaded ${data.users.length} users`)
      } else {
        console.warn("⚠️ Failed to fetch users")
        setUsers([])
      }
    } catch (err) {
      console.error("❌ Error fetching users:", err)
      setUsers([])
    }
  }

  const handleSuspendUser = async (email: string, suspend: boolean) => {
    // TODO: Implement suspend/unsuspend API endpoint
    console.log(`⚠️ Suspend user functionality not yet implemented: ${email}, suspend: ${suspend}`)
    alert("Suspend/unsuspend functionality will be implemented with API endpoint")
    // For now, just reload users
    loadUsers()
  }

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesType = !filterType || user.type === filterType
    const matchesStatus = !filterStatus || user.status === filterStatus
    return matchesSearch && matchesType && matchesStatus
  })

  const statusConfig = {
    active: "bg-amber-100 text-amber-800 border border-amber-200",
    suspended: "bg-red-50 text-red-700 border border-red-200",
    inactive: "bg-gray-100 text-gray-700 border border-gray-200",
  }

  return (
    <div className="min-h-screen p-8 relative">
      {/* Dark Mode Toggle */}
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 pb-6 border-b" style={{ borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)' }}>
          <div className="flex items-center gap-3 mb-2">
            <BackButton />
            <h1 className="text-4xl font-serif" style={{ fontFamily: "'Playfair Display', serif", color: textColors.bold }}>
              User Management
            </h1>
          </div>
          <p className="text-sm" style={{ color: textColors.secondary }}>Manage platform users and their activities</p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-8 pb-8 border-b" style={{ borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)' }}>
          <Input
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-xs rounded-md"
            style={{
              backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'rgba(255, 252, 245, 0.65)',
              borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)',
              color: textColors.primary,
            }}
          />

          <select
            value={filterType || ""}
            onChange={(e) => setFilterType(e.target.value || null)}
            className="rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500/20 outline-none"
            style={{
              backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'rgba(255, 252, 245, 0.65)',
              borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)',
              color: textColors.primary,
            }}
          >
            <option value="">All Types</option>
            <option value="job-seeker">Job Seekers</option>
            <option value="recruiter">Recruiters</option>
          </select>

          <select
            value={filterStatus || ""}
            onChange={(e) => setFilterStatus(e.target.value || null)}
            className="rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-amber-500/20 outline-none"
            style={{
              backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'rgba(255, 252, 245, 0.65)',
              borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)',
              color: textColors.primary,
            }}
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {/* Users Table */}
        <div className="space-y-3">
          {filteredUsers.length > 0 ? (
            filteredUsers.map((user) => (
              <Card 
                key={user.id} 
                className="p-6 transition-all rounded-md"
                style={cardStyles}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = isDarkMode ? '0 12px 40px 0 rgba(0, 0, 0, 0.5)' : '0 12px 40px 0 rgba(0, 0, 0, 0.08)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = isDarkMode ? '0 8px 32px 0 rgba(0, 0, 0, 0.3)' : '0 8px 32px 0 rgba(0, 0, 0, 0.05)'
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div 
                        className="w-10 h-10 rounded-md border flex items-center justify-center text-sm font-bold shrink-0"
                        style={{ 
                          backgroundColor: isDarkMode ? '#d97706' : '#fef3c7',
                          borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.2)' : '#fde68a',
                          color: isDarkMode ? '#ffffff' : '#92400e'
                        }}
                      >
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-semibold" style={{ color: textColors.bold }}>{user.name}</h3>
                        <p className="text-sm" style={{ color: textColors.secondary }}>{user.email}</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-6 flex-1 text-right">
                    <div>
                      <p className="text-xs mb-1" style={{ color: textColors.secondary }}>Type</p>
                      <Badge 
                        className="text-xs rounded-md border"
                        style={{
                          backgroundColor: isDarkMode ? 'rgba(55, 65, 81, 0.5)' : '#f3f4f6',
                          borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.2)' : '#e5e7eb',
                          color: textColors.secondary
                        }}
                      >
                        {user.type === "job-seeker" ? "Job Seeker" : "Recruiter"}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-xs mb-1" style={{ color: textColors.secondary }}>Status</p>
                      <Badge className={`${statusConfig[user.status]} text-xs rounded-md`}>
                        {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-xs mb-1" style={{ color: textColors.secondary }}>Activities</p>
                      <p className="font-semibold text-sm" style={{ color: textColors.bold }}>{user.applications}</p>
                    </div>
                    <div>
                      <p className="text-xs mb-1" style={{ color: textColors.secondary }}>Joined</p>
                      <p className="text-sm" style={{ color: textColors.secondary }}>{user.joinDate}</p>
                    </div>
                  </div>

                  <div className="flex gap-2 ml-4">
                    <Button 
                      size="sm" 
                      className="bg-amber-500 text-white hover:bg-amber-600 border-0 rounded-md shadow-md hover:shadow-lg transition-all font-medium"
                      onClick={() => {
                        // View user details - could open a dialog or navigate to user detail page
                        alert(`User Details:\n\nName: ${user.name}\nEmail: ${user.email}\nType: ${user.type === "job-seeker" ? "Job Seeker" : "Recruiter"}\nStatus: ${user.status}\nActivities: ${user.applications}\nJoined: ${user.joinDate}`)
                      }}
                    >
                      View
                    </Button>
                  </div>
                </div>
              </Card>
            ))
          ) : (
            <Card className="p-8 text-center rounded-md" style={cardStyles}>
              <p style={{ color: textColors.secondary }}>No users found</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
