import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

/**
 * GET /api/admin/candidates
 * Retrieves all candidates (job applications) with their details.
 */
export async function GET(request: NextRequest) {
  try {
    console.log("=== GET /api/admin/candidates ===")

    const { searchParams } = new URL(request.url)
    const jobIdFilter = searchParams.get("jobId")
    const statusFilter = searchParams.get("status")

    // Build where clause
    const whereClause: any = {}
    if (jobIdFilter) {
      whereClause.jobId = jobIdFilter
    }
    if (statusFilter) {
      // Map frontend status values to database enum values
      const statusMap: { [key: string]: string } = {
        "submitted": "SUBMITTED",
        "interview": "INTERVIEW",
        "offer": "OFFER",
        "rejected": "REJECTED",
        "withdrawn": "WITHDRAWN",
      }
      const dbStatus = statusMap[statusFilter.toLowerCase()]
      if (dbStatus) {
        whereClause.status = dbStatus
        console.log(`🔍 Filtering by status: ${statusFilter} -> ${dbStatus}`)
      } else {
        console.warn(`⚠️ Unknown status filter: ${statusFilter}`)
      }
    }

    // Fetch all applications with related data
    const applications = await prisma.jobApplication.findMany({
      where: whereClause,
      include: {
        applicant: {
          include: {
            jobSeekerProfile: true,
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
        interviews: {
          orderBy: {
            scheduledAt: "desc",
          },
          take: 1, // Get most recent interview
        },
      },
      orderBy: {
        submittedAt: "desc",
      },
    })

    // Transform to frontend format
    const candidates = applications.map((app) => {
      const answers = (app.answers || {}) as any
      const interview = app.interviews[0]

      // Get candidate name - prioritize from applicant.name, fallback to answers if needed
      // Ensure we never return "Unknown" - use email prefix as last resort
      let candidateName = app.applicant.name?.trim()
      if (!candidateName || candidateName === "") {
        candidateName = answers.fullName?.trim() || answers.candidateName?.trim()
      }
      if (!candidateName || candidateName === "") {
        // Use email prefix as fallback (e.g., "john" from "john@example.com")
        candidateName = app.applicant.email?.split("@")[0] || "Unknown Candidate"
      }
      
      // Log if we're using a fallback to help debug
      if (!app.applicant.name || app.applicant.name.trim() === "") {
        console.warn(`⚠️ Candidate ${app.id} has no name in database, using fallback: ${candidateName}`)
      }
      
      return {
        id: app.id,
        name: candidateName,
        fullName: candidateName, // Add fullName for frontend compatibility
        candidateName: candidateName, // Add candidateName for frontend compatibility
        email: app.applicant.email,
        jobTitle: app.job.title,
        jobId: app.jobId,
        company: app.job.recruiter?.companyName || "",
        status: app.status.toLowerCase(),
        appliedDate: app.submittedAt.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        profilePicture: app.applicant.avatarUrl || null,
        bio: app.applicant.bio || null,
        skills: (app.applicant.jobSeekerProfile?.skills as string[]) || [],
        experience: (app.applicant.jobSeekerProfile?.experience as any[]) || [],
        coverLetter: app.coverLetter || answers.coverLetter || null,
        cvFileName: answers.cvFileName || null,
        currentJobTitle: answers.currentJobTitle || app.applicant.jobSeekerProfile?.headline || null,
        yearsOfExperience: answers.yearsOfExperience || null,
        interviewStatus: interview?.status.toLowerCase() || null,
        recruiterEmail: app.job.recruiter?.user.email || null,
      }
    })

    console.log(`✅ Found ${candidates.length} candidates`)

    return NextResponse.json({ success: true, candidates }, { status: 200 })
  } catch (error) {
    console.error("❌ Error fetching candidates:", error)
    return NextResponse.json(
      { error: "Failed to fetch candidates." },
      { status: 500 }
    )
  }
}

