import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

/**
 * GET /api/interviews
 * Retrieves interviews for a recruiter.
 * Requires recruiterEmail query parameter.
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const recruiterEmail = searchParams.get("recruiterEmail")

    console.log("=== GET /api/interviews ===")
    console.log("Recruiter email query param:", recruiterEmail)

    if (!recruiterEmail) {
      return NextResponse.json(
        { error: "Recruiter email is required." },
        { status: 400 }
      )
    }

    const normalizedEmail = recruiterEmail.trim().toLowerCase()
    console.log(`🔍 Fetching interviews for recruiter: ${normalizedEmail}`)

    // Find the recruiter
    const recruiter = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: { recruiterProfile: true },
    })

    if (!recruiter || !recruiter.recruiterProfile) {
      console.log("❌ Recruiter not found:", normalizedEmail)
      return NextResponse.json(
        { success: true, interviews: [] },
        { status: 200 }
      )
    }

    console.log("✅ Found recruiter:", recruiter.id)

    // Fetch interviews for this recruiter
    const interviews = await prisma.interview.findMany({
      where: {
        recruiterId: recruiter.recruiterProfile.userId,
      },
      include: {
        application: {
          select: {
            id: true,
            status: true,
            applicant: {
              select: {
                id: true,
                name: true,
                email: true,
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
      orderBy: {
        scheduledAt: "desc",
      },
    })

    console.log(`✅ Found ${interviews.length} interviews for recruiter ${normalizedEmail}`)

    // Deduplicate interviews by ID (in case of any database issues)
    const uniqueInterviews = interviews.reduce((acc, interview) => {
      const exists = acc.find((i) => i.id === interview.id)
      if (!exists) {
        acc.push(interview)
      } else {
        console.warn(`⚠️ Duplicate interview found in database: ${interview.id}, skipping...`)
      }
      return acc
    }, [] as typeof interviews)

    console.log(`✅ After deduplication: ${uniqueInterviews.length} unique interviews`)

    // Transform to frontend format
    const formattedInterviews = uniqueInterviews.map((interview) => {
      const scheduledDate = new Date(interview.scheduledAt)
      
      // Derive outcome from application status
      let outcome: "rejected" | "hired" | null = null
      const appStatus = interview.application.status?.toLowerCase()
      if (appStatus === "rejected") {
        outcome = "rejected"
      } else if (appStatus === "offer") {
        outcome = "hired" // OFFER status means hired
      }
      
      return {
        id: interview.id,
        candidateId: interview.applicationId, // Use applicationId to match with applications
        candidateName: interview.application.applicant.name || "Unknown",
        jobTitle: interview.application.job.title,
        date: scheduledDate.toISOString().split("T")[0], // YYYY-MM-DD
        time: scheduledDate.toTimeString().split(" ")[0].slice(0, 5), // HH:MM
        type: interview.meetingLink ? "online" : "in-person",
        location: interview.meetingLink || "Office",
        message: null,
        status: interview.status.toLowerCase() === "completed" ? "completed" : "scheduled",
        createdAt: interview.scheduledAt.toISOString(),
        notes: interview.notes || undefined,
        outcome: outcome,
        rating: interview.rating || undefined,
      }
    })

    return NextResponse.json(
      { success: true, interviews: formattedInterviews },
      { status: 200 }
    )
  } catch (error) {
    console.error("❌ Error fetching interviews:", error)
    return NextResponse.json(
      { error: "Failed to fetch interviews." },
      { status: 500 }
    )
  }
}

/**
 * POST /api/interviews
 * Creates a new interview.
 * Requires recruiterEmail, applicationId, and interview data in the request body.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log("=== POST /api/interviews ===")
    console.log("Request body keys:", Object.keys(body))

    const {
      recruiterEmail,
      applicationId,
      date,
      time,
      type,
      location,
      message,
    } = body

    console.log("Interview creation for application:", applicationId)
    console.log("Recruiter email:", recruiterEmail)

    // Validation
    if (!recruiterEmail || !applicationId || !date || !time) {
      return NextResponse.json(
        { error: "Missing required fields: recruiterEmail, applicationId, date, time" },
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
      console.log("❌ Recruiter not found:", normalizedEmail)
      return NextResponse.json(
        { error: "Recruiter not found. Please log in again." },
        { status: 404 }
      )
    }

    console.log("✅ Found recruiter:", recruiter.id)

    // Find the application
    const application = await prisma.jobApplication.findUnique({
      where: { id: applicationId },
      include: {
        job: true,
        applicant: true,
      },
    })

    if (!application) {
      console.log("❌ Application not found:", applicationId)
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      )
    }

    // Verify the application belongs to this recruiter
    if (application.recruiterId !== recruiter.recruiterProfile.userId) {
      console.log("❌ Application does not belong to recruiter")
      return NextResponse.json(
        { error: "You can only schedule interviews for your own job applications." },
        { status: 403 }
      )
    }

    console.log("✅ Found application:", { id: application.id, jobTitle: application.job.title })

    // Combine date and time into a DateTime
    const scheduledAt = new Date(`${date}T${time}`)
    if (isNaN(scheduledAt.getTime())) {
      return NextResponse.json(
        { error: "Invalid date or time format." },
        { status: 400 }
      )
    }

    // Check if an interview already exists for this application
    const existingInterview = await prisma.interview.findFirst({
      where: {
        applicationId: applicationId,
        recruiterId: recruiter.recruiterProfile.userId,
      },
      orderBy: {
        scheduledAt: "desc", // Get the most recent one
      },
    })

    let interview

    if (existingInterview) {
      // Delete all other interviews for this application to prevent duplicates
      // Keep only the most recent one and update it
      console.log(`🔄 Rescheduling interview ${existingInterview.id} for application ${applicationId}`)
      
      // Delete all interviews for this application except the one we're updating
      await prisma.interview.deleteMany({
        where: {
          applicationId: applicationId,
          recruiterId: recruiter.recruiterProfile.userId,
          id: {
            not: existingInterview.id, // Keep the one we're updating
          },
        },
      }).catch((err) => {
        console.warn("⚠️ Error deleting old interviews:", err)
        // Continue even if deletion fails
      })
      
      // Update the existing interview
      interview = await prisma.interview.update({
        where: { id: existingInterview.id },
        data: {
          scheduledAt: scheduledAt,
          status: "SCHEDULED", // Reset to scheduled if it was completed
          meetingLink: type === "online" ? location : null,
          notes: message || null,
          rating: null, // Reset rating when rescheduling
        },
      include: {
        application: {
          include: {
            applicant: {
              select: {
                id: true,
                name: true,
                email: true,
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

      console.log("✅ Interview updated successfully:", interview.id)
    } else {
      // Create new interview if none exists
      console.log(`➕ Creating new interview for application ${applicationId}`)
      
      interview = await prisma.interview.create({
        data: {
          applicationId: applicationId,
          recruiterId: recruiter.recruiterProfile.userId,
          scheduledAt: scheduledAt,
          status: "SCHEDULED",
          meetingLink: type === "online" ? location : null,
          notes: message || null,
        },
        include: {
          application: {
            include: {
              applicant: {
                select: {
                  id: true,
                  name: true,
                  email: true,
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

      console.log("✅ Interview created successfully:", interview.id)
    }

    // Create notification for job seeker
    try {
      await prisma.notification.create({
        data: {
          userId: application.applicantId,
          type: "interview_scheduled",
          payload: {
            title: existingInterview ? "Interview Rescheduled" : "Interview Scheduled",
            message: existingInterview 
              ? `Your interview for ${application.job.title} has been rescheduled`
              : `An interview has been scheduled for ${application.job.title}`,
            jobTitle: application.job.title,
            company: recruiter.recruiterProfile.companyName || "Company",
            interviewDate: date,
            interviewTime: time,
            location: type === "online" ? location : "Office",
          },
        },
      })
      console.log("✅ Notification created for applicant")
    } catch (notifError) {
      console.error("⚠️ Failed to create notification:", notifError)
      // Don't fail the request if notification creation fails
    }

    return NextResponse.json(
      {
        success: true,
        interview: {
          id: interview.id,
          applicationId: interview.applicationId,
          scheduledAt: interview.scheduledAt.toISOString(),
          status: interview.status,
        },
        message: existingInterview ? "Interview rescheduled successfully" : "Interview scheduled successfully",
      },
      { status: existingInterview ? 200 : 201 }
    )
  } catch (error) {
    console.error("❌ Error creating interview:", error)
    console.error("Error details:", error instanceof Error ? error.message : String(error))

    // Handle Prisma errors
    if (error instanceof Error) {
      if (error.message.includes("Foreign key constraint")) {
        return NextResponse.json(
          { error: "Invalid application or recruiter. Please try again." },
          { status: 400 }
        )
      }
    }

    return NextResponse.json(
      { error: "Failed to schedule interview. Please try again." },
      { status: 500 }
    )
  }
}

