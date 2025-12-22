"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Briefcase, Calendar, Clock, XCircle, Bell } from "lucide-react"
import { BackButton } from "@/components/ui/back-button"

interface Notification {
  id: string
  type: "interview_scheduled" | "rejected" | "hired"
  title: string
  message: string
  jobTitle?: string
  company?: string
  interviewDate?: string
  interviewTime?: string
  createdAt: string
  read: boolean
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isDarkMode, setIsDarkMode] = useState(false)

  useEffect(() => {
    // Check initial theme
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

  useEffect(() => {
    // Fetch notifications from API instead of localStorage
    const fetchNotifications = async () => {
      if (typeof window === "undefined") return

      try {
        const userEmail = localStorage.getItem("userEmail")
        if (!userEmail) {
          console.log("❌ No user email found")
          return
        }

        console.log("🔍 Fetching notifications from API for:", userEmail)

        const normalizedEmail = userEmail.trim().toLowerCase()
        const apiUrl = `/api/notifications?userEmail=${encodeURIComponent(normalizedEmail)}`

        const response = await fetch(apiUrl, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        })

        const data = await response.json()
        console.log("📥 Notifications API Response:", data)

        if (!response.ok) {
          throw new Error(data.error || "Failed to fetch notifications")
        }

        if (data.success && data.notifications) {
          console.log(`✅ Received ${data.notifications.length} notifications from API`)
          
          // Transform to match frontend format and filter out status_update notifications and generic "Notification" types
          const formattedNotifications: Notification[] = data.notifications
            .filter((notif: any) => {
              // Remove status_update notifications
              if (notif.type === "status_update") return false
              // Remove notifications that would show as generic "Notification" label
              const validTypes = ["interview_scheduled", "rejected", "hired"]
              if (!validTypes.includes(notif.type)) return false
              // Remove notifications with generic "Notification" title
              if (notif.title === "Notification" || !notif.title) return false
              return true
            })
            .map((notif: any) => ({
              id: notif.id,
              type: notif.type,
              title: notif.title,
              message: notif.message,
              read: notif.read,
              createdAt: notif.createdAt,
              createdDate: notif.createdDate,
              interviewTime: notif.interviewTime,
            }))

          // Sort by date (newest first) - API already does this, but just in case
          const sortedNotifications = formattedNotifications.sort((a: Notification, b: Notification) => {
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          })
          
          setNotifications(sortedNotifications)
          const unreadNotifications = sortedNotifications.filter((n: Notification) => !n.read)
          setUnreadCount(unreadNotifications.length)

          // Auto-mark all notifications as read when page is opened/viewed
          // This ensures that once a user views the notifications page, all notifications
          // are marked as read in the database, preventing the badge from reappearing.
          // This works for all accounts (current and future) because it's based on database state.
          if (unreadNotifications.length > 0) {
            console.log(`📤 Auto-marking ${unreadNotifications.length} unread notifications as read when page opened...`)
            
            // Mark all unread notifications as read in the database
            // This is permanent - once marked as read, they stay read
            Promise.all(
              unreadNotifications.map(async (notif) => {
                try {
                  const apiUrl = `/api/notifications/${notif.id}/read?userEmail=${encodeURIComponent(normalizedEmail)}`
                  const response = await fetch(apiUrl, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                  })
                  
                  if (response.ok) {
                    // Trigger event to notify sidebar
                    if (typeof window !== "undefined") {
                      window.dispatchEvent(new CustomEvent("notificationRead", { detail: { notificationId: notif.id } }))
                    }
                    return true
                  }
                } catch (err) {
                  console.error(`Error marking notification ${notif.id} as read:`, err)
                }
                return false
              })
            ).then((results) => {
              const successCount = results.filter(Boolean).length
              console.log(`✅ Marked ${successCount} notifications as read on page open`)
              
              // Update local state to reflect all notifications as read
              setNotifications((prev) =>
                prev.map((n) => ({ ...n, read: true }))
              )
              setUnreadCount(0)
              
              // Trigger custom event to notify sidebar to refresh immediately
              if (typeof window !== "undefined") {
                window.dispatchEvent(new CustomEvent("notificationRead", { 
                  detail: { allRead: true } 
                }))
                console.log("🔔 Dispatched notificationRead event to update sidebar")
              }
            })
          }
        } else {
          console.warn("⚠️ API returned unexpected format:", data)
          setNotifications([])
          setUnreadCount(0)
        }
      } catch (err) {
        console.error("❌ Error fetching notifications:", err)
        setNotifications([])
        setUnreadCount(0)
      }
    }

    fetchNotifications()
  }, [])

  const getNotificationIcon = (type: string) => {
    const iconClass = "w-6 h-6"
    switch (type) {
      case "interview_scheduled":
        return <Calendar className={iconClass} />
      case "hired":
        return <Briefcase className={iconClass} />
      case "rejected":
        return <XCircle className={iconClass} />
      default:
        return <Briefcase className={iconClass} />
    }
  }

  const getStatusLabel = (type: string) => {
    switch (type) {
      case "interview_scheduled":
        return "Interview Scheduled"
      case "hired":
        return "Hired"
      case "rejected":
        return "Rejected"
      default:
        return "Notification"
    }
  }

  const getIconColor = (type: string) => {
    switch (type) {
      case "interview_scheduled":
        return "text-blue-600 dark:text-blue-400"
      case "hired":
        return "text-emerald-600 dark:text-emerald-400"
      case "rejected":
        return "text-red-600 dark:text-red-400"
      default:
        return "text-gray-600 dark:text-gray-400"
    }
  }

  const capitalizeTitleCase = (text: string) => {
    if (!text) return ""
    return text
      .toLowerCase()
      .split(" ")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  }

  return (
    <div className="min-h-screen relative p-8">
      <div className="max-w-[750px] mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <BackButton />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Notifications</h1>
          </div>
          <p className="text-gray-700 dark:text-gray-300 ml-11">Stay updated on your job applications</p>
        </div>

        {notifications.length > 0 ? (
          <div className="space-y-4">
            {notifications.map((notification, index) => {
              // Premium color gradients for each notification card (rotating through schemes)
              const colorSchemes = [
                { border: 'border-2 border-emerald-200/60 dark:border-emerald-700/50', gradient: 'bg-gradient-to-br from-emerald-50 via-white to-teal-50/50 dark:from-emerald-950/30 dark:via-gray-900/50 dark:to-teal-950/20' },
                { border: 'border-2 border-amber-200/60 dark:border-amber-700/50', gradient: 'bg-gradient-to-br from-amber-50 via-white to-orange-50/50 dark:from-amber-950/30 dark:via-gray-900/50 dark:to-orange-950/20' },
                { border: 'border-2 border-blue-200/60 dark:border-blue-700/50', gradient: 'bg-gradient-to-br from-blue-50 via-white to-cyan-50/50 dark:from-blue-950/30 dark:via-gray-900/50 dark:to-cyan-950/20' },
                { border: 'border-2 border-purple-200/60 dark:border-purple-700/50', gradient: 'bg-gradient-to-br from-purple-50 via-white to-pink-50/50 dark:from-purple-950/30 dark:via-gray-900/50 dark:to-pink-950/20' },
                { border: 'border-2 border-rose-200/60 dark:border-rose-700/50', gradient: 'bg-gradient-to-br from-rose-50 via-white to-red-50/50 dark:from-rose-950/30 dark:via-gray-900/50 dark:to-red-950/20' },
              ]
              const colors = colorSchemes[index % colorSchemes.length]
              
              const handleNotificationClick = async () => {
                // Mark notification as read when clicked/opened
                if (!notification.read) {
                  try {
                    const userEmail = localStorage.getItem("userEmail")
                    if (userEmail) {
                      const normalizedEmail = userEmail.trim().toLowerCase()
                      const apiUrl = `/api/notifications/${notification.id}/read?userEmail=${encodeURIComponent(normalizedEmail)}`
                      
                      console.log("📤 Marking notification as read...", notification.id)
                      
                      const response = await fetch(apiUrl, {
                        method: "PATCH",
                        headers: {
                          "Content-Type": "application/json",
                        },
                      })

                      const data = await response.json()
                      console.log("📥 Mark Read API Response:", data)

                      if (response.ok && data.success) {
                        // Update local state to mark as read
                        setNotifications((prev) =>
                          prev.map((n) =>
                            n.id === notification.id ? { ...n, read: true } : n
                          )
                        )
                        // Update unread count
                        setUnreadCount((prev) => Math.max(0, prev - 1))
                        console.log("✅ Notification marked as read")
                        
                        // Trigger custom event to notify sidebar to refresh
                        if (typeof window !== "undefined") {
                          window.dispatchEvent(new CustomEvent("notificationRead", { detail: { notificationId: notification.id } }))
                        }
                      }
                    }
                  } catch (err) {
                    console.error("Error marking notification as read:", err)
                  }
                }
              }

              return (
              <Card
                key={notification.id}
                className={`p-6 cursor-pointer transition-all duration-300 animate-fade-in hover:-translate-y-0.5 ${colors.border} ${colors.gradient} ${!notification.read ? "ring-2 ring-blue-300/30 dark:ring-blue-700/30" : ""}`}
                style={{ 
                  backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'transparent',
                  backdropFilter: 'blur(20px)',
                  WebkitBackdropFilter: 'blur(20px)',
                  boxShadow: isDarkMode ? '0 8px 32px 0 rgba(0, 0, 0, 0.3)' : '0 8px 32px 0 rgba(0, 0, 0, 0.05)',
                  color: isDarkMode ? '#f5f5f5' : '#1a1a1a',
                }}
                onClick={handleNotificationClick}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = isDarkMode ? '0 12px 40px 0 rgba(0, 0, 0, 0.5)' : '0 12px 40px 0 rgba(0, 0, 0, 0.08)'
                  e.currentTarget.style.transform = 'translateY(-2px)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = isDarkMode ? '0 8px 32px 0 rgba(0, 0, 0, 0.3)' : '0 8px 32px 0 rgba(0, 0, 0, 0.05)'
                  e.currentTarget.style.transform = 'translateY(0)'
                }}
              >
                {/* Header: Icon + Status Label - Unified Status Indicator */}
                <div className="flex items-center gap-2.5 mb-4">
                  <div className={`${getIconColor(notification.type)} shrink-0 flex items-center`}>
                    {getNotificationIcon(notification.type)}
                  </div>
                  <span className="text-sm font-medium font-sans" style={{ color: isDarkMode ? '#f5f5f5' : '#1a1a1a' }}>
                    {getStatusLabel(notification.type)}
                  </span>
                      </div>

                {/* Body: Job Title + Company Name (Single Flowing Line) */}
                {notification.jobTitle && (
                  <div className="mb-4">
                    <p className="text-base leading-relaxed" style={{ color: isDarkMode ? '#f5f5f5' : '#1a1a1a' }}>
                      For the position of{" "}
                      <span className="text-xl font-bold" style={{ color: isDarkMode ? '#ffffff' : '#1a1a1a' }}>
                        {capitalizeTitleCase(notification.jobTitle)}
                      </span>
                      {notification.company && (
                        <>
                          {" "}at{" "}
                          <span className="text-base italic font-medium" style={{ color: isDarkMode ? '#b0b0b0' : '#666666' }}>
                            {capitalizeTitleCase(notification.company)}
                          </span>
                        </>
                      )}
                      .
                    </p>
                  </div>
                )}

                {/* Date/Time Display - Single Location (No Duplicates) */}
                {notification.interviewDate && notification.interviewTime ? (
                  /* Interview Scheduled: Show interview date/time only */
                  <div className="pt-3 border-t" style={{ borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)' }}>
                    <div className="flex items-center gap-2 text-sm" style={{ color: isDarkMode ? '#b0b0b0' : '#666666' }}>
                      <Clock className="w-4 h-4" style={{ color: isDarkMode ? '#b0b0b0' : '#666666' }} />
                      <span>
                        {new Date(`${notification.interviewDate}T${notification.interviewTime}`).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })} at {new Date(`${notification.interviewDate}T${notification.interviewTime}`).toLocaleTimeString("en-US", {
                          hour: "numeric",
                          minute: "2-digit",
                          hour12: true,
                        })}
                      </span>
                    </div>
                  </div>
                ) : (
                  /* Other notifications: Show creation timestamp */
                  <div className="pt-3 border-t" style={{ borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)' }}>
                    <div className="flex items-center gap-2 text-sm" style={{ color: isDarkMode ? '#b0b0b0' : '#666666' }}>
                      <Clock className="w-4 h-4" style={{ color: isDarkMode ? '#b0b0b0' : '#666666' }} />
                      <span>
                        {new Date(notification.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })} at {new Date(notification.createdAt).toLocaleTimeString("en-US", {
                          hour: "numeric",
                          minute: "2-digit",
                          hour12: true,
                        })}
                      </span>
                    </div>
                </div>
                )}
              </Card>
              )
            })}
          </div>
        ) : (
          <Card 
            className="p-12 text-center" 
            style={{ 
              backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.85)' : 'rgba(255, 252, 245, 0.65)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: isDarkMode ? '1px solid rgba(255, 255, 255, 0.15)' : '1px solid rgba(255, 255, 255, 0.4)',
              boxShadow: isDarkMode ? '0 8px 32px 0 rgba(0, 0, 0, 0.3)' : '0 8px 32px 0 rgba(0, 0, 0, 0.05)',
              color: isDarkMode ? '#f5f5f5' : '#1a1a1a',
            }}
          >
            <div className="flex justify-center mb-4">
              <Bell className="w-12 h-12" style={{ color: isDarkMode ? '#b0b0b0' : '#666666' }} />
            </div>
            <p className="text-lg" style={{ color: isDarkMode ? '#f5f5f5' : '#1a1a1a' }}>No notifications yet</p>
            <p className="text-sm mt-2" style={{ color: isDarkMode ? '#b0b0b0' : '#666666' }}>
              You'll receive notifications when recruiters schedule interviews or update your application status.
            </p>
            </Card>
          )}
      </div>
    </div>
  )
}
