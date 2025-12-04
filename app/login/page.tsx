"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { AuthForm } from "@/components/auth-form"

export default function LoginPage() {
  const router = useRouter()
  const { isAuthenticated, loading } = useAuth()
  const [authMode, setAuthMode] = useState<"login" | "register">("login")

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.replace("/dashboard")
    }
  }, [isAuthenticated, loading, router])

  if (loading || isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  const handleSuccess = () => {
    router.replace("/dashboard")
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 to-accent/10 p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Voice Task Manager</h1>
          <p className="text-muted-foreground">Manage your tasks with voice commands and keyboard shortcuts</p>
        </div>

        <AuthForm mode={authMode} onSuccess={handleSuccess} onModeChange={setAuthMode} />

        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-2">
            {authMode === "login" ? "Don't have an account?" : "Already have an account?"}
          </p>
          <button
            onClick={() => setAuthMode(authMode === "login" ? "register" : "login")}
            className="text-primary hover:underline font-medium text-sm"
          >
            {authMode === "login" ? "Create one" : "Sign in"}
          </button>
        </div>
      </div>
    </div>
  )
}
