"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Menu, LayoutDashboard, Users, Briefcase, UserCog, UsersRound, FileText, LogOut, ChevronRight, PieChart } from "lucide-react"
import { useState, useEffect } from "react"
import { getUserInstance, hasCapability, clearUserInstance } from "@/lib/client/user-instance"

interface AdminSidebarProps {
  isOpen: boolean
  onToggle: () => void
}

export function AdminSidebar({ isOpen, onToggle }: AdminSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [showLogout, setShowLogout] = useState(false)
  const [showLogoutDialog, setShowLogoutDialog] = useState(false)
  const [userName, setUserName] = useState<string>("")
  const [userInitials, setUserInitials] = useState<string>("")
  const [userRole, setUserRole] = useState<string>("Admin")

  useEffect(() => {
    const checkDarkMode = () => {
      setIsDarkMode(document.documentElement.classList.contains('dark'))
    }
    checkDarkMode()
    
    const observer = new MutationObserver(checkDarkMode)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    })
    
    return () => observer.disconnect()
  }, [])

  // Menu items with capability requirements (Inheritance Pattern - using getCapabilities())
  const allMenuItems = [
    { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard, capability: null }, // Always visible
    { href: "/admin/users", label: "User Management", icon: Users, capability: "manage:users" },
    { href: "/admin/jobs", label: "Job Management", icon: Briefcase, capability: "moderate:jobs" },
    { href: "/admin/recruiters", label: "Recruiter Management", icon: UserCog, capability: "manage:users" },
    { href: "/admin/candidates", label: "Candidate Management", icon: UsersRound, capability: "manage:users" },
    { href: "/admin/financials", label: "Financials", icon: PieChart, capability: "view:reports" },
    { href: "/admin/text-settings", label: "Company Text Settings", icon: FileText, capability: "configure:system" },
  ]

  // Filter menu items based on user capabilities (OOP Inheritance Pattern)
  const userInstance = getUserInstance()
  const menuItems = allMenuItems.filter(item => {
    if (!item.capability) return true // Always show items without capability requirement
    return userInstance ? hasCapability(item.capability) : false
  })

  useEffect(() => {
    // Fetch user profile from API to get name and role
    if (typeof window !== "undefined") {
      const userEmail = localStorage.getItem("userEmail")
      if (userEmail) {
        const fetchUserProfile = async () => {
          try {
            const normalizedEmail = userEmail.trim().toLowerCase()
            const apiUrl = `/api/profile?userEmail=${encodeURIComponent(normalizedEmail)}`
            
            const response = await fetch(apiUrl, {
              method: "GET",
              headers: {
                "Content-Type": "application/json",
              },
            })

            const data = await response.json()
            if (response.ok && data.success && data.profile) {
              const profile = data.profile
              if (profile.name) {
                setUserName(profile.name)
                // Get initials
                const nameParts = profile.name.trim().split(" ")
                if (nameParts.length >= 2) {
                  setUserInitials((nameParts[0][0] + nameParts[1][0]).toUpperCase())
                } else if (nameParts.length === 1 && nameParts[0].length >= 2) {
                  setUserInitials(nameParts[0].substring(0, 2).toUpperCase())
                } else {
                  setUserInitials(profile.name.substring(0, 2).toUpperCase())
                }
              } else {
                // Fallback to email if name not available
                const name = normalizedEmail.split("@")[0]
                setUserName(name.charAt(0).toUpperCase() + name.slice(1))
                setUserInitials(name.charAt(0).toUpperCase())
              }
              // Set role from database
              if (profile.roleDisplay) {
                setUserRole(profile.roleDisplay)
              }
              console.log("✅ User profile loaded:", { name: profile.name || normalizedEmail, role: profile.roleDisplay })
            } else {
              // Fallback to email if API fails
              const name = normalizedEmail.split("@")[0]
              setUserName(name.charAt(0).toUpperCase() + name.slice(1))
              setUserInitials(name.charAt(0).toUpperCase())
              console.warn("⚠️ Could not fetch user profile, using email as fallback")
            }
          } catch (err) {
            console.warn("Could not fetch user profile:", err)
            // Fallback to email
            const name = userEmail.split("@")[0]
            setUserName(name.charAt(0).toUpperCase() + name.slice(1))
            setUserInitials(name.charAt(0).toUpperCase())
          }
        }
        
        fetchUserProfile()
      }
    }
  }, [])

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      clearUserInstance() // Clear class instance data
      router.push("/")
    }
  }

  return (
    <>
      {/* Overlay - Only on mobile when sidebar is open */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 lg:hidden"
          onClick={onToggle}
        />
      )}
      
      {/* Hamburger Menu Button - Always visible on left edge when sidebar is closed */}
      {!isOpen && (
        <Button
          variant="outline"
          size="icon"
          onClick={onToggle}
          className="fixed top-6 left-4 z-50 h-10 w-10 bg-background/80 dark:bg-gray-800/80 backdrop-blur-sm border-2 shadow-lg hover:shadow-xl transition-all"
        >
          <Menu className="h-5 w-5" />
        </Button>
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-40
        w-80 min-h-screen border-r border-gray-200 dark:border-gray-700 flex flex-col
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
      {/* Background Image - Positioned at Bottom, Matching Layout */}
      <div 
        className="absolute inset-0 bg-[url('/bright-hero.jpg')] bg-cover bg-no-repeat"
        style={{
          backgroundPosition: "center bottom",
          backgroundSize: "cover",
          backgroundAttachment: "fixed"
        }}
      />
      
      {/* Overlay Matching Main Layout but Lighter for Sidebar - Dark mode support */}
      <div className="absolute inset-0 bg-white/60 dark:bg-gray-900/70 backdrop-blur-sm" />
      
      {/* Content Layer */}
      <div className="relative z-10 flex flex-col p-6 h-full">
        <div className="flex items-center justify-between mb-8 min-w-0">
          <Link href="/admin/dashboard" className="flex items-center gap-3 group flex-1 min-w-0">
            <div className="w-14 h-14 rounded-md bg-gray-900/90 dark:bg-gray-100/90 backdrop-blur-sm border border-gray-800/50 dark:border-gray-700/50 flex items-center justify-center text-white dark:text-gray-900 font-bold shadow-sm group-hover:shadow-md transition-all duration-200 group-hover:scale-105 shrink-0">
              V
            </div>
            <span className="font-bold text-xl text-slate-900 dark:text-gray-100 truncate" style={{ fontFamily: "'Playfair Display', serif" }}>VAYRON</span>
          </Link>
          {/* Hamburger Menu Button - Inside sidebar on right side when open */}
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggle}
            className="h-8 w-8 hover:bg-accent shrink-0"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>

      <nav className="flex-1 space-y-2">
        {menuItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
            const IconComponent = item.icon
          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant={isActive ? "default" : "ghost"}
                  className={`w-full justify-start gap-3 rounded-md transition-all relative ${
                    isActive 
                      ? "bg-amber-50/95 dark:bg-amber-900/40 text-amber-600 dark:text-amber-300 border-l-4 border-amber-500 dark:border-amber-400 shadow-md hover:bg-amber-100 dark:hover:bg-amber-900/50 font-semibold" 
                      : "text-slate-900 dark:text-gray-100 hover:text-slate-950 dark:hover:text-gray-50 hover:bg-white/80 dark:hover:bg-gray-800/50 font-semibold"
                  }`}
                >
                  <IconComponent className="w-5 h-5" />
                  <span className="font-semibold">{item.label}</span>
              </Button>
            </Link>
          )
        })}
      </nav>

        {/* User Profile Section */}
        <div className="pt-4 border-t" style={{ borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)' }}>
          {/* User Name - Clickable */}
          <button
            onClick={() => setShowLogout(!showLogout)}
            className="w-full flex items-center gap-3 p-3 rounded-lg transition-all duration-200"
            style={{
              backgroundColor: 'transparent',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = isDarkMode ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent'
            }}
          >
            <div 
              className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-sm shrink-0 transition-transform duration-200"
              style={{ backgroundColor: isDarkMode ? '#d97706' : '#d97706' }}
            >
              {userInitials || "A"}
            </div>
            <div className="flex-1 min-w-0 text-left">
              <p 
                className="font-medium truncate transition-colors duration-200"
                style={{ color: isDarkMode ? '#f5f5f5' : '#1a1a1a' }}
              >
                {userName || "Admin"}
              </p>
              <p 
                className="text-xs truncate transition-colors duration-200 mt-0.5"
                style={{ color: isDarkMode ? '#b0b0b0' : '#666666' }}
              >
                {userRole}
              </p>
            </div>
            <ChevronRight 
              className={`w-4 h-4 transition-transform shrink-0 duration-200 ${showLogout ? 'rotate-90' : ''}`}
              style={{ color: isDarkMode ? '#b0b0b0' : '#666666' }}
            />
          </button>

          {/* Logout Button - Appears when name is clicked */}
          {showLogout && (
            <div className="mt-2 pt-2 border-t" style={{ borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)' }}>
              <button
                onClick={() => setShowLogoutDialog(true)}
                className="w-full flex items-center px-4 py-2.5 rounded-lg border transition-all duration-200 group"
                style={{
                  backgroundColor: '#ffffff',
                  borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)',
                  color: isDarkMode ? '#1a1a1a' : '#1a1a1a',
                  gap: '12px',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = isDarkMode ? 'rgba(239, 68, 68, 0.1)' : '#fef2f2'
                  e.currentTarget.style.borderColor = isDarkMode ? 'rgba(239, 68, 68, 0.3)' : '#fecaca'
                  e.currentTarget.style.color = '#ef4444'
                  const svg = e.currentTarget.querySelector('svg')
                  if (svg) svg.style.color = '#ef4444'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#ffffff'
                  e.currentTarget.style.borderColor = isDarkMode ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)'
                  e.currentTarget.style.color = isDarkMode ? '#1a1a1a' : '#1a1a1a'
                  const svg = e.currentTarget.querySelector('svg')
                  if (svg) svg.style.color = isDarkMode ? '#1a1a1a' : '#1a1a1a'
                }}
              >
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  width="20" 
                  height="20" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                  className="logout-icon transition-colors duration-200"
                  style={{ color: isDarkMode ? '#1a1a1a' : '#1a1a1a' }}
                >
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                  <polyline points="16 17 21 12 16 7"></polyline>
                  <line x1="21" y1="12" x2="9" y2="12"></line>
                </svg>
                <span className="font-medium">Log out</span>
              </button>
            </div>
          )}
        </div>

        {/* Logout Confirmation Dialog */}
        <Dialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
          <DialogContent className="rounded-lg">
            <DialogHeader>
              <DialogTitle style={{ color: isDarkMode ? '#f5f5f5' : '#1a1a1a' }}>Are you sure you want to log out?</DialogTitle>
              <DialogDescription style={{ color: isDarkMode ? '#b0b0b0' : '#666666' }}>
                You will be signed out of your account.
              </DialogDescription>
            </DialogHeader>
            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowLogoutDialog(false)}
                className="flex-1"
                style={{
                  backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'rgba(255, 252, 245, 0.65)',
                  borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)',
                  color: isDarkMode ? '#f5f5f5' : '#1a1a1a',
                }}
              >
                No
        </Button>
              <Button
                onClick={handleLogout}
                className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700"
              >
                Yes
        </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
    </>
  )
}
