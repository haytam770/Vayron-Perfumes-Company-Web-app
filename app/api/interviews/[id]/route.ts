import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

/**
 * PATCH /api/interviews/[id]
 * Updates an interview (notes, rating, status, etc.).
 * Requires recruiterEmail query parameter to verify ownership.
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const resolvedParams = params instanceof Promise ? await params : params
    const interviewId = resolvedParams.id

    const { searchParams } = new URL(request.url)
    const recruiterEmail = searchParams.get("recruiterEmail")
    const body = await request.json()

    const { notes, rating, status, outcome } = body

    console.log("=== PATCH /api/interviews/[id] ===")
    console.log("Interview ID:", interviewId)
    console.log("Update data:", { notes: !!notes, rating, status, outcome })
    console.log("Recruiter email:", recruiterEmail)

    if (!recruiterEmail) {
      return NextResponse.json(
        { error: "Recruiter email is required." },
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

    // Find the interview
    const interview = await prisma.interview.findUnique({
      where: { id: interviewId },
      include: {
        application: {
          include: {
            applicant: {
              select: {
                id: true,
                email: true,
                name: true,
              },
            },
            job: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
      },
    })

    if (!interview) {
      return NextResponse.json(
        { error: "Interview not found." },
        { status: 404 }
      )
    }

    // Verify the interview belongs to this recruiter
    if (interview.recruiterId !== recruiter.recruiterProfile.userId) {
      return NextResponse.json(
        { error: "You can only update interviews for your own jobs." },
        { status: 403 }
      )
    }

    // Prepare update data
    const updateData: any = {}

    if (notes !== undefined) {
      updateData.notes = notes || null
    }

    if (rating !== undefined) {
      updateData.rating = rating || null
    }

    if (status) {
      // Map frontend status to database enum
      const statusMap: { [key: string]: "SCHEDULED" | "COMPLETED" | "CANCELLED" } = {
        scheduled: "SCHEDULED",
        completed: "COMPLETED",
        cancelled: "CANCELLED",
      }
      updateData.status = statusMap[status.toLowerCase()] || "SCHEDULED"
    }

    // Update the interview
    const updatedInterview = await prisma.interview.update({
      where: { id: interviewId },
      data: updateData,
      include: {
        application: {
          include: {
            applicant: {
              select: {
                id: true,
                email: true,
                name: true,
              },
            },
            job: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
      },
    })

    console.log("✅ Interview updated successfully:", updatedInterview.id)

    // If status changed to completed and notes were added, create notification
    if (status === "completed" && notes && notes.trim()) {
      try {
        await prisma.notification.create({
          data: {
            userId: interview.application.applicantId,
            type: "interview_completed",
            payload: {
              title: "Interview Completed",
              message: `Your interview for ${interview.application.job.title} has been completed. The recruiter has added notes.`,
              jobTitle: interview.application.job.title,
              company: recruiter.recruiterProfile.companyName || "Company",
            },
          },
        })
        console.log("✅ Notification created for interview completion")
      } catch (notifError) {
        console.error("⚠️ Failed to create notification:", notifError)
        // Don't fail the request if notification creation fails
      }
    }

    // If outcome is provided (hired/rejected), update application status and create notification
    if (outcome) {
      try {
        // Update application status
        const applicationStatusMap: { [key: string]: "SUBMITTED" | "REVIEWING" | "INTERVIEW" | "OFFER" | "REJECTED" | "WITHDRAWN" } = {
          hired: "OFFER",
          rejected: "REJECTED",
        }

        await prisma.jobApplication.update({
          where: { id: interview.applicationId },
          data: {
            status: applicationStatusMap[outcome] || "REVIEWING",
          },
        })

        // Create notification
        await prisma.notification.create({
          data: {
            userId: interview.application.applicantId,
            type: outcome === "hired" ? "hired" : "rejected",
            payload: {
              title: outcome === "hired" ? "Congratulations! You've been hired!" : "Application Update",
              message: outcome === "hired"
                ? `Congratulations! You have been selected for ${interview.application.job.title} at ${recruiter.recruiterProfile.companyName || "the company"}.`
                : `Your application for ${interview.application.job.title} at ${recruiter.recruiterProfile.companyName || "the company"} has been ${outcome}.`,
              jobTitle: interview.application.job.title,
              company: recruiter.recruiterProfile.companyName || "Company",
            },
          },
        })

        console.log(`✅ Application status updated to ${outcome} and notification created`)
      } catch (updateError) {
        console.error("⚠️ Failed to update application status:", updateError)
        // Don't fail the request if application update fails
      }
    }

    return NextResponse.json(
      {
        success: true,
        interview: {
          id: updatedInterview.id,
          notes: updatedInterview.notes,
          rating: updatedInterview.rating,
          status: updatedInterview.status.toLowerCase(),
        },
        message: "Interview updated successfully",
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("❌ Error updating interview:", error)
    console.error("Error details:", error instanceof Error ? error.message : String(error))

    // Handle Prisma errors
    if (error instanceof Error) {
      if (error.message.includes("Record to update does not exist")) {
        return NextResponse.json(
          { error: "Interview not found." },
          { status: 404 }
        )
      }
    }

    return NextResponse.json(
      { error: "Failed to update interview. Please try again." },
      { status: 500 }
    )
  }
}





