import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { ApplicationStatus } from "@prisma/client"

/**
 * GET /api/admin/applications
 * Retrieves all applications with statistics.
 */
export async function GET(request: NextRequest) {
  try {
    console.log("=== GET /api/admin/applications ===")

    // Fetch all applications
    const applications = await prisma.jobApplication.findMany({
      include: {
        applicant: {
          select: {
            name: true,
            email: true,
          },
        },
        job: {
          include: {
            recruiter: {
              include: {
                user: {
                  select: {
                    email: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        submittedAt: "desc",
      },
    })

    // Calculate stats
    const accepted = applications.filter(
      (app) => app.status === ApplicationStatus.OFFER
    ).length
    const pending = applications.filter(
      (app) => app.status === ApplicationStatus.SUBMITTED || app.status === ApplicationStatus.REVIEWING
    ).length
    const rejected = applications.filter(
      (app) => app.status === ApplicationStatus.REJECTED
    ).length

    // Transform to frontend format
    const applicationList = applications.map((app) => ({
      id: app.id,
      candidate: app.applicant.name,
      position: app.job.title,
      company: app.job.recruiter?.companyName || "",
      status: app.status.toLowerCase(),
      date: app.submittedAt.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    }))

    const stats = {
      accepted,
      pending,
      rejected,
    }

    console.log("✅ Applications stats:", stats)

    return NextResponse.json(
      { success: true, applications: applicationList, stats },
      { status: 200 }
    )
  } catch (error) {
    console.error("❌ Error fetching applications:", error)
    return NextResponse.json(
      { error: "Failed to fetch applications." },
      { status: 500 }
    )
  }
}



