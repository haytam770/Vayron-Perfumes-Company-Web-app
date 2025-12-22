"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SharedAuthLayout } from "@/components/auth/shared-auth-layout"
import { ThemeToggle } from "@/components/theme-toggle"
import { Shield } from "lucide-react"

export default function AdminRegisterPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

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
    setError("")
    
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match")
      return
    }

    const passwordError = validatePassword(formData.password)
    if (passwordError) {
      setError(passwordError)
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
          userType: "admin",
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        // Handle error response
        setError(data.error || "Failed to create admin account. Please try again.")
        setLoading(false)
        return
      }

      // Registration successful
      // Store user info for session
      if (typeof window !== "undefined") {
        localStorage.setItem("userEmail", data.user.email)
        localStorage.setItem("userType", "admin")
        localStorage.setItem("isAuthenticated", "true")
        localStorage.setItem("userId", data.user.id)
      }

      // Redirect to admin dashboard
      router.push("/admin/dashboard")
    } catch (error) {
      console.error("Registration error:", error)
      setError("Network error. Please check your connection and try again.")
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
          Create Admin Account
        </h1>
        <p className="text-gray-700 dark:text-gray-300 text-sm">Register as a system administrator.</p>
        
        <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
          Create an admin account for the system.
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-3 bg-destructive/10 text-destructive text-sm rounded-lg border border-destructive/20">
              {error}
            </div>
          )}

        <div className="space-y-3">
          <Label htmlFor="name" className="text-sm font-bold tracking-widest text-gray-700 dark:text-gray-300 uppercase block">
            Full Name
          </Label>
          <Input
            id="name"
            type="text"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="bg-input border-border"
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
            placeholder="admin@example.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="bg-input border-border"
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
            className="bg-input border-border"
            required
          />
          <p className="text-xs text-gray-600 dark:text-gray-400">
            Must be at least 8 characters with letters and numbers
          </p>
        </div>

        <div className="space-y-3">
          <Label htmlFor="confirmPassword" className="text-sm font-bold tracking-widest text-gray-700 dark:text-gray-300 uppercase block">
            Confirm Password
          </Label>
          <Input
            id="confirmPassword"
            type="password"
            placeholder="••••••••"
            value={formData.confirmPassword}
            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
            className="bg-input border-border"
            required
          />
        </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {loading ? "Creating Account..." : "Create Admin Account"}
          </Button>
        </form>

      <div className="text-center text-sm pt-4 space-y-2">
        <div>
          <span className="text-gray-700 dark:text-gray-300">Already have an admin account? </span>
          <Link href="/login/admin" className="text-amber-600 dark:text-amber-400 hover:text-amber-500 dark:hover:text-amber-300 font-bold hover:underline">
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

