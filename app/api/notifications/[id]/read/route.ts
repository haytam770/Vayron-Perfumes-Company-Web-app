import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

/**
 * PATCH /api/notifications/[id]/read
 * Marks a notification as read.
 * Requires userEmail query parameter to verify ownership.
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const resolvedParams = params instanceof Promise ? await params : params
    const notificationId = resolvedParams.id

    const { searchParams } = new URL(request.url)
    const userEmail = searchParams.get("userEmail")

    console.log("=== PATCH /api/notifications/[id]/read ===")
    console.log("Notification ID:", notificationId)
    console.log("User email:", userEmail)

    if (!userEmail) {
      return NextResponse.json(
        { error: "User email is required." },
        { status: 400 }
      )
    }

    const normalizedEmail = userEmail.trim().toLowerCase()

    // Find the user
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })

    if (!user) {
      return NextResponse.json(
        { error: "User not found." },
        { status: 404 }
      )
    }

    // Find the notification
    const notification = await prisma.notification.findUnique({
      where: { id: notificationId },
    })

    if (!notification) {
      return NextResponse.json(
        { error: "Notification not found." },
        { status: 404 }
      )
    }

    // Verify the notification belongs to this user
    if (notification.userId !== user.id) {
      return NextResponse.json(
        { error: "You can only mark your own notifications as read." },
        { status: 403 }
      )
    }

    // If already read, return success
    if (notification.readAt) {
      return NextResponse.json(
        { success: true, message: "Notification already marked as read" },
        { status: 200 }
      )
    }

    // Mark as read
    const updatedNotification = await prisma.notification.update({
      where: { id: notificationId },
      data: {
        readAt: new Date(),
      },
    })

    console.log("✅ Notification marked as read:", notificationId)

    return NextResponse.json(
      {
        success: true,
        notification: {
          id: updatedNotification.id,
          read: true,
        },
        message: "Notification marked as read",
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("❌ Error marking notification as read:", error)
    return NextResponse.json(
      { error: "Failed to mark notification as read. Please try again." },
      { status: 500 }
    )
  }
}





