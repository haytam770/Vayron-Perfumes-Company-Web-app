"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { SharedAuthLayout } from "@/components/auth/shared-auth-layout"
import { storeUserInstance } from "@/lib/client/user-instance"
import { createUser } from "@/lib/domain/user"

interface AnimatedLoginProps {
  userType?: "job-seeker" | "employer" | "recruiter"
}

export function AnimatedLogin({ userType = "job-seeker" }: AnimatedLoginProps) {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    const normalizedEmail = email.trim().toLowerCase()
    const normalizedPassword = password.trim()
    const normalizedUserType = userType === "employer" ? "recruiter" : userType

    console.log("Submitting to API...", { email: normalizedEmail, userType: normalizedUserType })

    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      setError("Please enter a valid email address")
      setLoading(false)
      return
    }

    if (!normalizedPassword) {
      setError("Please enter your password")
      setLoading(false)
      return
    }

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalizedEmail, password: normalizedPassword }),
      })

      const data = await response.json().catch(() => ({}))

      console.log("📥 Login API Response:", data)
      console.log("📥 Response Status:", response.status)
      console.log("📥 Response OK:", response.ok)

      if (!response.ok) {
        console.error("❌ Login failed:", data?.error)
        console.error("❌ Response status:", response.status)
        console.error("❌ Full response data:", data)
        
        // Better error messages based on status code
        let errorMessage = "Invalid email or password."
        if (response.status === 404) {
          errorMessage = "No account found with this email. Please check your email or sign up."
        } else if (response.status === 401) {
          errorMessage = "Invalid password. Please check your password and try again."
        } else if (data?.error) {
          errorMessage = data.error
        }
        
        setError(errorMessage)
        setLoading(false)
        return
      }

      // Validate user role matches the login page type
      const expectedRole = normalizedUserType === "job-seeker" ? "JOB_SEEKER" : "RECRUITER"
      const userRole = data.user?.role?.toUpperCase()
      
      console.log("🔍 Role validation:")
      console.log("  - Expected Role:", expectedRole)
      console.log("  - User Role from API:", data.user?.role)
      console.log("  - User Role (uppercase):", userRole)
      console.log("  - User Type:", normalizedUserType)
      console.log("  - Full user data:", data.user)
      
      if (userRole !== expectedRole) {
        if (normalizedUserType === "job-seeker") {
          setError("This account is not a job seeker account. Please use the recruiter login page.")
        } else {
          setError("This account is not a recruiter account. Please use the job seeker login page.")
        }
        setLoading(false)
        return
      }

      // Create user class instance using Inheritance Pattern
      console.log("🔧 Creating user instance with data:", {
        email: data.user.email,
        name: data.user.name,
        userType: data.user.role,
        registeredDate: data.user.registeredDate,
      })
      
      const userInstance = createUser({
        email: data.user.email,
        name: data.user.name,
        userType: data.user.role,
        registeredDate: data.user.registeredDate,
      })

      console.log("✅ User instance created:")
      console.log("  - Instance type:", userInstance.userType)
      console.log("  - Instance email:", userInstance.email)
      console.log("  - Instance name:", userInstance.name)
      console.log("  - Capabilities:", userInstance.getCapabilities())

      // Store class instance data in localStorage (standardized key: 'userInstance')
      storeUserInstance(userInstance, data.user.id)
      console.log("✅ Stored user instance in localStorage")
      console.log("✅ Login successful - Created", userInstance.userType, "class instance")
      
      // Clean Redirect: Simple delay then redirect (like Admin role)
      // Wait for browser password dialog if it appears, then redirect
      setTimeout(() => {
        const userType = userInstance.userType
        const normalizedType = userType.toUpperCase()
        console.log("🔀 Redirecting based on userType:", userType, "(normalized:", normalizedType, ")")
        
          // Clean Redirect Path: Ensure Job Seeker goes to /dashboard
          if (normalizedType === "JOB_SEEKER") {
            console.log("✅ Job Seeker detected - Redirecting to /dashboard")
            window.location.href = "/dashboard"
          } else if (normalizedType === "RECRUITER") {
            console.log("✅ Recruiter detected - Redirecting to /recruiter/dashboard")
            window.location.href = "/recruiter/dashboard"
          } else if (normalizedType === "ADMIN") {
            console.log("✅ Admin detected - Redirecting to /admin/dashboard")
            window.location.href = "/admin/dashboard"
          } else {
            console.log("⚠️ Unknown user type, defaulting to /dashboard")
            window.location.href = "/dashboard"
          }
      }, 1000) // 1 second delay for browser dialog
    } catch (err) {
      console.error("Login error:", err)
      setError("An error occurred during login. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <SharedAuthLayout>
      {/* Logo */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-lg bg-gray-900/90 dark:bg-gray-100/90 backdrop-blur-sm border border-gray-800/50 dark:border-gray-700/50 flex items-center justify-center text-white dark:text-gray-900 font-bold">
          V
        </div>
        <span className="text-2xl font-bold text-slate-900 dark:text-gray-100">VAYRON</span>
      </div>

      {/* Title */}
      <div>
        <h1 
          className="text-3xl font-serif mb-2 text-slate-900 dark:text-gray-100" 
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          Welcome Back
        </h1>
        <p className="text-gray-700 dark:text-gray-300 text-sm">
          {userType === "job-seeker" ? "Sign in to find opportunities" : "Sign in to manage your recruitment"}
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 text-sm rounded-lg border border-red-200 dark:border-red-800">
            {error}
          </div>
        )}

        <div className="space-y-3">
          <Label htmlFor="email" className="text-sm font-bold tracking-widest text-gray-700 dark:text-gray-300 uppercase block">
            Email Address
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 rounded-lg p-3 focus:!outline-none focus:!ring-1 focus:!ring-amber-400 dark:focus:!ring-amber-500 focus:!border-amber-400 dark:focus:!border-amber-500 transition-colors h-12 px-4 py-3"
            required
          />
        </div>

        <div className="space-y-3">
          <Label htmlFor="password" className="text-sm font-bold tracking-widest text-gray-700 dark:text-gray-300 uppercase block">
            Password
          </Label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 rounded-lg p-3 focus:!outline-none focus:!ring-1 focus:!ring-amber-400 dark:focus:!ring-amber-500 focus:!border-amber-400 dark:focus:!border-amber-500 transition-colors h-12 px-4 py-3"
            required
          />
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-amber-200 to-yellow-500 dark:from-amber-500 dark:to-yellow-400 hover:brightness-110 text-black dark:text-white font-bold rounded-lg py-6 text-base shadow-lg hover:shadow-xl transition-all"
        >
          {loading ? "Signing in..." : "Sign In"}
        </Button>
      </form>

      {/* Footer Links */}
      <div className="text-center text-sm pt-4 space-y-3">
        <div>
          <span className="text-gray-700 dark:text-gray-300">Don't have an account? </span>
          <Link href={`/register?type=${userType}`} className="text-amber-600 dark:text-amber-400 hover:text-amber-500 dark:hover:text-amber-300 font-bold hover:underline">
            Sign up here
          </Link>
        </div>
        <div>
          <Link 
            href="/" 
            className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 font-medium hover:underline inline-flex items-center gap-1"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </SharedAuthLayout>
  )
}


