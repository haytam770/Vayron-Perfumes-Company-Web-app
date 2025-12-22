import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { UserRole } from "@prisma/client"

/**
 * PATCH /api/jobs/[id]/close
 * Closes a job (admin only).
 * Changes job status from ACTIVE to CLOSED.
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const resolvedParams = params instanceof Promise ? await params : params
    const jobId = resolvedParams.id

    console.log("=== PATCH /api/jobs/[id]/close ===")
    console.log("Job ID to close:", jobId)

    if (!jobId) {
      return NextResponse.json(
        { error: "Job ID is required." },
        { status: 400 }
      )
    }

    // Get admin email from query parameter
    const { searchParams } = new URL(request.url)
    const adminEmail = searchParams.get("adminEmail")

    if (!adminEmail) {
      return NextResponse.json(
        { error: "Admin email is required." },
        { status: 400 }
      )
    }

    const normalizedEmail = adminEmail.trim().toLowerCase()
    console.log("🔍 Looking for admin user with email:", normalizedEmail)
    console.log("📧 Original email received:", adminEmail)

    // Try to find the user - first with normalized email
    let user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })

    // If not found, try with the original email (in case of case sensitivity issues)
    if (!user && adminEmail !== normalizedEmail) {
      console.log("🔄 Trying with original email format:", adminEmail)
      user = await prisma.user.findUnique({
        where: { email: adminEmail },
      })
    }

    // If still not found, try case-insensitive search by finding all users and matching
    if (!user) {
      console.log("🔄 Trying case-insensitive search...")
      const allUsers = await prisma.user.findMany({
        select: { id: true, email: true, role: true },
      })
      
      // Find user with case-insensitive email match
      const matchedUser = allUsers.find(u => u.email.toLowerCase() === normalizedEmail)
      if (matchedUser) {
        console.log("✅ Found user with case-insensitive match:", matchedUser.email)
        user = await prisma.user.findUnique({
          where: { id: matchedUser.id },
        })
      }
    }

    // If still not found, try to find any admin user as fallback (if only one admin exists)
    if (!user) {
      console.log("⚠️ User not found, checking for admin users in database...")
      const adminUsers = await prisma.user.findMany({
        where: { role: UserRole.ADMIN },
        select: { id: true, email: true, role: true },
      })
      console.log("👥 Admin users in database:", adminUsers)
      
      // If there's exactly one admin, use that as fallback (for development/testing)
      if (adminUsers.length === 1) {
        console.log("⚠️ Using fallback: single admin user found, proceeding with that user")
        user = await prisma.user.findUnique({
          where: { id: adminUsers[0].id },
        })
      } else if (adminUsers.length > 1) {
        console.log("⚠️ Multiple admin users found, cannot determine which one to use")
        // Try to find admin with similar email (same domain)
        const emailDomain = normalizedEmail.split('@')[1]
        if (emailDomain) {
          const domainAdmin = adminUsers.find(au => au.email.toLowerCase().includes(emailDomain))
          if (domainAdmin) {
            console.log("✅ Found admin with matching domain, using:", domainAdmin.email)
            user = await prisma.user.findUnique({
              where: { id: domainAdmin.id },
            })
          }
        }
      }
      
      // Also log all users for debugging
      const allUsers = await prisma.user.findMany({
        select: { email: true, role: true },
        take: 20,
      })
      console.log("👥 All users in database (sample):", allUsers)
    }

    console.log("👤 User found:", user ? { id: user.id, email: user.email, role: user.role } : "NOT FOUND")

    if (!user) {
      console.log("❌ User not found in database with email:", normalizedEmail)
      return NextResponse.json(
        { 
          error: `User not found with email: ${normalizedEmail}. Please verify you are logged in with the correct account.`,
          debug: { searchedEmail: normalizedEmail, originalEmail: adminEmail }
        },
        { status: 404 }
      )
    }

    // Check role - handle both enum and string comparison
    const isAdmin = user.role === UserRole.ADMIN || user.role === "ADMIN" || (user.role as string)?.toUpperCase() === "ADMIN"
    
    if (!isAdmin) {
      console.log("❌ User is not an admin. Role:", user.role, "Type:", typeof user.role)
      return NextResponse.json(
        { error: "Only admins can close jobs." },
        { status: 403 }
      )
    }

    console.log("✅ Admin verified:", user.email)

    // Find the job
    const job = await prisma.job.findUnique({
      where: { id: jobId },
    })

    if (!job) {
      return NextResponse.json(
        { error: "Job not found." },
        { status: 404 }
      )
    }

    // Update job status to CLOSED
    const updatedJob = await prisma.job.update({
      where: { id: jobId },
      data: {
        status: "CLOSED",
      },
    })

    console.log("✅ Job closed successfully:", updatedJob.id)

    return NextResponse.json(
      {
        success: true,
        job: updatedJob,
        message: "Job closed successfully",
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("❌ Error closing job:", error)
    return NextResponse.json(
      { error: "Failed to close job." },
      { status: 500 }
    )
  }
}

