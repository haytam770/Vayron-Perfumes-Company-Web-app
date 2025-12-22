import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

/**
 * POST /api/jobs
 * Creates a new job posting for a recruiter.
 * Requires user email in the request body to identify the recruiter.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log("=== JOB POSTING API CALLED ===")
    console.log("Full request body keys:", Object.keys(body))
    
    const {
      title,
      description,
      requirements,
      salary,
      location,
      type,
      deadline,
      department,
      userEmail, // Email of the logged-in recruiter
    } = body

    // Explicitly log the email received
    console.log("📧 EMAIL RECEIVED FROM FRONTEND:", userEmail)
    console.log("📧 Email type:", typeof userEmail)
    console.log("📧 Email value:", JSON.stringify(userEmail))
    
    console.log("Job creation attempt for user:", userEmail)
    console.log("Job data received:", { title, location, type, department, userEmail })

    // Validation
    if (!title || !description || !location || !department || !userEmail) {
      return NextResponse.json(
        { error: "Missing required fields: title, description, location, department, userEmail" },
        { status: 400 }
      )
    }

    // Normalize email
    const normalizedEmail = userEmail.trim().toLowerCase()

    // Find the user by email
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: { recruiterProfile: true },
    })

    if (!user) {
      console.log("❌ User not found in database:", normalizedEmail)
      console.log("Available users in database:")
      const allUsers = await prisma.user.findMany({ select: { email: true, role: true } })
      console.log(allUsers)
      return NextResponse.json(
        { error: `User not found: ${normalizedEmail}. Please log in again.` },
        { status: 404 }
      )
    }

    console.log("✅ User found:", { email: user.email, role: user.role, id: user.id })

    // Verify user is a recruiter
    if (user.role !== "RECRUITER") {
      console.log("❌ User is not a recruiter. Role:", user.role)
      return NextResponse.json(
        { error: `Only recruiters can post jobs. Your role is: ${user.role}` },
        { status: 403 }
      )
    }

    // Verify recruiter profile exists
    if (!user.recruiterProfile) {
      console.log("❌ Recruiter profile not found for user:", normalizedEmail)
      console.log("User data:", { id: user.id, email: user.email, role: user.role })
      return NextResponse.json(
        { error: "Recruiter profile not found. Please contact support." },
        { status: 404 }
      )
    }

    console.log("✅ Recruiter profile found:", { userId: user.recruiterProfile.userId })

    // Parse salary range from string (e.g., "$10,000/month" or "$5,000 - $10,000/month")
    let salaryMin: number | null = null
    let salaryMax: number | null = null
    let currency: string | null = "USD"

    if (salary) {
      // Remove currency symbols and commas, extract numbers
      const salaryStr = salary.replace(/[$,]/g, "").toLowerCase()
      const numbers = salaryStr.match(/\d+/g)?.map(Number) || []

      if (numbers.length > 0) {
        // If single number, use as both min and max
        if (numbers.length === 1) {
          salaryMin = numbers[0]
          salaryMax = numbers[0]
        } else {
          // If multiple numbers, use first as min, last as max
          salaryMin = Math.min(...numbers)
          salaryMax = Math.max(...numbers)
        }
      }
    }

    // Store employment type as-is (it's a string field in the schema)
    const employmentType = type?.trim() || null

    // Create the job
    const job = await prisma.job.create({
      data: {
        recruiterId: user.recruiterProfile.userId,
        title: title.trim(),
        description: description.trim(),
        requirements: requirements?.trim() || null,
        location: location.trim(),
        department: department.trim(),
        employmentType,
        salaryMin,
        salaryMax,
        currency,
        status: "ACTIVE",
      },
    })

    console.log("Job created successfully:", job.id)

    return NextResponse.json(
      {
        success: true,
        job: {
          id: job.id,
          title: job.title,
          location: job.location,
          status: job.status,
        },
        message: "Job posted successfully",
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("❌ Job creation error:", error)
    console.error("Error stack:", error instanceof Error ? error.stack : "No stack trace")

    // Handle Prisma errors
    if (error instanceof Error) {
      console.error("Error message:", error.message)
      if (error.message.includes("Foreign key constraint")) {
        return NextResponse.json(
          { error: "Invalid recruiter profile. Please contact support." },
          { status: 400 }
        )
      }
      if (error.message.includes("Unique constraint")) {
        return NextResponse.json(
          { error: "A job with this title already exists." },
          { status: 409 }
        )
      }
    }

    return NextResponse.json(
      { 
        error: "Failed to create job. Please try again.",
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    )
  }
}

/**
 * GET /api/jobs
 * Retrieves jobs:
 * - If recruiterEmail query param is provided: returns only jobs for that recruiter
 * - Otherwise: returns all active jobs (for job seekers to browse)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const recruiterEmail = searchParams.get("recruiterEmail")

    console.log("=== GET /api/jobs ===")
    console.log("Recruiter email query param:", recruiterEmail)

    if (recruiterEmail) {
      // Filter by specific recruiter
      const normalizedEmail = recruiterEmail.trim().toLowerCase()
      console.log(`🔍 Fetching jobs for recruiter: ${normalizedEmail}`)

      // First, find the user by email
      const user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
        include: { recruiterProfile: true },
      })

      if (!user) {
        console.log("❌ User not found:", normalizedEmail)
        return NextResponse.json(
          { success: true, jobs: [] },
          { status: 200 }
        )
      }

      if (!user.recruiterProfile) {
        console.log("❌ User is not a recruiter:", normalizedEmail)
        return NextResponse.json(
          { success: true, jobs: [] },
          { status: 200 }
        )
      }

      console.log("✅ Found recruiter profile:", user.recruiterProfile.userId)

      // Fetch jobs for this recruiter (all statuses, not just ACTIVE)
      const jobs = await prisma.job.findMany({
        where: {
          recruiterId: user.recruiterProfile.userId,
        },
        include: {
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
          applications: {
            select: {
              id: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      })

      console.log(`✅ Found ${jobs.length} jobs for recruiter ${normalizedEmail}`)
      console.log("Jobs:", jobs.map(j => ({ id: j.id, title: j.title, status: j.status })))

      return NextResponse.json({ success: true, jobs }, { status: 200 })
    } else {
      // Check if admin is requesting all jobs
      const { searchParams } = new URL(request.url)
      const includeAll = searchParams.get("includeAll") === "true"
      
      if (includeAll) {
        // Return all jobs (for admin management - includes closed, active, etc.)
        console.log("📋 Fetching all jobs (for admin)")
        
        const jobs = await prisma.job.findMany({
          include: {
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
            applications: {
              select: {
                id: true,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        })

        console.log(`✅ Found ${jobs.length} jobs (all statuses) in database`)
        return NextResponse.json({ success: true, jobs }, { status: 200 })
      }
      
      // Return active and closed jobs (for job seekers - closed jobs shown but not applicable)
      console.log("📋 Fetching active and closed jobs (for job seekers)")
      
      const jobs = await prisma.job.findMany({
        where: {
          status: {
            in: ["ACTIVE", "CLOSED"], // Include both active and closed jobs
          },
        },
        include: {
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
        orderBy: {
          createdAt: "desc",
        },
      })

      console.log(`✅ Found ${jobs.length} active jobs in database`)
      console.log("Jobs data:", jobs.map(j => ({ id: j.id, title: j.title, location: j.location })))

      // Deduplicate jobs by ID (safety measure in case of data issues)
      const jobMap = new Map<string, typeof jobs[0]>()
      jobs.forEach((job) => {
        if (!jobMap.has(job.id)) {
          jobMap.set(job.id, job)
        } else {
          console.log(`⚠️ Duplicate job ID found in database: ${job.id} - ${job.title}`)
        }
      })

      const uniqueJobs = Array.from(jobMap.values())
      
      if (uniqueJobs.length !== jobs.length) {
        console.log(`⚠️ Removed ${jobs.length - uniqueJobs.length} duplicate jobs`)
      }

      return NextResponse.json({ success: true, jobs: uniqueJobs }, { status: 200 })
    }
  } catch (error) {
    console.error("❌ Error fetching jobs:", error)
    console.error("Error details:", error instanceof Error ? error.message : String(error))
    return NextResponse.json(
      { error: "Failed to fetch jobs." },
      { status: 500 }
    )
  }
}

