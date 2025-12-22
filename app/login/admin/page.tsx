"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ThemeToggle } from "@/components/theme-toggle"
import { storeUserInstance } from "@/lib/client/user-instance"
import { createUser } from "@/lib/domain/user"

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      // Use the same login API as other users
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Invalid email or password. Please check your credentials.")
        setLoading(false)
        return
      }

      // Verify the user is an admin
      if (data.user.role !== "ADMIN") {
        setError("This account is not an administrator. Please use the correct login page.")
        setLoading(false)
        return
      }

      // Create AdminUser class instance using Inheritance Pattern
      const userInstance = createUser({
        email: data.user.email,
        name: data.user.name,
        userType: data.user.role,
        registeredDate: data.user.registeredDate,
      })

      // Store class instance data in localStorage
      storeUserInstance(userInstance, data.user.id)
      console.log("✅ Admin login successful - Created AdminUser class instance")
      console.log("✅ Admin capabilities:", userInstance.getCapabilities())

      // Redirect to admin dashboard
      router.push("/admin/dashboard")
    } catch (err) {
      console.error("Login error:", err)
      setError("Network error. Please check your connection and try again.")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4 relative">
      {/* Dark Mode Toggle */}
      <div className="fixed top-6 right-6 z-50">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <div className="w-12 h-12 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold">
              V
            </div>
          </div>
          <h1 className="text-2xl font-bold">Admin Login</h1>
          <p className="text-sm text-muted-foreground">Sign in to your admin account</p>
        </div>

        <Card className="border-2 border-border/50 bg-card/95 backdrop-blur-sm p-6 shadow-lg animate-fade-in">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-destructive/10 text-destructive text-sm rounded-lg border border-destructive/20">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your admin email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-input border-border"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-input border-border"
                required
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
        </Card>

        <div className="text-center text-sm space-y-2">
          <div>
            <p className="text-muted-foreground mb-2">
              Don't have an admin account?{" "}
              <Link href="/register/admin" className="text-primary hover:underline font-medium">
                Create one
              </Link>
            </p>
          </div>
          <div>
            <Link href="/" className="text-muted-foreground hover:text-foreground font-medium hover:underline inline-flex items-center gap-1">
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

