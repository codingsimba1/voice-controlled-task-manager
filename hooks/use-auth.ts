"use client"

import { useState, useCallback, useEffect } from "react"
import type { User } from "@/lib/types"

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load auth state from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem("auth_token")
    const storedUser = localStorage.getItem("auth_user")

    if (storedToken && storedUser) {
      setToken(storedToken)
      setUser(JSON.parse(storedUser))
    }

    setLoading(false)
  }, [])

  const register = useCallback(async (email: string, password: string, name: string) => {
    setLoading(true)
    setError(null)

    try {
      console.log("[v0] Registering user:", email)
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name }),
      })

      console.log("[v0] Register response status:", response.status)

      const responseText = await response.text()
      console.log("[v0] Response text:", responseText)

      let data
      try {
        data = JSON.parse(responseText)
      } catch (parseError) {
        console.error("[v0] Failed to parse response as JSON:", parseError)
        throw new Error("Server returned an invalid response: " + responseText)
      }

      console.log("[v0] Register response data:", data)

      if (!response.ok) {
        throw new Error(data.error || "Registration failed")
      }

      const { user: newUser, token: newToken } = data

      setUser(newUser)
      setToken(newToken)
      localStorage.setItem("auth_token", newToken)
      localStorage.setItem("auth_user", JSON.stringify(newUser))

      return { user: newUser, token: newToken }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Registration failed"
      console.error("[v0] Registration error:", message)
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true)
    setError(null)

    try {
      console.log("[v0] Logging in user:", email)
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })

      console.log("[v0] Login response status:", response.status)

      const responseText = await response.text()
      console.log("[v0] Response text:", responseText)

      let data
      try {
        data = JSON.parse(responseText)
      } catch (parseError) {
        console.error("[v0] Failed to parse response as JSON:", parseError)
        throw new Error("Server returned an invalid response: " + responseText)
      }

      console.log("[v0] Login response data:", data)

      if (!response.ok) {
        throw new Error(data.error || "Login failed")
      }

      const { user: loggedInUser, token: newToken } = data

      setUser(loggedInUser)
      setToken(newToken)
      localStorage.setItem("auth_token", newToken)
      localStorage.setItem("auth_user", JSON.stringify(loggedInUser))

      return { user: loggedInUser, token: newToken }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Login failed"
      console.error("[v0] Login error:", message)
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    setToken(null)
    localStorage.removeItem("auth_token")
    localStorage.removeItem("auth_user")
  }, [])

  return {
    user,
    token,
    loading,
    error,
    register,
    login,
    logout,
    isAuthenticated: !!user && !!token,
  }
}
