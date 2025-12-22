"use client"

import Link from "next/link"
import { NotificationBell } from "@/components/notifications/notification-bell"

export function NotificationHeader() {
  return (
    <div className="flex items-center gap-4 px-8 py-4 border-b border-border bg-card">
      <Link href="/" className="flex items-center gap-2 mr-auto">
        <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold">
          V
        </div>
        <span className="font-bold">VAYRON</span>
      </Link>

      <nav className="flex items-center gap-2">
        <Link href="/dashboard/notifications" className="text-sm text-muted-foreground hover:text-foreground">
          Notifications
        </Link>
        <Link href="/dashboard/settings/notifications" className="text-sm text-muted-foreground hover:text-foreground">
          Settings
        </Link>
      </nav>

      <NotificationBell />
    </div>
  )
}
