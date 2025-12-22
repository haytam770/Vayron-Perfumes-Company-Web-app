"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SharedAuthLayout } from "@/components/auth/shared-auth-layout"
import { ThemeToggle } from "@/components/theme-toggle"
import { User, Briefcase } from "lucide-react"

export default function VegisterPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  // Initialize userType from URL immediately to avoid showing selection screen
  const initialType = searchParams.get("type") as "job-seeker" | "recruiter" | null
  const [userType, setUserType] = useState<"job-seeker" | "recruiter" | null>(
    initialType && (initialType === "job-seeker" || initialType === "recruiter") ? initialType : null
  )
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const type = searchParams.get("type") as "job-seeker" | "recruiter" | null
    if (type && (type === "job-seeker" || type === "recruiter")) {
      setUserType(type)
    }
  }, [searchParams])

  const validatePassword = (password: string): string | null => {
    if (password.length < 8) {
      return "Password must be at least 8 characters long"
    }
    if (!/[a-zA-Z]/.test(password)) {
      return "Password must contain at least one letter"
    }
    if (!/[0-9]/.test(password)) {
      return "Password must contain at least one number"
    }
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match")
      return
    }

    const passwordError = validatePassword(formData.password)
    if (passwordError) {
      alert(passwordError)
      return
    }

    if (!userType) {
      alert("Please select a user type")
      return
    }

    setLoading(true)

    try {
      // Send registration request to API
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          name: formData.name,
          userType: userType,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        // Handle error response
        alert(data.error || "Failed to create account. Please try again.")
        setLoading(false)
        return
      }

      // Registration successful
      // Store user info for session (you may want to implement proper session management later)
      if (typeof window !== "undefined") {
        localStorage.setItem("userEmail", data.user.email)
        localStorage.setItem("userType", userType)
        localStorage.setItem("isAuthenticated", "true")
        localStorage.setItem("userId", data.user.id)
      }

      // Redirect based on user type
      if (userType === "job-seeker") {
        router.push("/dashboard")
      } else if (userType === "recruiter") {
        router.push("/recruiter/dashboard")
      } else {
        router.push("/dashboard")
      }
    } catch (error) {
      console.error("Registration error:", error)
      alert("Network error. Please check your connection and try again.")
      setLoading(false)
    }
  }

  if (!userType) {
    return (
      <SharedAuthLayout>
            {/* Logo */}
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-lg bg-gray-900/90 dark:bg-gray-100/90 backdrop-blur-sm border border-gray-800/50 dark:border-gray-700/50 flex items-center justify-center text-white dark:text-gray-900 font-bold">
                V
              </div>
              <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">VAYRON</span>
            </div>

            <div>
              <h1 
                className="text-3xl font-serif mb-2 text-gray-900 dark:text-gray-100" 
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                Choose Your Path
              </h1>
              <p className="text-gray-700 dark:text-gray-300 text-sm">Select how you want to join VAYRON</p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <button
                onClick={() => setUserType("job-seeker")}
                className="p-6 border border-gray-200 dark:border-gray-700 rounded-md hover:border-amber-400 dark:hover:border-amber-500 hover:bg-amber-50/50 dark:hover:bg-amber-900/20 transition-all text-left group bg-white dark:bg-gray-800"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <User className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">Job Seeker</h3>
                    <p className="text-xs text-gray-700 dark:text-gray-300">Find your next opportunity</p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => setUserType("recruiter")}
                className="p-6 border border-gray-200 dark:border-gray-700 rounded-md hover:border-amber-400 dark:hover:border-amber-500 hover:bg-amber-50/50 dark:hover:bg-amber-900/20 transition-all text-left group bg-white dark:bg-gray-800"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Briefcase className="w-6 h-6 text-accent" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">Recruiter</h3>
                    <p className="text-xs text-gray-700 dark:text-gray-300">Hire top talent</p>
                  </div>
                </div>
              </button>
            </div>

            <div className="text-center text-sm pt-4 space-y-2">
              <div>
                <span className="text-gray-700 dark:text-gray-300">Already have an account? </span>
                <Link href="/login" className="text-amber-600 dark:text-amber-400 hover:text-amber-500 dark:hover:text-amber-300 font-bold hover:underline">
                  Sign in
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
              Create Your Account
            </h1>
            <p className="text-gray-700 dark:text-gray-300 text-sm">Begin your journey with Vayron.</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-3">
              <Label htmlFor="name" className="text-sm font-bold tracking-widest text-gray-700 dark:text-gray-300 uppercase block">
                Full Name
              </Label>
              <Input
                id="name"
                placeholder="John Doe"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-slate-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 rounded-lg p-3 focus:!outline-none focus:!ring-1 focus:!ring-amber-400 dark:focus:!ring-amber-500 focus:!border-amber-400 dark:focus:!border-amber-500 transition-colors h-12 px-4 py-3"
                required
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="email" className="text-sm font-bold tracking-widest text-gray-700 dark:text-gray-300 uppercase block">
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-slate-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 rounded-lg p-3 focus:!outline-none focus:!ring-1 focus:!ring-amber-400 dark:focus:!ring-amber-500 focus:!border-amber-400 dark:focus:!border-amber-500 transition-colors h-12 px-4 py-3"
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
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-slate-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 rounded-lg p-3 focus:!outline-none focus:!ring-1 focus:!ring-amber-400 dark:focus:!ring-amber-500 focus:!border-amber-400 dark:focus:!border-amber-500 transition-colors h-12 px-4 py-3"
                required
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="confirm-password" className="text-sm font-bold tracking-widest text-gray-700 dark:text-gray-300 uppercase block">
                Confirm Password
              </Label>
              <Input
                id="confirm-password"
                type="password"
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-slate-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 rounded-lg p-3 focus:!outline-none focus:!ring-1 focus:!ring-amber-400 dark:focus:!ring-amber-500 focus:!border-amber-400 dark:focus:!border-amber-500 transition-colors h-12 px-4 py-3"
                required
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-amber-200 to-yellow-500 hover:brightness-110 text-black font-bold rounded-lg py-6 text-base shadow-lg hover:shadow-xl transition-all"
            >
              {loading ? "Creating account..." : "Create Account"}
            </Button>
          </form>

          <div className="text-center text-sm pt-4 space-y-3">
            <div>
              <span className="text-gray-700 dark:text-gray-300">Already have an account? </span>
              <Link 
                href={userType === "job-seeker" ? "/login/job-seeker" : userType === "recruiter" ? "/login/employer" : "/login"} 
                className="text-amber-600 dark:text-amber-400 hover:text-amber-500 dark:hover:text-amber-300 font-bold hover:underline"
              >
                Sign in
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
