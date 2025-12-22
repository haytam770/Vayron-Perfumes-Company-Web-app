import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

/**
 * GET /api/applications
 * Retrieves job applications:
 * - If userEmail is provided: returns applications for that user (job seeker sees their own, recruiter sees applications for their jobs)
 * - If recruiterEmail is provided: returns only applications for that recruiter's jobs
 * - If jobId is provided: filters by specific job
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userEmail = searchParams.get("userEmail")
    const recruiterEmail = searchParams.get("recruiterEmail")
    const jobId = searchParams.get("jobId")

    console.log("=== GET /api/applications ===")
    console.log("Query params:", { userEmail, recruiterEmail, jobId })

    if (!userEmail && !recruiterEmail) {
      return NextResponse.json(
        { error: "User email or recruiter email is required." },
        { status: 400 }
      )
    }

    const normalizedEmail = (userEmail || recruiterEmail)!.trim().toLowerCase()
    console.log(`🔍 Fetching applications for: ${normalizedEmail}`)

    // Find the user by email
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: {
        recruiterProfile: true,
      },
    })

    if (!user) {
      console.log("❌ User not found:", normalizedEmail)
      return NextResponse.json(
        { success: true, applications: [] },
        { status: 200 }
      )
    }

    console.log("✅ Found user:", { id: user.id, role: user.role })

    let applications

    if (user.role === "RECRUITER" && user.recruiterProfile) {
      // Recruiter: fetch applications for their jobs
      console.log("👔 Fetching applications for recruiter's jobs")
      
      const whereClause: any = {
        recruiterId: user.recruiterProfile.userId,
      }

      if (jobId) {
        whereClause.jobId = jobId
      }

      applications = await prisma.jobApplication.findMany({
        where: whereClause,
        include: {
          job: {
            select: {
              id: true,
              title: true,
              location: true,
              department: true,
              recruiter: {
                include: {
                  user: {
                    select: {
                      name: true,
                      email: true,
                    },
                  },
                },
              },
            },
          },
          applicant: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              location: true,
              bio: true,
              avatarUrl: true,
              jobSeekerProfile: {
                select: {
                  headline: true,
                  resumeUrl: true,
                  experience: true,
                  skills: true,
                },
              },
            },
          },
          interviews: {
            select: {
              id: true,
              status: true,
              scheduledAt: true,
            },
            orderBy: {
              scheduledAt: "desc",
            },
          },
        },
        orderBy: {
          submittedAt: "desc",
        },
      })

      console.log(`✅ Found ${applications.length} applications for recruiter's jobs`)
    } else {
      // Job Seeker: fetch their own applications
      console.log("👤 Fetching applications for job seeker")
      
      const whereClause: any = {
        applicantId: user.id,
      }

      if (jobId) {
        whereClause.jobId = jobId
      }

      applications = await prisma.jobApplication.findMany({
        where: whereClause,
        include: {
          job: {
            select: {
              id: true,
              title: true,
              location: true,
              department: true,
              recruiter: {
                include: {
                  user: {
                    select: {
                      name: true,
                      email: true,
                    },
                  },
                },
              },
            },
          },
          interviews: {
            select: {
              id: true,
              status: true,
              scheduledAt: true,
            },
            orderBy: {
              scheduledAt: "desc",
            },
          },
        },
        orderBy: {
          submittedAt: "desc",
        },
      })

      console.log(`✅ Found ${applications.length} applications for job seeker`)
    }

    // Deduplicate applications by ID
    const uniqueApplications = applications.reduce((acc, app) => {
      const exists = acc.find((a) => a.id === app.id)
      if (!exists) {
        acc.push(app)
      } else {
        console.warn(`⚠️ Duplicate application found in database: ${app.id}, skipping...`)
      }
      return acc
    }, [] as typeof applications)

    console.log(`✅ After deduplication: ${uniqueApplications.length} unique applications`)

    // Transform to frontend format
    const formattedApplications = uniqueApplications.map((app) => {
      const answers = app.answers as any || {}
      const interviews = (app as any).interviews || []
      
      // Keep the actual application status (don't override it)
      const actualStatus = app.status.toLowerCase()
      
      // Get interview information if interviews exist
      let interviewStatus: string | undefined = undefined
      let hasInterview = false
      
      if (interviews.length > 0) {
        hasInterview = true
        // Get the most recent interview status
        const latestInterview = interviews[0] // Already sorted by scheduledAt desc
        interviewStatus = latestInterview.status?.toLowerCase() || "scheduled"
      }
      
      // Get recruiter name
      const recruiterName = app.job.recruiter?.user?.name || "Recruiter"
      const recruiterDisplay = `${recruiterName} from VAYRON Company`

      return {
        id: app.id,
        jobId: app.jobId,
        jobTitle: app.job.title,
        company: "VAYRON PERFUMES",
        recruiterName: recruiterDisplay,
        location: app.job.location,
        status: actualStatus, // Keep actual application status (SUBMITTED, INTERVIEW, OFFER, REJECTED, etc.)
        hasInterview: hasInterview, // Flag to indicate if application has interviews
        submittedAt: app.submittedAt.toISOString(),
        appliedDate: app.submittedAt.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        coverLetter: app.coverLetter,
        resumeUrl: app.resumeUrl,
        interviewStatus: interviewStatus, // Include interview status for display
        // For recruiters: include applicant details
        candidateName: (app as any).applicant?.name || answers.fullName || "Unknown",
        fullName: (app as any).applicant?.name || answers.fullName || "Unknown",
        email: (app as any).applicant?.email || "",
        applicantEmail: (app as any).applicant?.email || "",
        phoneNumber: (app as any).applicant?.phone || answers.phoneNumber || "",
        currentJobTitle: answers.currentJobTitle || "",
        yearsOfExperience: answers.yearsOfExperience || "",
        cvFileName: answers.cvFileName || "",
        cvFileData: answers.cvFileData || "",
        profilePicture: (app as any).applicant?.avatarUrl || "",
        bio: (app as any).applicant?.bio || "",
        skills: (app as any).applicant?.jobSeekerProfile?.skills || [],
        experience: (app as any).applicant?.jobSeekerProfile?.experience || [],
        applicantLocation: (app as any).applicant?.location || "", // Renamed to avoid duplicate with job location
        lastUpdate: app.updatedAt.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
      }
    })

    return NextResponse.json(
      { success: true, applications: formattedApplications },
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

/**
 * POST /api/applications
 * Creates a new job application.
 * Requires userEmail, jobId, and application data in the request body.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log("=== POST /api/applications ===")
    console.log("Request body keys:", Object.keys(body))

    const {
      userEmail,
      jobId,
      coverLetter,
      resumeUrl,
      fullName,
      phoneNumber,
      currentJobTitle,
      yearsOfExperience,
      cvFileName,
      cvFileData, // Base64 encoded file
    } = body

    console.log("Application submission for job:", jobId)
    console.log("User email:", userEmail)

    // Validation
    if (!userEmail || !jobId) {
      return NextResponse.json(
        { error: "Missing required fields: userEmail, jobId" },
        { status: 400 }
      )
    }

    const normalizedEmail = userEmail.trim().toLowerCase()

    // Find the applicant (job seeker)
    const applicant = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })

    if (!applicant) {
      console.log("❌ Applicant not found:", normalizedEmail)
      return NextResponse.json(
        { error: "User not found. Please log in again." },
        { status: 404 }
      )
    }

    console.log("✅ Found applicant:", applicant.id)

    // Find the job
    const job = await prisma.job.findUnique({
      where: { id: jobId },
      include: {
        recruiter: true,
      },
    })

    if (!job) {
      console.log("❌ Job not found:", jobId)
      return NextResponse.json(
        { error: "Job not found." },
        { status: 404 }
      )
    }

    // Check if job is closed
    if (job.status === "CLOSED") {
      console.log("❌ Job is closed:", jobId)
      return NextResponse.json(
        { error: "This job has been closed and is no longer accepting applications." },
        { status: 403 }
      )
    }

    console.log("✅ Found job:", { id: job.id, title: job.title, recruiterId: job.recruiterId, status: job.status })

    // Check if user already applied to this job
    const existingApplication = await prisma.jobApplication.findUnique({
      where: {
        jobId_applicantId: {
          jobId: jobId,
          applicantId: applicant.id,
        },
      },
    })

    if (existingApplication) {
      console.log("⚠️ User already applied to this job")
      return NextResponse.json(
        { error: "You have already applied to this job." },
        { status: 409 }
      )
    }

    // Prepare answers JSON (optional fields)
    const answers: any = {}
    if (currentJobTitle) answers.currentJobTitle = currentJobTitle
    if (yearsOfExperience) answers.yearsOfExperience = yearsOfExperience
    if (fullName) answers.fullName = fullName
    if (phoneNumber) answers.phoneNumber = phoneNumber
    if (cvFileName) answers.cvFileName = cvFileName
    if (cvFileData) answers.cvFileData = cvFileData // Store base64 file data

    // Create the application
    const application = await prisma.jobApplication.create({
      data: {
        jobId: jobId,
        applicantId: applicant.id,
        recruiterId: job.recruiterId,
        coverLetter: coverLetter || null,
        resumeUrl: resumeUrl || null,
        answers: Object.keys(answers).length > 0 ? answers : null,
        status: "SUBMITTED",
      },
    })

    console.log("✅ Application created successfully:", application.id)

    return NextResponse.json(
      {
        success: true,
        application: {
          id: application.id,
          jobId: application.jobId,
          status: application.status,
        },
        message: "Application submitted successfully",
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("❌ Error creating application:", error)
    console.error("Error details:", error instanceof Error ? error.message : String(error))

    // Handle Prisma errors
    if (error instanceof Error) {
      if (error.message.includes("Unique constraint")) {
        return NextResponse.json(
          { error: "You have already applied to this job." },
          { status: 409 }
        )
      }
      if (error.message.includes("Foreign key constraint")) {
        return NextResponse.json(
          { error: "Invalid job or user. Please try again." },
          { status: 400 }
        )
      }
    }

    return NextResponse.json(
      { error: "Failed to submit application. Please try again." },
      { status: 500 }
    )
  }
}

