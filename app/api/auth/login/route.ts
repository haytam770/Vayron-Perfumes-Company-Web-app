import { NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { createUserFromPrisma } from "@/lib/domain/user"

/**
 * POST /api/auth/login
 * Logs a user in using case-insensitive email lookup and bcrypt password check.
 * Adds a debug log so you can see the email the server receives.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const rawEmail = (body?.email ?? "").toString()
    const password = (body?.password ?? "").toString()

    // Debug log to verify what the server receives
    const normalizedEmail = rawEmail.trim().toLowerCase()
    console.log("Login attempt for:", normalizedEmail)

    if (!normalizedEmail || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      )
    }

    // Case-insensitive lookup (emails are stored lowercase during registration)
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })

    if (!user) {
      console.log("❌ Login failed: No user found for email:", normalizedEmail)
      return NextResponse.json({ error: "No account found" }, { status: 404 })
    }

    console.log("✅ User found:", user.email, "Role:", user.role, "ID:", user.id)
    console.log("🔍 Password check - comparing provided password with hash")
    
    // Trim password to remove any accidental whitespace
    const trimmedPassword = password.trim()
    
    // Check if password hash exists
    if (!user.passwordHash) {
      console.log("❌ Login failed: No password hash found for user:", normalizedEmail)
      return NextResponse.json({ 
        error: "Account password not set. Please reset your password or contact support." 
      }, { status: 401 })
    }
    
    const isPasswordValid = await bcrypt.compare(trimmedPassword, user.passwordHash)
    
    if (!isPasswordValid) {
      console.log("❌ Login failed: Password mismatch for user:", normalizedEmail)
      console.log("🔍 Debug info:")
      console.log("  - Password provided length:", trimmedPassword.length)
      console.log("  - Password hash exists:", !!user.passwordHash)
      console.log("  - Password hash length:", user.passwordHash?.length)
      console.log("  - Password hash starts with:", user.passwordHash?.substring(0, 10))
      
      // Try comparing with original password (in case of whitespace issues)
      const originalPasswordCompare = await bcrypt.compare(password, user.passwordHash)
      if (originalPasswordCompare) {
        console.log("⚠️ Password matches with original (no trim) - possible whitespace issue")
      }
      
      return NextResponse.json({ 
        error: "Invalid password. Please check your password and try again." 
      }, { status: 401 })
    }
    
    console.log("✅ Password validated successfully for user:", normalizedEmail)

    // Create class instance using Inheritance Pattern
    const userInstance = createUserFromPrisma(user)

    // Successful login response - include class data for client-side reconstruction
    return NextResponse.json(
      {
        success: true,
        user: {
          id: user.id,
          email: userInstance.email,
          name: userInstance.name,
          role: userInstance.userType,
          capabilities: userInstance.getCapabilities(),
          registeredDate: userInstance.registeredDate,
        },
        // Include class type for client-side factory
        userClassType: userInstance.userType,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json(
      { error: "Failed to log in. Please try again." },
      { status: 500 }
    )
  }
}





