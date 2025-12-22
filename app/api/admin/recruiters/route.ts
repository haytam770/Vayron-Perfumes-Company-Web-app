import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { UserRole } from "@prisma/client"

/**
 * GET /api/admin/recruiters
 * Retrieves all recruiters with their activity stats.
 */
export async function GET(request: NextRequest) {
  try {
    console.log("=== GET /api/admin/recruiters ===")

    // Fetch all recruiters
    const recruiters = await prisma.user.findMany({
      where: {
        role: UserRole.RECRUITER,
      },
      include: {
        recruiterProfile: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    // Fetch all jobs and applications for stats
    const [allJobs, allApplications] = await Promise.all([
      prisma.job.findMany({
        select: {
          recruiterId: true,
        },
      }),
      prisma.jobApplication.findMany({
        include: {
          job: {
            select: {
              recruiterId: true,
            },
          },
        },
      }),
    ])

    // Transform recruiters with stats
    const recruiterList = recruiters.map((recruiter) => {
      const recruiterId = recruiter.recruiterProfile?.userId
      
      const jobsPosted = allJobs.filter(
        (job) => job.recruiterId === recruiterId
      ).length

      const candidatesHandled = allApplications.filter(
        (app) => app.job.recruiterId === recruiterId
      ).length

      return {
        id: recruiter.id,
        name: recruiter.name,
        email: recruiter.email,
        companyName: recruiter.recruiterProfile?.companyName || "",
        joinDate: recruiter.createdAt.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        jobsPosted,
        candidatesHandled,
      }
    })

    console.log(`✅ Found ${recruiterList.length} recruiters`)

    return NextResponse.json({ success: true, recruiters: recruiterList }, { status: 200 })
  } catch (error) {
    console.error("❌ Error fetching recruiters:", error)
    return NextResponse.json(
      { error: "Failed to fetch recruiters." },
      { status: 500 }
    )
  }
}



