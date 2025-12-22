import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { UserRole } from "@prisma/client"

/**
 * GET /api/admin/check
 * Returns all admin accounts (without sensitive data)
 */
export async function GET(request: NextRequest) {
  try {
    const admins = await prisma.user.findMany({
      where: { role: UserRole.ADMIN },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    })

    return NextResponse.json(
      {
        exists: admins.length > 0,
        count: admins.length,
        admins: admins.map(admin => ({
          email: admin.email,
          name: admin.name,
          createdAt: admin.createdAt,
        })),
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("❌ Error checking admins:", error)
    return NextResponse.json(
      { error: "Failed to check admin status." },
      { status: 500 }
    )
  }
}

