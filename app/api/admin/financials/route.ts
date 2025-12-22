import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { ApplicationStatus } from "@prisma/client"

/**
 * GET /api/admin/financials
 * Retrieves financial data including salaries from hired candidates.
 */
export async function GET(request: NextRequest) {
  try {
    console.log("=== GET /api/admin/financials ===")

    // Fetch all hired applications
    const hiredApplications = await prisma.jobApplication.findMany({
      where: {
        status: ApplicationStatus.OFFER, // OFFER means hired
      },
      include: {
        job: {
          select: {
            salaryMin: true,
            salaryMax: true,
          },
        },
      },
    })

    // Calculate total salaries from hired candidates based on real job data
    // Use the actual salary from the job posting for each hired candidate
    let totalJobSeekerSalaries = 0
    let hiredCount = 0
    
    hiredApplications.forEach((app) => {
      // Use minimum salary if available, otherwise use max, or 0 if neither exists
      if (app.job.salaryMin) {
        const monthlySalary = app.job.salaryMin
        totalJobSeekerSalaries += monthlySalary
        hiredCount++
      } else if (app.job.salaryMax) {
        totalJobSeekerSalaries += app.job.salaryMax
        hiredCount++
      }
      // If neither salaryMin nor salaryMax exists, don't add anything (salary = 0)
    })
    
    console.log(`✅ Calculated salaries for ${hiredCount} hired candidates: $${totalJobSeekerSalaries.toLocaleString()}`)

    // Fixed category spending (can be made dynamic later)
    const categorySpending = [
      { name: "Essential Oils", value: 450000, color: "#D4AF37" },
      { name: "Glass Bottles", value: 320000, color: "#9CAF88" },
      { name: "Packaging", value: 280000, color: "#E8B4B8" },
      { name: "Salaries", value: totalJobSeekerSalaries, color: "#8B2635" },
      { name: "Marketing", value: 200000, color: "#F59E0B" },
    ]

    // Calculate summary stats
    const totalCategorySpend = categorySpending.reduce((sum, cat) => sum + cat.value, 0)
    const marketing = categorySpending.find((c) => c.name === "Marketing")?.value || 200000
    const rnd = categorySpending.find((c) => c.name === "Essential Oils")?.value || 450000

    const summaryStats = {
      totalMonthlySpend: totalCategorySpend,
      marketingBudget: marketing,
      rndCost: rnd,
    }

    console.log("✅ Financials calculated:", {
      totalSalaries: totalJobSeekerSalaries,
      totalSpend: totalCategorySpend,
    })

    return NextResponse.json(
      {
        success: true,
        categorySpending,
        summaryStats,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error("❌ Error fetching financials:", error)
    return NextResponse.json(
      { error: "Failed to fetch financial data." },
      { status: 500 }
    )
  }
}



