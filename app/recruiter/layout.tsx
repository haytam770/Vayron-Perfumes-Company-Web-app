"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { RecruiterSidebar } from "@/components/dashboard/recruiter-sidebar"
import { ThemeToggle } from "@/components/theme-toggle"
import { Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Toaster } from "@/components/ui/toaster"
import { getUserInstance, isUserType } from "@/lib/client/user-instance"

export default function RecruiterLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [isCheckingAuth, setIsCheckingAuth] = useState(true)

  useEffect(() => {
    if (typeof window !== "undefined") {
      // Wait a bit for localStorage to be fully populated after redirect
      const checkAuth = () => {
        // Use class instance to verify user type (Inheritance Pattern)
        const userInstance = getUserInstance()
        const isAuthenticated = localStorage.getItem("isAuthenticated")
        const userEmail = localStorage.getItem("userEmail")
        const storedUserType = localStorage.getItem("userType")
        
        // Debug logging
        console.log("🔍 Recruiter Layout Auth Check:")
        console.log("  - Current User Instance:", userInstance)
        console.log("  - User Instance Type:", userInstance ? userInstance.userType : "null")
        console.log("  - isAuthenticated:", isAuthenticated)
        console.log("  - userEmail:", userEmail)
        console.log("  - storedUserType:", storedUserType)
        console.log("  - isUserType('RECRUITER'):", isUserType("RECRUITER"))
        
        // More forgiving check: Only redirect if we're CERTAIN user is not authenticated
        if (!isAuthenticated && !userEmail && !userInstance) {
          console.log("❌ Layout blocked access. Reason: No auth data found")
          console.log("❌ Layout blocked access. User Role: null")
          if (!window.location.pathname.includes("/login")) {
            router.push("/login/employer")
          }
        } else if (userInstance) {
          // Check exact role match - must be 'RECRUITER' (all caps)
          const userRole: string = userInstance.userType
          console.log("🔍 Checking user role:", userRole, "against 'RECRUITER'")
          
          if (userRole !== "RECRUITER") {
            console.log("❌ Layout blocked access. User Role:", userRole)
            console.log("❌ Expected: RECRUITER, Got:", userRole)
            if (!window.location.pathname.includes("/login")) {
              router.push("/login/employer")
            }
          } else {
            console.log("✅ Auth check passed - User is RECRUITER, allowing access")
          }
        } else {
          // If we have auth data but no instance yet, allow access (it's still loading)
          console.log("⏳ Auth data exists but instance not ready yet, allowing access")
        }
        setIsCheckingAuth(false)
      }

      // Increased delay to ensure localStorage is fully populated after redirect
      const timeoutId = setTimeout(checkAuth, 500) // Increased to 500ms
      
      return () => clearTimeout(timeoutId)
    } else {
      setIsCheckingAuth(false)
    }
  }, [router])

  // Show loading state while checking authentication - CRITICAL: Don't redirect while loading
  if (isCheckingAuth) {
    console.log("⏳ Layout is checking auth, showing loading screen (NO REDIRECT)")
    return (
      <div className="min-h-screen luxury-perfume-bg text-foreground flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen luxury-perfume-bg text-foreground relative">
      {/* Dark Mode Toggle */}
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>
      
      {/* Content Layer */}
      <div className="relative z-10 flex w-full">
        <RecruiterSidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
        <main 
          className="flex-1 pt-20 lg:pt-8 min-w-0 transition-all duration-300"
          style={{
            marginLeft: sidebarOpen ? '256px' : '0',
          }}
        >
          <div className="max-w-7xl mx-auto px-4 lg:px-8">
            {children}
          </div>
        </main>
      </div>
      <Toaster />
    </div>
  )
}
