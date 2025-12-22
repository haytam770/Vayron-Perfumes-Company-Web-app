import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { UserRole } from "@prisma/client"

/**
 * GET /api/admin/users
 * Retrieves all users (excluding admins) with their activity counts.
 */
export async function GET(request: NextRequest) {
  try {
    console.log("=== GET /api/admin/users ===")

    // Fetch all non-admin users
    const users = await prisma.user.findMany({
      where: {
        role: {
          not: UserRole.ADMIN,
        },
      },
      include: {
        jobSeekerProfile: true,
        recruiterProfile: true,
        applications: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    // Fetch all jobs to count recruiter activities
    const allJobs = await prisma.job.findMany({
      select: {
        recruiterId: true,
      },
    })

    // Transform users with activity counts
    const userList = users.map((user) => {
      let activities = 0
      if (user.role === UserRole.JOB_SEEKER) {
        // Count applications submitted by this job seeker
        activities = user.applications.length
      } else if (user.role === UserRole.RECRUITER && user.recruiterProfile) {
        // Count jobs posted by this recruiter
        activities = allJobs.filter(
          (job) => job.recruiterId === user.recruiterProfile!.userId
        ).length
      }

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        type: user.role === UserRole.RECRUITER ? "recruiter" : "job-seeker",
        status: "active" as const, // TODO: Add suspension logic if needed
        joinDate: user.createdAt.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        applications: activities,
      }
    })

    console.log(`✅ Found ${userList.length} users for admin`)

    return NextResponse.json({ success: true, users: userList }, { status: 200 })
  } catch (error) {
    console.error("❌ Error fetching admin users:", error)
    return NextResponse.json(
      { error: "Failed to fetch users." },
      { status: 500 }
    )
  }
}





