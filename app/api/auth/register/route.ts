import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

/**
 * POST /api/auth/register
 * 
 * Registers a new user following the Inheritance Pattern:
 * - Creates User record with role
 * - Creates appropriate Profile (RecruiterProfile, JobSeekerProfile, or AdminProfile)
 * - Uses Prisma transaction to ensure atomicity
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password, name, userType } = body

    // Validation
    if (!email || !password || !name || !userType) {
      return NextResponse.json(
        { error: "Missing required fields: email, password, name, userType" },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email.trim())) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      )
    }

    // Validate password strength
    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long" },
        { status: 400 }
      )
    }

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase()

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: {
        applications: true,
        notifications: true,
        savedJobs: true,
        sessions: true,
      },
    })

    if (existingUser) {
      // User exists - provide clear error message
      console.log(`⚠️ Registration attempt for existing email: ${normalizedEmail}`)
      console.log(`   User ID: ${existingUser.id}`)
      console.log(`   User role: ${existingUser.role}`)
      console.log(`   Has ${existingUser.applications.length} applications`)
      console.log(`   Has ${existingUser.notifications.length} notifications`)
      console.log(`   Has ${existingUser.savedJobs.length} saved jobs`)
      console.log(`   Created at: ${existingUser.createdAt}`)
      
      return NextResponse.json(
        { 
          error: "This email is already registered. Please sign in instead.",
          hint: "If you forgot your password or cannot sign in, the account may need to be reset. Please contact support.",
          existingAccount: {
            email: existingUser.email,
            role: existingUser.role,
            createdAt: existingUser.createdAt,
          }
        },
        { status: 409 }
      )
    }

    // Map userType to role enum (matching inheritance logic)
    const roleMap: Record<string, "JOB_SEEKER" | "RECRUITER" | "ADMIN"> = {
      "job-seeker": "JOB_SEEKER",
      "recruiter": "RECRUITER",
      "employer": "RECRUITER",
      "admin": "ADMIN",
      "administrator": "ADMIN",
    }

    const normalizedUserType = userType.trim().toLowerCase()
    const role = roleMap[normalizedUserType] || "JOB_SEEKER"

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10)

    // Create User + Profile in a transaction (Inheritance Pattern)
    // This ensures atomicity - if anything fails, nothing is created
    const result = await prisma.$transaction(async (tx) => {
      // Double-check email doesn't exist (race condition protection)
      const duplicateCheck = await tx.user.findUnique({
        where: { email: normalizedEmail },
      })
      
      if (duplicateCheck) {
        throw new Error("Email already registered. Please sign in instead.")
      }

      // Create User (Base class)
      const user = await tx.user.create({
        data: {
          email: normalizedEmail,
          passwordHash,
          name: name.trim(),
          role,
        },
      })

      // Create Profile based on role (Inheritance Pattern)
      if (role === "RECRUITER") {
        await tx.recruiterProfile.create({
          data: {
            userId: user.id,
            companyName: `${name}'s Company`,
            website: null,
            companySite: null,
            teamSize: null,
            about: null,
          },
        })
      } else if (role === "JOB_SEEKER") {
        await tx.jobSeekerProfile.create({
          data: {
            userId: user.id,
            headline: null,
            resumeUrl: null,
            experience: null,
            skills: null,
            socials: null,
          },
        })
      } else if (role === "ADMIN") {
        await tx.adminProfile.create({
          data: {
            userId: user.id,
            permissions: {
              canManageUsers: true,
              canViewReports: true,
              canModerateJobs: true,
              canConfigureSystem: true,
            },
            logs: [],
          },
        })
      }

      return user
    })

    // Return success response (without password hash)
    return NextResponse.json(
      {
        success: true,
        user: {
          id: result.id,
          email: result.email,
          name: result.name,
          role: result.role,
        },
        message: "Account created successfully",
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Registration error:", error)
    
    // Handle Prisma unique constraint errors
    if (error instanceof Error) {
      if (error.message.includes("Unique constraint") || error.message.includes("already registered")) {
        return NextResponse.json(
          { error: "Email already registered. Please sign in instead. If you forgot your password, please contact support." },
          { status: 409 }
        )
      }
      
      // Handle transaction errors (like duplicate email check)
      if (error.message.includes("Email already registered")) {
        return NextResponse.json(
          { error: error.message },
          { status: 409 }
        )
      }
    }

    return NextResponse.json(
      { error: "Failed to create account. Please try again." },
      { status: 500 }
    )
  }
}



