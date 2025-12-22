import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

/**
 * POST /api/auth/cleanup-orphaned-data
 * Cleans up orphaned data (applications, notifications, etc.) that reference non-existent users.
 * This is a safety measure to prevent data inconsistencies.
 */
export async function POST(request: NextRequest) {
  try {
    console.log("=== CLEANUP ORPHANED DATA ===")

    // Find all applications where the applicant user doesn't exist
    const allApplications = await prisma.jobApplication.findMany({
      select: { id: true, applicantId: true },
    })

    const allUserIds = await prisma.user.findMany({
      select: { id: true },
    })
    const validUserIds = new Set(allUserIds.map(u => u.id))

    const orphanedApplications = allApplications.filter(
      app => !validUserIds.has(app.applicantId)
    )

    console.log(`Found ${orphanedApplications.length} orphaned applications`)

    if (orphanedApplications.length > 0) {
      await prisma.jobApplication.deleteMany({
        where: {
          id: {
            in: orphanedApplications.map(app => app.id),
          },
        },
      })
      console.log(`✅ Deleted ${orphanedApplications.length} orphaned applications`)
    }

    // Find orphaned notifications
    const allNotifications = await prisma.notification.findMany({
      select: { id: true, userId: true },
    })

    const orphanedNotifications = allNotifications.filter(
      notif => !validUserIds.has(notif.userId)
    )

    console.log(`Found ${orphanedNotifications.length} orphaned notifications`)

    if (orphanedNotifications.length > 0) {
      await prisma.notification.deleteMany({
        where: {
          id: {
            in: orphanedNotifications.map(notif => notif.id),
          },
        },
      })
      console.log(`✅ Deleted ${orphanedNotifications.length} orphaned notifications`)
    }

    // Find orphaned saved jobs
    const allSavedJobs = await prisma.savedJob.findMany({
      select: { userId: true, jobId: true },
    })

    const orphanedSavedJobs = allSavedJobs.filter(
      saved => !validUserIds.has(saved.userId)
    )

    console.log(`Found ${orphanedSavedJobs.length} orphaned saved jobs`)

    if (orphanedSavedJobs.length > 0) {
      // Delete orphaned saved jobs
      for (const saved of orphanedSavedJobs) {
        await prisma.savedJob.deleteMany({
          where: {
            userId: saved.userId,
            jobId: saved.jobId,
          },
        })
      }
      console.log(`✅ Deleted ${orphanedSavedJobs.length} orphaned saved jobs`)
    }

    // Find orphaned sessions
    const allSessions = await prisma.session.findMany({
      select: { id: true, userId: true },
    })

    const orphanedSessions = allSessions.filter(
      session => !validUserIds.has(session.userId)
    )

    console.log(`Found ${orphanedSessions.length} orphaned sessions`)

    if (orphanedSessions.length > 0) {
      await prisma.session.deleteMany({
        where: {
          id: {
            in: orphanedSessions.map(session => session.id),
          },
        },
      })
      console.log(`✅ Deleted ${orphanedSessions.length} orphaned sessions`)
    }

    return NextResponse.json(
      {
        success: true,
        cleaned: {
          applications: orphanedApplications.length,
          notifications: orphanedNotifications.length,
          savedJobs: orphanedSavedJobs.length,
          sessions: orphanedSessions.length,
        },
        message: "Cleanup completed successfully",
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("❌ Error cleaning up orphaned data:", error)
    return NextResponse.json(
      { error: "Failed to clean up orphaned data." },
      { status: 500 }
    )
  }
}





