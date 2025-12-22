"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Bell, Briefcase, MessageSquare, CheckCircle } from "lucide-react"
import type { Notification } from "@/lib/notifications"

export function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: "1",
      userId: "user-1",
      type: "application-submitted",
      title: "Application Submitted",
      message: "Your application has been submitted successfully.",
      isRead: false,
      createdAt: new Date(Date.now() - 3600000),
      icon: CheckCircle,
      actionUrl: "/dashboard/applications",
    },
    {
      id: "2",
      userId: "user-1",
      type: "job-recommendation",
      title: "New Job Recommendation",
      message: "We found a job that matches your profile: Product Manager",
      isRead: false,
      createdAt: new Date(Date.now() - 7200000),
      icon: Briefcase,
      actionUrl: "/dashboard/jobs",
    },
    {
      id: "3",
      userId: "user-1",
      type: "message-received",
      title: "Message from Sarah Corp",
      message: "Hi, we're interested in your profile...",
      isRead: true,
      createdAt: new Date(Date.now() - 86400000),
      icon: MessageSquare,
      actionUrl: "/dashboard/messages",
    },
  ])

  const unreadCount = notifications.filter((n) => !n.isRead).length

  const handleMarkAsRead = (id: string) => {
    setNotifications(notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)))
  }

  const handleMarkAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, isRead: true })))
  }

  const formatTime = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(hours / 24)

    if (hours < 1) return "Just now"
    if (hours < 24) return `${hours}h ago`
    if (days < 7) return `${days}d ago`
    return date.toLocaleDateString()
  }

  return (
    <div className="relative">
      <Button variant="ghost" size="icon" onClick={() => setIsOpen(!isOpen)} className="relative">
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <Badge className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground w-6 h-6 p-0 flex items-center justify-center text-xs">
            {unreadCount}
          </Badge>
        )}
      </Button>

      {isOpen && (
        <Card className="absolute right-0 top-12 w-96 border border-border bg-card shadow-xl z-50 max-h-96 overflow-y-auto">
          <div className="p-4 border-b border-border flex items-center justify-between sticky top-0 bg-card">
            <h3 className="font-semibold">Notifications</h3>
            {unreadCount > 0 && (
              <Button size="sm" variant="ghost" onClick={handleMarkAllAsRead} className="text-xs text-accent">
                Mark all as read
              </Button>
            )}
          </div>

          <div className="divide-y divide-border">
            {notifications.length > 0 ? (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  onClick={() => handleMarkAsRead(notification.id)}
                  className={`p-4 cursor-pointer hover:bg-card/50 transition-colors ${
                    !notification.isRead ? "bg-primary/5" : ""
                  }`}
                >
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-5 h-5 text-muted-foreground flex items-center">
                      {typeof notification.icon === 'string' ? (
                        <span className="text-xl">{notification.icon}</span>
                      ) : notification.icon ? (
                        React.createElement(notification.icon, { className: "w-5 h-5" })
                      ) : null}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <p className="font-medium text-sm">{notification.title}</p>
                        {!notification.isRead && (
                          <div className="w-2 h-2 rounded-full bg-accent flex-shrink-0 mt-1"></div>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">{notification.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">{formatTime(notification.createdAt)}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-muted-foreground">
                <p className="text-sm">No notifications yet</p>
              </div>
            )}
          </div>

          <div className="p-4 border-t border-border text-center">
            <Button variant="ghost" size="sm" className="text-accent">
              View All Notifications
            </Button>
          </div>
        </Card>
      )}
    </div>
  )
}
