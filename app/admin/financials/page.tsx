"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { ThemeToggle } from "@/components/theme-toggle"
import { BackButton } from "@/components/ui/back-button"
import { DollarSign, TrendingUp, FlaskConical } from "lucide-react"
import { useDarkMode, getCardStyles, getTextColors } from "@/hooks/use-dark-mode"
import { AreaChart, Area, PieChart, Pie, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Cell } from "recharts"

// Luxury color palette
const COLORS = {
  gold: "#D4AF37",
  sage: "#84A98C",
  softRose: "#E5989B",
  slate: "#6C757D",
  amber: "#F59E0B",
  emerald: "#10B981",
  premiumRed: "#DC2626", // Premium red used by companies like Netflix, Coca-Cola
}

// Calculate monthly expenses based on category spending
// Total of all categories: Essential Oils ($450k) + Glass Bottles ($320k) + Packaging ($280k) + Salaries ($300k) + Marketing ($200k) = $1,550,000
// We'll show progression over 6 months leading to this total
const monthlyExpenses = [
  { month: "Jan", expenses: 1200000 },
  { month: "Feb", expenses: 1270000 },
  { month: "Mar", expenses: 1330000 },
  { month: "Apr", expenses: 1430000 },
  { month: "May", expenses: 1500000 },
  { month: "Jun", expenses: 1550000 },
]

// Helper function to parse salary string to number (e.g., "$10,000/month" -> 10000)
function parseSalary(salaryString: string): number {
  if (!salaryString) return 0
  // Remove $, commas, and /month, then parse
  const cleaned = salaryString.replace(/[$,\s]/g, '').replace(/\/month/i, '')
  const parsed = parseInt(cleaned, 10)
  return isNaN(parsed) ? 0 : parsed
}

// Helper function to format currency with M for millions (>= 1,000,000)
function formatCurrency(value: number): string {
  if (value >= 1000000) {
    const millions = value / 1000000
    return `${millions.toFixed(1)}M`
  }
  return value.toLocaleString()
}

export default function FinancialsPage() {
  const isDarkMode = useDarkMode()
  const cardStyles = getCardStyles(isDarkMode)
  const textColors = getTextColors(isDarkMode)

  const [summaryStats, setSummaryStats] = useState({
    totalMonthlySpend: 0,
    marketingBudget: 0,
    rndCost: 0,
  })

  // Initial category spending data - all categories with their original colors and values
  const [categorySpending, setCategorySpending] = useState(() => [
    { name: "Essential Oils", value: 450000, color: COLORS.gold },
    { name: "Glass Bottles", value: 320000, color: COLORS.sage },
    { name: "Packaging", value: 280000, color: COLORS.softRose },
    { name: "Salaries", value: 300000, color: COLORS.premiumRed },
    { name: "Marketing", value: 200000, color: COLORS.amber },
  ])

  useEffect(() => {
    const fetchFinancials = async () => {
      try {
        console.log("🔍 Fetching financials from API...")
        const response = await fetch(`/api/admin/financials?_t=${Date.now()}`, {
          cache: "no-store",
        })
        const data = await response.json()
        console.log("📥 Financials API Response:", data)

        if (response.ok && data.success) {
          if (data.categorySpending) {
            setCategorySpending(data.categorySpending)
          }
          if (data.summaryStats) {
            setSummaryStats(data.summaryStats)
          }
          console.log("✅ Financials loaded")
        } else {
          console.warn("⚠️ Failed to fetch financials")
        }
      } catch (err) {
        console.error("❌ Error fetching financials:", err)
      }
    }

    fetchFinancials()
    
    // Auto-refresh every 5 seconds to sync with other admins
    const interval = setInterval(() => {
      console.log("🔄 Auto-refreshing financials (admin sync)...")
      fetchFinancials()
    }, 5000)
    
    // Also refresh when page becomes visible
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        console.log("👁️ Page visible, refreshing financials...")
        fetchFinancials()
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  // Custom tooltip for charts
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div
          style={{
            backgroundColor: isDarkMode ? 'rgba(30, 30, 30, 0.95)' : 'rgba(255, 252, 245, 0.95)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: isDarkMode ? '1px solid rgba(255, 255, 255, 0.15)' : '1px solid rgba(255, 255, 255, 0.4)',
            borderRadius: '0.5rem',
            padding: '12px 16px',
            boxShadow: isDarkMode ? '0 8px 32px 0 rgba(0, 0, 0, 0.5)' : '0 8px 32px 0 rgba(0, 0, 0, 0.1)',
          }}
        >
          <p style={{ color: textColors.secondary, marginBottom: '8px', fontSize: '0.875rem' }}>
            {label}
          </p>
          {payload.map((entry: any, index: number) => {
            // Handle both donut chart (entry.value) and area chart (entry.value for expenses)
            const value = entry.value || 0
            const label = entry.name || 'Expenses'
            return (
              <p key={index} style={{ color: entry.color || COLORS.gold, fontWeight: 600, fontSize: '0.875rem' }}>
                {label}: ${formatCurrency(value)}
              </p>
            )
          })}
        </div>
      )
    }
    return null
  }

  const summaryCards = [
    {
      label: "Total Monthly Spend",
      value: summaryStats.totalMonthlySpend,
      icon: DollarSign,
      color: COLORS.gold,
    },
    {
      label: "Marketing Budget",
      value: summaryStats.marketingBudget,
      icon: TrendingUp,
      color: COLORS.softRose,
    },
    {
      label: "R&D / Ingredients Cost",
      value: summaryStats.rndCost,
      icon: FlaskConical,
      color: COLORS.sage,
    },
  ]

  return (
    <div className="min-h-screen p-8 relative">
      {/* Dark Mode Toggle */}
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <BackButton />
          <div className="flex-1">
            {/* Premium Gold Bar Header */}
            <div 
              className="inline-flex items-center gap-3 px-6 py-3 rounded-lg mb-3"
              style={{
                background: `linear-gradient(135deg, ${COLORS.gold}15 0%, ${COLORS.gold}25 100%)`,
                border: `1px solid ${COLORS.gold}40`,
                boxShadow: isDarkMode 
                  ? `0 4px 20px 0 ${COLORS.gold}20` 
                  : `0 4px 20px 0 ${COLORS.gold}15`,
              }}
            >
              <h1 
                className="text-4xl font-serif flex items-center gap-2" 
                style={{ 
                  fontFamily: "'Playfair Display', serif",
                  color: COLORS.gold,
                }}
              >
                <span>
                  Expenses
                </span>
                <span style={{ color: COLORS.gold, fontSize: '1.5rem' }}>·</span>
                <span>
                  Financials
                </span>
              </h1>
            </div>
          </div>
        </div>
        <p className="ml-11" style={{ color: textColors.secondary }}>
          Monitor company expenses and financial performance
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {summaryCards.map((stat, idx) => {
          const IconComponent = stat.icon
          return (
            <Card
              key={idx}
              className="p-6 transition-all duration-300 hover:scale-105"
              style={cardStyles}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = isDarkMode
                  ? '0 12px 40px 0 rgba(0, 0, 0, 0.5)'
                  : '0 12px 40px 0 rgba(0, 0, 0, 0.08)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = isDarkMode
                  ? '0 8px 32px 0 rgba(0, 0, 0, 0.3)'
                  : '0 8px 32px 0 rgba(0, 0, 0, 0.05)'
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <div
                  className="w-14 h-14 rounded-md border flex items-center justify-center shadow-sm"
                  style={{
                    backgroundColor: isDarkMode
                      ? `${stat.color}20`
                      : `${stat.color}15`,
                    borderColor: isDarkMode
                      ? `${stat.color}50`
                      : `${stat.color}40`,
                  }}
                >
                  <IconComponent className="w-6 h-6" style={{ color: stat.color }} />
                </div>
              </div>
              <p className="text-sm mb-2 font-medium" style={{ color: textColors.secondary }}>
                {stat.label}
              </p>
              <p className="text-4xl font-bold" style={{ color: textColors.bold }}>
                ${formatCurrency(stat.value)}
              </p>
            </Card>
          )
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Area Chart - Expenses Trend */}
        <Card
          className="p-6 transition-all duration-300"
          style={cardStyles}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = isDarkMode
              ? '0 12px 40px 0 rgba(0, 0, 0, 0.5)'
              : '0 12px 40px 0 rgba(0, 0, 0, 0.08)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = isDarkMode
              ? '0 8px 32px 0 rgba(0, 0, 0, 0.3)'
              : '0 8px 32px 0 rgba(0, 0, 0, 0.05)'
          }}
        >
          <h2 className="text-2xl font-serif mb-6" style={{ fontFamily: "'Playfair Display', serif", color: textColors.bold }}>
            Expenses Over Last 6 Months
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={monthlyExpenses}>
              <defs>
                <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.gold} stopOpacity={0.8} />
                  <stop offset="95%" stopColor={COLORS.gold} stopOpacity={0.1} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}
              />
              <XAxis
                dataKey="month"
                stroke={isDarkMode ? '#b0b0b0' : '#666666'}
                style={{ fontSize: '0.75rem' }}
              />
              <YAxis
                stroke={isDarkMode ? '#b0b0b0' : '#666666'}
                style={{ fontSize: '0.75rem' }}
                tickFormatter={(value) => {
                  if (value >= 1000000) {
                    return `$${(value / 1000000).toFixed(1)}M`
                  }
                  return `$${(value / 1000).toFixed(0)}k`
                }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="expenses"
                stroke={COLORS.gold}
                strokeWidth={2}
                fill="url(#colorExpenses)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Doughnut Chart - Spending by Category */}
        <Card
          className="p-6 transition-all duration-300"
          style={cardStyles}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = isDarkMode
              ? '0 12px 40px 0 rgba(0, 0, 0, 0.5)'
              : '0 12px 40px 0 rgba(0, 0, 0, 0.08)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = isDarkMode
              ? '0 8px 32px 0 rgba(0, 0, 0, 0.3)'
              : '0 8px 32px 0 rgba(0, 0, 0, 0.05)'
          }}
        >
          <h2 className="text-2xl font-serif mb-6" style={{ fontFamily: "'Playfair Display', serif", color: textColors.bold }}>
            Spending by Category
          </h2>
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <defs>
                {categorySpending.map((entry, index) => (
                  <linearGradient key={`gradient-${index}`} id={`gradient-${index}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={entry.color} stopOpacity={1} />
                    <stop offset="100%" stopColor={entry.color} stopOpacity={0.7} />
                  </linearGradient>
                ))}
              </defs>
              <Pie
                data={categorySpending}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={false}
                outerRadius={120}
                innerRadius={70}
                paddingAngle={0}
                dataKey="value"
                stroke="none"
                strokeWidth={0}
              >
                {categorySpending.map((entry, index) => (
                  <Cell 
                    key={`cell-${entry.name}-${index}`} 
                    fill={`url(#gradient-${index})`}
                    style={{
                      filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.15))',
                    }}
                  />
                ))}
              </Pie>
              <Tooltip 
                content={<CustomTooltip />}
                cursor={{ fill: 'transparent' }}
              />
              <Legend
                verticalAlign="bottom"
                height={50}
                iconSize={12}
                wrapperStyle={{
                  paddingTop: '20px',
                }}
                formatter={(value, entry: any) => (
                  <span 
                    style={{ 
                      color: isDarkMode ? '#e5e5e5' : '#4a4a4a', 
                      fontSize: '0.875rem',
                      fontWeight: 500,
                      letterSpacing: '0.025em',
                    }}
                  >
                    {value}
                  </span>
                )}
                iconType="circle"
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-2">
            {categorySpending.map((category, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: category.color }}
                  />
                  <span style={{ color: textColors.secondary, fontSize: '0.875rem' }}>
                    {category.name}
                  </span>
                </div>
                <span style={{ color: textColors.bold, fontSize: '0.875rem', fontWeight: 600 }}>
                  ${formatCurrency(category.value)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}

