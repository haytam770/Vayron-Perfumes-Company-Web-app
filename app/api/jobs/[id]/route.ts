import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { UserRole } from "@prisma/client"

/**
 * GET /api/jobs/[id]
 * Retrieves a single job by ID.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    // Handle both Next.js 15+ (Promise) and older versions (direct object)
    const resolvedParams = params instanceof Promise ? await params : params
    const jobId = resolvedParams.id

    console.log("=== GET /api/jobs/[id] ===")
    console.log("Job ID requested:", jobId)

    if (!jobId) {
      console.log("❌ No job ID provided")
      return NextResponse.json(
        { error: "Job ID is required." },
        { status: 400 }
      )
    }

    // Find the job by ID
    const job = await prisma.job.findUnique({
      where: { id: jobId },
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
    })

    if (!job) {
      console.log("❌ Job not found:", jobId)
      return NextResponse.json(
        { error: "Job not found." },
        { status: 404 }
      )
    }

    console.log("✅ Job found:", { id: job.id, title: job.title })

    // Format salary
    let salaryStr = "Not specified"
    if (job.salaryMin && job.salaryMax) {
      if (job.salaryMin === job.salaryMax) {
        salaryStr = `$${job.salaryMin.toLocaleString()}/month`
      } else {
        salaryStr = `$${job.salaryMin.toLocaleString()} - $${job.salaryMax.toLocaleString()}/month`
      }
    } else if (job.salaryMin) {
      salaryStr = `$${job.salaryMin.toLocaleString()}/month+`
    }

    // Parse requirements
    let requirements: string[] = []
    if (job.requirements) {
      if (typeof job.requirements === "string") {
        requirements = job.requirements.split("\n").filter((r: string) => r.trim())
      } else if (Array.isArray(job.requirements)) {
        requirements = job.requirements
      }
    }

    // Get recruiter name
    const recruiterName = job.recruiter?.user?.name || "Recruiter"
    const recruiterDisplay = `${recruiterName} from VAYRON Company`

    // Transform to frontend format
    const formattedJob = {
      id: job.id,
      title: job.title,
      company: "VAYRON PERFUMES",
      recruiterName: recruiterDisplay,
      location: job.location || "Not specified",
      salary: salaryStr,
      salaryMin: job.salaryMin, // Include raw values for editing
      salaryMax: job.salaryMax,
      type: job.employmentType || "Full-time",
      description: job.description || "",
      requirements: requirements,
      department: job.department || "",
      deadline: null, // Deadline not in schema yet
      postedDate: job.createdAt
        ? new Date(job.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : "Recently",
      status: job.status.toLowerCase(),
    }

    return NextResponse.json(
      {
        success: true,
        job: formattedJob,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("❌ Error fetching job:", error)
    console.error("Error details:", error instanceof Error ? error.message : String(error))
    return NextResponse.json(
      { error: "Failed to fetch job details." },
      { status: 500 }
    )
  }
}

/**
 * PUT /api/jobs/[id]
 * Updates a job by ID.
 * Verifies that the job belongs to the recruiter making the request.
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const resolvedParams = params instanceof Promise ? await params : params
    const jobId = resolvedParams.id

    console.log("=== PUT /api/jobs/[id] ===")
    console.log("Job ID to update:", jobId)

    if (!jobId) {
      return NextResponse.json(
        { error: "Job ID is required." },
        { status: 400 }
      )
    }

    const body = await request.json()
    const {
      title,
      description,
      requirements,
      salaryMin,
      salaryMax,
      location,
      type,
      deadline,
      department,
      userEmail,
    } = body

    if (!userEmail) {
      return NextResponse.json(
        { error: "User email is required." },
        { status: 400 }
      )
    }

    const normalizedEmail = userEmail.trim().toLowerCase()

    // Find the user and verify they're a recruiter
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: { recruiterProfile: true },
    })

    if (!user || user.role !== UserRole.RECRUITER || !user.recruiterProfile) {
      return NextResponse.json(
        { error: "Only recruiters can update jobs." },
        { status: 403 }
      )
    }

    // Find the job and verify it belongs to this recruiter
    const job = await prisma.job.findUnique({
      where: { id: jobId },
    })

    if (!job) {
      return NextResponse.json(
        { error: "Job not found." },
        { status: 404 }
      )
    }

    if (job.recruiterId !== user.recruiterProfile.userId) {
      return NextResponse.json(
        { error: "You can only update your own jobs." },
        { status: 403 }
      )
    }

    // Update the job
    const updatedJob = await prisma.job.update({
      where: { id: jobId },
      data: {
        title: title?.trim(),
        description: description?.trim(),
        requirements: requirements?.trim() || null,
        salaryMin: salaryMin || null,
        salaryMax: salaryMax || null,
        location: location?.trim(),
        employmentType: type?.trim() || null,
        department: department?.trim(),
        // deadline not in schema yet
      },
    })

    console.log("✅ Job updated successfully:", updatedJob.id)

    return NextResponse.json(
      {
        success: true,
        job: updatedJob,
        message: "Job updated successfully",
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("❌ Error updating job:", error)
    return NextResponse.json(
      { error: "Failed to update job." },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/jobs/[id]
 * Deletes a job by ID.
 * Verifies that the job belongs to the recruiter making the request.
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    // Handle both Next.js 15+ (Promise) and older versions (direct object)
    const resolvedParams = params instanceof Promise ? await params : params
    const jobId = resolvedParams.id
    
    console.log("=== DELETE /api/jobs/[id] ===")
    console.log("Job ID to delete:", jobId)
    
    if (!jobId) {
      console.log("❌ No job ID provided")
      return NextResponse.json(
        { error: "Job ID is required." },
        { status: 400 }
      )
    }

    // Get recruiter email from query parameter
    const { searchParams } = new URL(request.url)
    const recruiterEmail = searchParams.get("recruiterEmail")

    if (!recruiterEmail) {
      console.log("❌ No recruiter email provided")
      return NextResponse.json(
        { error: "Recruiter email is required to delete a job." },
        { status: 400 }
      )
    }

    const normalizedEmail = recruiterEmail.trim().toLowerCase()
    console.log("Recruiter email:", normalizedEmail)

    // Find the user and verify they're a recruiter
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: { recruiterProfile: true },
    })

    if (!user) {
      console.log("❌ User not found:", normalizedEmail)
      return NextResponse.json(
        { error: "User not found." },
        { status: 404 }
      )
    }

    if (!user.recruiterProfile) {
      console.log("❌ User is not a recruiter:", normalizedEmail)
      return NextResponse.json(
        { error: "Only recruiters can delete jobs." },
        { status: 403 }
      )
    }

    // Find the job and verify it belongs to this recruiter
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

    // Verify the job belongs to this recruiter
    if (job.recruiterId !== user.recruiterProfile.userId) {
      console.log("❌ Job does not belong to recruiter")
      console.log("Job recruiterId:", job.recruiterId)
      console.log("User recruiterProfile userId:", user.recruiterProfile.userId)
      return NextResponse.json(
        { error: "You can only delete your own jobs." },
        { status: 403 }
      )
    }

    console.log("✅ Job found and verified. Deleting...")

    // Delete the job (cascade will handle related records)
    await prisma.job.delete({
      where: { id: jobId },
    })

    console.log("✅ Job deleted successfully:", jobId)

    return NextResponse.json(
      {
        success: true,
        message: "Job deleted successfully",
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("❌ Error deleting job:", error)
    console.error("Error type:", error instanceof Error ? error.constructor.name : typeof error)
    console.error("Error message:", error instanceof Error ? error.message : String(error))
    if (error instanceof Error && error.stack) {
      console.error("Error stack:", error.stack)
    }

    // Handle Prisma errors
    if (error instanceof Error) {
      const errorMessage = error.message
      
      if (errorMessage.includes("Record to delete does not exist") || errorMessage.includes("does not exist")) {
        return NextResponse.json(
          { error: "Job not found." },
          { status: 404 }
        )
      }
      
      if (errorMessage.includes("Foreign key constraint")) {
        return NextResponse.json(
          { error: "Cannot delete job: it has related applications or other data." },
          { status: 400 }
        )
      }
    }

    return NextResponse.json(
      { 
        error: "Failed to delete job. Please try again.",
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    )
  }
}
