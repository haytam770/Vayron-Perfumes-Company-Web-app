import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { ApplicationStatus, InterviewStatus, JobStatus } from "@prisma/client"

/**
 * GET /api/admin/stats
 * Retrieves admin dashboard statistics.
 */
export async function GET(request: NextRequest) {
  try {
    console.log("=== GET /api/admin/stats ===")

    // Fetch all data in parallel
    const [applications, interviews, jobs] = await Promise.all([
      prisma.jobApplication.findMany({
        include: {
          job: true,
        },
      }),
      prisma.interview.findMany(),
      prisma.job.findMany({
        where: {
          status: JobStatus.ACTIVE,
        },
      }),
    ])

    // Calculate stats
    const totalApplications = applications.length
    const totalInterviews = interviews.length
    const selectedCandidates = applications.filter(
      (app) => app.status === ApplicationStatus.OFFER
    ).length
    const rejectedCandidates = applications.filter(
      (app) => app.status === ApplicationStatus.REJECTED
    ).length
    const activeJobs = jobs.length

    const stats = {
      totalApplications,
      totalInterviews,
      selectedCandidates,
      rejectedCandidates,
      activeJobs,
    }

    console.log("✅ Admin stats calculated:", stats)

    return NextResponse.json({ success: true, stats }, { status: 200 })
  } catch (error) {
    console.error("❌ Error fetching admin stats:", error)
    return NextResponse.json(
      { error: "Failed to fetch admin statistics." },
      { status: 500 }
    )
  }
}





