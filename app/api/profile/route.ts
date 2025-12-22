import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

/**
 * GET /api/profile
 * Retrieves the profile for the logged-in user.
 * Requires userEmail query parameter.
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userEmail = searchParams.get("userEmail")

    console.log("=== GET /api/profile ===")
    console.log("User email query param:", userEmail)

    if (!userEmail) {
      return NextResponse.json(
        { error: "User email is required." },
        { status: 400 }
      )
    }

    const normalizedEmail = userEmail.trim().toLowerCase()
    console.log(`🔍 Fetching profile for user: ${normalizedEmail}`)

    // Find the user
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: {
        jobSeekerProfile: true,
        recruiterProfile: true,
        adminProfile: true,
      },
    })

    if (!user) {
      console.log("❌ User not found:", normalizedEmail)
      return NextResponse.json(
        { error: "User not found." },
        { status: 404 }
      )
    }

    console.log("✅ Found user:", user.id)

    // Format role for display
    const formatRole = (role: string) => {
      switch (role) {
        case "JOB_SEEKER":
          return "Job Seeker"
        case "RECRUITER":
          return "Recruiter"
        case "ADMIN":
          return "Admin"
        default:
          return role
      }
    }

    // Combine User and profile data
    const profile = {
      email: user.email,
      name: user.name,
      role: user.role,
      roleDisplay: formatRole(user.role),
      firstName: user.name.split(" ")[0] || "",
      lastName: user.name.split(" ").slice(1).join(" ") || "",
      phone: user.phone || "",
      location: user.location || "",
      bio: user.bio || "",
      profilePicture: user.avatarUrl || "",
      headline: user.jobSeekerProfile?.headline || "",
      resumeUrl: user.jobSeekerProfile?.resumeUrl || "",
      skills: (user.jobSeekerProfile?.skills as any[]) || [],
      experience: (user.jobSeekerProfile?.experience as any[]) || [],
      socials: (user.jobSeekerProfile?.socials as any) || {},
    }

    return NextResponse.json(
      { success: true, profile },
      { status: 200 }
    )
  } catch (error) {
    console.error("❌ Error fetching profile:", error)
    return NextResponse.json(
      { error: "Failed to fetch profile." },
      { status: 500 }
    )
  }
}

/**
 * PUT /api/profile
 * Updates the profile for the logged-in user.
 * Requires userEmail and profile data in the request body.
 */
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    console.log("=== PUT /api/profile ===")
    console.log("Request body keys:", Object.keys(body))

    const {
      userEmail,
      firstName,
      lastName,
      phone,
      location,
      bio,
      profilePicture,
      headline,
      resumeUrl,
      skills,
      experience,
      socials,
    } = body

    if (!userEmail) {
      return NextResponse.json(
        { error: "User email is required." },
        { status: 400 }
      )
    }

    const normalizedEmail = userEmail.trim().toLowerCase()
    console.log(`🔍 Updating profile for user: ${normalizedEmail}`)

    // Find the user
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: {
        jobSeekerProfile: true,
      },
    })

    if (!user) {
      console.log("❌ User not found:", normalizedEmail)
      return NextResponse.json(
        { error: "User not found." },
        { status: 404 }
      )
    }

    // Combine firstName and lastName into name
    const fullName = [firstName, lastName].filter(Boolean).join(" ") || user.name

    // Update User fields
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        name: fullName,
        phone: phone || null,
        location: location || null,
        bio: bio || null,
        avatarUrl: profilePicture || null,
      },
    })

    // Update or create JobSeekerProfile
    if (user.jobSeekerProfile) {
      await prisma.jobSeekerProfile.update({
        where: { userId: user.id },
        data: {
          headline: headline || null,
          resumeUrl: resumeUrl || null,
          experience: experience ? (experience as any) : null,
          skills: skills ? (skills as any) : null,
          socials: socials ? (socials as any) : null,
        },
      })
    } else {
      // Create JobSeekerProfile if it doesn't exist
      await prisma.jobSeekerProfile.create({
        data: {
          userId: user.id,
          headline: headline || null,
          resumeUrl: resumeUrl || null,
          experience: experience ? (experience as any) : null,
          skills: skills ? (skills as any) : null,
          socials: socials ? (socials as any) : null,
        },
      })
    }

    console.log("✅ Profile updated successfully for user:", user.id)

    // Return updated profile
    const updatedProfile = {
      email: updatedUser.email,
      name: updatedUser.name,
      firstName: updatedUser.name.split(" ")[0] || "",
      lastName: updatedUser.name.split(" ").slice(1).join(" ") || "",
      phone: updatedUser.phone || "",
      location: updatedUser.location || "",
      bio: updatedUser.bio || "",
      profilePicture: updatedUser.avatarUrl || "",
      headline: headline || "",
      resumeUrl: resumeUrl || "",
      skills: skills || [],
      experience: experience || [],
      socials: socials || {},
    }

    return NextResponse.json(
      {
        success: true,
        profile: updatedProfile,
        message: "Profile updated successfully",
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("❌ Error updating profile:", error)
    console.error("Error details:", error instanceof Error ? error.message : String(error))
    return NextResponse.json(
      { error: "Failed to update profile. Please try again." },
      { status: 500 }
    )
  }
}

