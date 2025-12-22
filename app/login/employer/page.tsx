"use client"

import { AnimatedLogin } from "@/components/login/animated-login"

export default function EmployerLoginPage() {
  return <AnimatedLogin userType="recruiter" />
}

// Keep old implementation for reference
function OldEmployerLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    if (typeof window !== "undefined") {
      const registeredUsers = JSON.parse(localStorage.getItem("registeredUsers") || "[]")
      const normalizedEmail = email.trim().toLowerCase()
      
      const user = registeredUsers.find(
        (u: any) => u.email.trim().toLowerCase() === normalizedEmail && u.userType === "recruiter"
      )

      if (user && user.password === password) {
        localStorage.setItem("userEmail", normalizedEmail)
        localStorage.setItem("userType", "recruiter")
        localStorage.setItem("isAuthenticated", "true")
        router.push("/recruiter/dashboard")
      } else {
        setError("Invalid email or password. Please check your credentials.")
        setLoading(false)
      }
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <div className="w-12 h-12 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold">
              V
            </div>
          </div>
          <h1 className="text-2xl font-bold">Recruiter Login</h1>
          <p className="text-sm text-muted-foreground">Sign in to your account</p>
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
                placeholder="you@example.com"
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
            <span className="text-muted-foreground">Don't have an account? </span>
            <Link href="/register?type=recruiter" className="text-accent font-medium hover:underline">
              Sign up here
            </Link>
          </div>
          <div>
            <Link href="/login" className="text-muted-foreground hover:text-foreground">
              ← Back to login selection
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

