import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

/**
 * GET /api/notifications
 * Retrieves notifications for the logged-in user.
 * Requires userEmail query parameter to identify the user.
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userEmail = searchParams.get("userEmail")

    console.log("=== GET /api/notifications ===")
    console.log("User email query param:", userEmail)

    if (!userEmail) {
      return NextResponse.json(
        { error: "User email is required." },
        { status: 400 }
      )
    }

    const normalizedEmail = userEmail.trim().toLowerCase()
    console.log(`🔍 Fetching notifications for user: ${normalizedEmail}`)

    // Find the user by email
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })

    if (!user) {
      console.log("❌ User not found:", normalizedEmail)
      return NextResponse.json(
        { success: true, notifications: [] },
        { status: 200 }
      )
    }

    console.log("✅ Found user:", user.id)

    // Fetch notifications for this user
    const notifications = await prisma.notification.findMany({
      where: {
        userId: user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    console.log(`✅ Found ${notifications.length} notifications for user ${normalizedEmail}`)

    // Transform to frontend format
    const formattedNotifications = notifications.map((notif) => {
      const payload = notif.payload as any
      return {
        id: notif.id,
        type: notif.type,
        title: payload?.title || "Notification",
        message: payload?.message || payload?.text || "",
        read: !!notif.readAt,
        createdAt: notif.createdAt.toISOString(),
        createdDate: notif.createdAt.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        ...payload, // Include any additional payload data
      }
    })

    return NextResponse.json(
      { success: true, notifications: formattedNotifications },
      { status: 200 }
    )
  } catch (error) {
    console.error("❌ Error fetching notifications:", error)
    return NextResponse.json(
      { error: "Failed to fetch notifications." },
      { status: 500 }
    )
  }
}

