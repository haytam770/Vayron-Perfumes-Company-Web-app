"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useState, useEffect } from "react"
import { Menu, FileText, User, Bell, LogOut, ChevronRight, LayoutDashboard } from "lucide-react"
import { getUserInstance, hasCapability, clearUserInstance } from "@/lib/client/user-instance"

interface JobSeekerSidebarProps {
  isOpen: boolean
  onToggle: () => void
}

export function JobSeekerSidebar({ isOpen, onToggle }: JobSeekerSidebarProps) {
  const pathname = usePathname()
  const [unreadCount, setUnreadCount] = useState(0)
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [showLogout, setShowLogout] = useState(false)
  const [showLogoutDialog, setShowLogoutDialog] = useState(false)
  const [userName, setUserName] = useState<string>("")
  const [userInitials, setUserInitials] = useState<string>("")
  const [userRole, setUserRole] = useState<string>("Job Seeker")
  
  // Track if notifications page is currently active
  const isNotificationsPage = pathname === "/dashboard/notifications"
  
  useEffect(() => {
    // Check for dark mode
    const checkDarkMode = () => {
      setIsDarkMode(document.documentElement.classList.contains('dark'))
    }
    checkDarkMode()
    
    // Watch for theme changes
    const observer = new MutationObserver(checkDarkMode)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    })
    
    return () => observer.disconnect()
  }, [])

  // Function to get user-specific sessionStorage key (prevents conflicts between accounts)
  const getUserStorageKey = (key: string): string => {
    if (typeof window === "undefined") return key
    const userEmail = localStorage.getItem("userEmail")
    const userHash = userEmail ? btoa(userEmail.trim().toLowerCase()).substring(0, 10) : "default"
    return `${key}_${userHash}`
  }

  /**
   * Fetches notifications from the API and updates the unread count.
   * 
   * IMPORTANT: This function includes logic to prevent the notification badge
   * from reappearing immediately after a user clicks on notifications. This ensures
   * the badge stays hidden after viewing notifications, even when navigating to other pages.
   * 
   * The fix uses user-specific sessionStorage keys to track when a user clicks on
   * notifications, preventing the badge from reappearing for 3 seconds after clicking.
   * This works for all accounts (current and future) because the keys are user-specific.
   * 
   * @param forceRefresh - If true, adds a timestamp to the API URL to bypass cache
   */
  const fetchNotifications = async (forceRefresh = false) => {
    if (typeof window === "undefined") return
    const userEmail = localStorage.getItem("userEmail")
    if (!userEmail) {
      setUnreadCount(0)
      return
    }

    try {
      const normalizedEmail = userEmail.trim().toLowerCase()
      const apiUrl = `/api/notifications?userEmail=${encodeURIComponent(normalizedEmail)}${forceRefresh ? '&_t=' + Date.now() : ''}`
      
      const response = await fetch(apiUrl, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        cache: "no-store", // Ensure fresh data - prevents caching issues
      })

      const data = await response.json()
      if (response.ok && data.success && data.notifications) {
        // Filter to only count REAL unread notifications from recruiters
        // Only count notifications that are:
        // 1. Not marked as read (read: false means readAt is null in database)
        // 2. From recruiters (interview_scheduled, hired, rejected types)
        const validNotificationTypes = ["interview_scheduled", "hired", "rejected"]
        const unread = data.notifications.filter((n: any) => {
          // Must be unread (readAt is null in database, so read is false)
          if (n.read) return false
          
          // Must be a valid notification type from recruiters
          if (!validNotificationTypes.includes(n.type)) return false
          
          // Must have a valid title (not generic "Notification")
          if (!n.title || n.title === "Notification") return false
          
          return true
        }).length
        
        // Get user-specific storage keys (only in browser)
        const clickedKey = typeof window !== "undefined" ? getUserStorageKey("notificationsClicked") : ""
        const clickedTimestampKey = typeof window !== "undefined" ? getUserStorageKey("notificationsClickedTimestamp") : ""
        
        // Check if user just clicked on notifications (within last 3 seconds) - only in browser
        const justClicked = typeof window !== "undefined" && clickedKey
          ? sessionStorage.getItem(clickedKey) === "true"
          : false
        const clickedTimestamp = typeof window !== "undefined" && clickedTimestampKey
          ? sessionStorage.getItem(clickedTimestampKey)
          : null
        const timeSinceClick = clickedTimestamp ? Date.now() - parseInt(clickedTimestamp) : Infinity
        
        // If user just clicked on notifications (within 3 seconds), don't restore the count
        // This prevents the badge from reappearing immediately after clicking
        if (justClicked && unread > 0 && timeSinceClick < 3000) {
          console.log("🔄 Ignoring unread count because user just clicked on notifications (", timeSinceClick, "ms ago)")
          setUnreadCount(0)
          return
        }
        
        // Clear the clicked flag if it's been more than 3 seconds (only in browser)
        if (typeof window !== "undefined" && timeSinceClick >= 3000) {
          if (clickedKey) sessionStorage.removeItem(clickedKey)
          if (clickedTimestampKey) sessionStorage.removeItem(clickedTimestampKey)
        }
        
        // Update unread count with actual value from database
        // This ensures badge only shows for REAL unread notifications from recruiters
        // When user logs out and logs back in, if notifications were marked as read,
        // they will have read: true, so unread count will be 0
        setUnreadCount(unread)
        console.log("🔄 Sidebar unread count updated:", unread, "Total notifications:", data.notifications.length, "Unread from recruiters:", unread)
      } else {
        setUnreadCount(0)
      }
    } catch (err) {
      console.warn("Error fetching notifications:", err)
      // Don't update count on error to avoid false positives
      // Keep current count to prevent flickering
    }
  }

  useEffect(() => {
    if (typeof window !== "undefined") {
      const userEmail = localStorage.getItem("userEmail")
      if (userEmail) {
        // Clear any sessionStorage flags on mount/refresh to ensure fresh state
        // This ensures that after logout/refresh, we read from database, not cached flags
        const clickedKey = getUserStorageKey("notificationsClicked")
        const clickedTimestampKey = getUserStorageKey("notificationsClickedTimestamp")
        const wasOnNotificationsKey = getUserStorageKey("wasOnNotifications")
        sessionStorage.removeItem(clickedKey)
        sessionStorage.removeItem(clickedTimestampKey)
        sessionStorage.removeItem(wasOnNotificationsKey)
        
        // Fetch user profile from API to get name and role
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
              }
              // Set role from database
              if (profile.roleDisplay) {
                setUserRole(profile.roleDisplay)
              }
              console.log("✅ User profile loaded:", { name: profile.name, role: profile.roleDisplay })
            } else {
              console.warn("⚠️ Could not fetch user profile, using defaults")
            }
          } catch (err) {
            console.warn("Could not fetch user profile:", err)
          }
        }
        
        fetchUserProfile()
        // Initial fetch - this will read from database, showing only truly unread notifications
        // Since we cleared sessionStorage flags, it will show correct count from database
        fetchNotifications(true) // Force refresh to get fresh data from database
      }
    }
  }, [])

  useEffect(() => {
    // Get user-specific storage keys
    const wasOnNotificationsKey = getUserStorageKey("wasOnNotifications")
    
    // Immediately refresh when pathname changes to notifications page
    if (pathname === "/dashboard/notifications") {
      console.log("🔔 User navigated to notifications page, refreshing sidebar count...")
      // Set to 0 immediately (optimistic update) - this ensures badge disappears instantly
      setUnreadCount(0)
      
      // Mark that user is on notifications page (user-specific)
      if (typeof window !== "undefined") {
        sessionStorage.setItem(wasOnNotificationsKey, "true")
      }
      
      // Then refresh from API after delay to get actual count
      // Longer delay ensures notifications page has time to mark all as read
      setTimeout(() => {
        fetchNotifications(true) // Force refresh with timestamp
      }, 1500) // Increased delay to ensure all notifications are marked as read
    } else {
      // When navigating away from notifications page, refresh to check for new notifications
      // But don't restore old unread count if we just came from notifications page
      const wasOnNotifications = sessionStorage.getItem(wasOnNotificationsKey) === "true"
      if (wasOnNotifications) {
        // Just came from notifications page, keep count at 0 initially
        // Then check for truly new notifications after a delay
        sessionStorage.removeItem(wasOnNotificationsKey)
        setTimeout(() => {
          fetchNotifications(true) // Force refresh to check for new notifications only
        }, 500)
      }
    }

    // Check for new notifications periodically (but less frequently if on notifications page)
    const interval = setInterval(() => {
      // Only check if not on notifications page
      if (pathname !== "/dashboard/notifications") {
        fetchNotifications(true) // Force refresh to check for new notifications
      }
    }, pathname === "/dashboard/notifications" ? 10000 : 5000) // 10s on notifications page, 5s elsewhere

    // Listen for custom event when notification is marked as read
    const handleNotificationRead = () => {
      console.log("🔔 Notification read event received, immediately refreshing sidebar...")
      // Immediately set to 0 (optimistic update) - ensures badge disappears instantly
      setUnreadCount(0)
      // Then refresh from API after delay to get actual count
      setTimeout(() => {
        fetchNotifications(true) // Force refresh with timestamp
      }, 300) // Small delay to ensure API has processed the read status
    }

    if (typeof window !== "undefined") {
      window.addEventListener("notificationRead", handleNotificationRead)
    }

    return () => {
      clearInterval(interval)
      if (typeof window !== "undefined") {
        window.removeEventListener("notificationRead", handleNotificationRead)
      }
    }
  }, [pathname]) // Add pathname as dependency to react to route changes

  // Menu items with capability requirements (Inheritance Pattern - using getCapabilities())
  const allMenuItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, capability: null }, // Always visible
    { href: "/dashboard/applications", label: "My Applications", icon: FileText, capability: "view:applications" },
    { href: "/dashboard/profile", label: "My Profile", icon: User, capability: "manage:profile" },
    { href: "/dashboard/notifications", label: "Notifications", icon: Bell, capability: "view:applications" }, // Notifications are part of application viewing
  ]

  // Use state to prevent hydration mismatch - filter only on client side
  const [menuItems, setMenuItems] = useState(allMenuItems)

  useEffect(() => {
    // Filter menu items based on user capabilities (OOP Inheritance Pattern) - only on client
    if (typeof window !== "undefined") {
      const userInstance = getUserInstance()
      const filtered = allMenuItems.filter(item => {
        if (!item.capability) return true // Always show items without capability requirement
        return userInstance ? hasCapability(item.capability) : true // Show all during SSR/hydration
      })
      setMenuItems(filtered)
    }
  }, [])

  return (
    <>
      {/* Overlay - Only on mobile, allows clicks through on desktop */}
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
      
      {/* Sidebar - Frosted Glass Effect */}
      <div 
        className={`
          fixed inset-y-0 left-0 z-40
          w-64 min-h-screen p-6 flex flex-col shadow-sm
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
        style={{
          backgroundColor: isDarkMode ? 'rgba(20, 20, 20, 0.7)' : 'rgba(255, 252, 245, 0.65)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderRight: isDarkMode ? '1px solid rgba(255, 255, 255, 0.15)' : '1px solid rgba(255, 255, 255, 0.4)',
          boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.05)',
        }}
      >
        {/* Logo and Hamburger Menu */}
        <div className="flex items-center justify-between mb-8 min-w-0">
          <Link href="/dashboard" className="flex items-center gap-2 group flex-1 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-gray-900/90 dark:bg-gray-100/90 backdrop-blur-sm border border-gray-800/50 dark:border-gray-700/50 flex items-center justify-center text-white dark:text-gray-900 font-bold shadow-lg group-hover:shadow-xl transition-all duration-200 group-hover:scale-105 shrink-0">
              V
            </div>
            <span className="font-bold text-lg text-gray-900 dark:text-gray-100 group-hover:text-gray-800 dark:group-hover:text-gray-200 transition-colors duration-200 truncate">VAYRON</span>
          </Link>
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
          const isActive = pathname === item.href
          
          // Get user-specific storage keys
          const clickedKey = getUserStorageKey("notificationsClicked")
          const clickedTimestampKey = getUserStorageKey("notificationsClickedTimestamp")
          
          // Check if user just clicked on notifications (within last 3 seconds)
          // Only check sessionStorage if we're in the browser
          const hasClickedNotifications = typeof window !== "undefined" 
            ? sessionStorage.getItem(clickedKey) === "true" 
            : false
          const clickedTimestamp = typeof window !== "undefined" 
            ? sessionStorage.getItem(clickedTimestampKey) 
            : null
          const timeSinceClick = clickedTimestamp ? Date.now() - parseInt(clickedTimestamp) : Infinity
          const recentlyClicked = hasClickedNotifications && timeSinceClick < 3000
          
          // Only show badge if:
          // 1. It's the notifications link
          // 2. There are unread notifications
          // 3. User is not currently on notifications page
          // 4. User hasn't just clicked on notifications (within last 3 seconds)
          const hasUnread = item.href === "/dashboard/notifications" && 
                           unreadCount > 0 && 
                           !isNotificationsPage && 
                           !recentlyClicked
          
          return (
            <Link 
              key={item.href} 
              href={item.href}
              onClick={() => {
                // If clicking on notifications, immediately hide badge (optimistic update)
                if (item.href === "/dashboard/notifications") {
                  // Immediately hide badge - this is the key fix
                  setUnreadCount(0)
                  
                  // Mark that user clicked (user-specific to prevent conflicts)
                  if (typeof window !== "undefined") {
                    sessionStorage.setItem(clickedKey, "true")
                    sessionStorage.setItem(clickedTimestampKey, Date.now().toString())
                    
                    // Clear the clicked flag after 3 seconds to allow new notifications to show
                    setTimeout(() => {
                      sessionStorage.removeItem(clickedKey)
                      sessionStorage.removeItem(clickedTimestampKey)
                    }, 3000) // Clear after 3 seconds
                  }
                  
                  // Then refresh from API after a delay to get actual count
                  // This ensures we get the real count after notifications are marked as read
                  setTimeout(() => {
                    fetchNotifications(true) // Force refresh with timestamp
                  }, 1500) // Longer delay to allow notifications page to mark as read
                }
              }}
            >
              <Button
                variant={isActive ? "default" : "ghost"}
                className={`w-full justify-start gap-3 relative rounded-lg transition-all ${
                  isActive 
                    ? "bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-md" 
                    : "text-gray-800 dark:text-gray-200 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-white/60 dark:hover:bg-gray-800/60 hover:font-semibold"
                }`}
              >
                <span className="relative">
                  <item.icon className="w-5 h-5" />
                  {hasUnread && (
                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-card animate-pulse"></span>
                  )}
                </span>
                <span className="font-medium">{item.label}</span>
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
            {userInitials || "U"}
          </div>
          <div className="flex-1 min-w-0 text-left">
            <p 
              className="font-medium truncate transition-colors duration-200"
              style={{ color: isDarkMode ? '#f5f5f5' : '#1a1a1a' }}
            >
              {userName || "User"}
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
                onClick={() => {
                  if (typeof window !== "undefined") {
                    clearUserInstance() // Clear class instance data
                    window.location.href = "/"
                  }
                }}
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
