import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

/**
 * PATCH /api/applications/[id]
 * Updates an application's status.
 * Requires recruiterEmail query parameter to verify ownership.
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const resolvedParams = params instanceof Promise ? await params : params
    const applicationId = resolvedParams.id

    const { searchParams } = new URL(request.url)
    const recruiterEmail = searchParams.get("recruiterEmail")
    const body = await request.json()
    const { status } = body

    console.log("=== PATCH /api/applications/[id] ===")
    console.log("Application ID:", applicationId)
    console.log("New status:", status)
    console.log("Recruiter email:", recruiterEmail)

    if (!recruiterEmail) {
      return NextResponse.json(
        { error: "Recruiter email is required." },
        { status: 400 }
      )
    }

    if (!status) {
      return NextResponse.json(
        { error: "Status is required." },
        { status: 400 }
      )
    }

    const normalizedEmail = recruiterEmail.trim().toLowerCase()

    // Find the recruiter
    const recruiter = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: { recruiterProfile: true },
    })

    if (!recruiter || !recruiter.recruiterProfile) {
      return NextResponse.json(
        { error: "Recruiter not found." },
        { status: 404 }
      )
    }

    // Find the application
    const application = await prisma.jobApplication.findUnique({
      where: { id: applicationId },
      include: {
        job: true,
        applicant: true,
      },
    })

    if (!application) {
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      )
    }

    // Verify the application belongs to this recruiter
    if (application.recruiterId !== recruiter.recruiterProfile.userId) {
      return NextResponse.json(
        { error: "You can only update applications for your own jobs." },
        { status: 403 }
      )
    }

    // Map frontend status to database enum
    const statusMap: { [key: string]: "SUBMITTED" | "REVIEWING" | "INTERVIEW" | "OFFER" | "REJECTED" | "WITHDRAWN" } = {
      new: "SUBMITTED",
      applied: "SUBMITTED",
      submitted: "SUBMITTED",
      reviewing: "REVIEWING",
      interview: "INTERVIEW",
      offer: "OFFER",
      rejected: "REJECTED",
      hired: "OFFER", // "hired" maps to "OFFER" in the database
      withdrawn: "WITHDRAWN",
    }

    const dbStatus = statusMap[status.toLowerCase()] || "SUBMITTED"

    // Update the application
    const updatedApplication = await prisma.jobApplication.update({
      where: { id: applicationId },
      data: {
        status: dbStatus,
      },
      include: {
        job: {
          select: {
            id: true,
            title: true,
          },
        },
        applicant: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
    })

    console.log("✅ Application status updated:", updatedApplication.id)

    // Create notification for job seeker if status is rejected or hired
    if (status === "rejected" || status === "hired") {
      try {
        await prisma.notification.create({
          data: {
            userId: application.applicantId,
            type: status === "hired" ? "hired" : "rejected",
            payload: {
              title: status === "hired" ? "Congratulations! You've been hired!" : "Application Status Update",
              message: status === "hired"
                ? `Congratulations! You have been selected for ${application.job.title} at ${recruiter.recruiterProfile.companyName}.`
                : `Unfortunately, your application for ${application.job.title} at ${recruiter.recruiterProfile.companyName} has been rejected.`,
              jobTitle: application.job.title,
              company: recruiter.recruiterProfile.companyName,
            },
          },
        })
        console.log("✅ Notification created for applicant")
      } catch (notifError) {
        console.error("⚠️ Failed to create notification:", notifError)
        // Don't fail the request if notification creation fails
      }
    }

    return NextResponse.json(
      {
        success: true,
        application: {
          id: updatedApplication.id,
          status: updatedApplication.status.toLowerCase(),
        },
        message: "Application status updated successfully",
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("❌ Error updating application status:", error)
    return NextResponse.json(
      { error: "Failed to update application status. Please try again." },
      { status: 500 }
    )
  }
}



