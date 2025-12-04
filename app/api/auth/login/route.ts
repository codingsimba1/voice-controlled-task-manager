import { type NextRequest, NextResponse } from "next/server"
import { createToken, verifyPassword } from "@/lib/auth"
import { db } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] Login endpoint called")

    let body
    try {
      body = await request.json()
      console.log("[v0] Request body parsed successfully")
    } catch (parseError) {
      console.error("[v0] JSON parse error:", parseError)
      return NextResponse.json({ error: "Invalid JSON in request body" }, { status: 400 })
    }

    const { email, password } = body
    console.log("[v0] Login request for:", email)

    if (!email || !password) {
      console.log("[v0] Missing email or password")
      return NextResponse.json({ error: "Missing email or password" }, { status: 400 })
    }

    console.log("[v0] Looking up user by email...")
    const user = await db.getUserByEmail(email)
    console.log("[v0] User found:", !!user)

    if (!user) {
      console.log("[v0] User not found:", email)
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    console.log("[v0] Verifying password...")
    const passwordValid = verifyPassword(password, user.password)
    console.log("[v0] Password valid:", passwordValid)

    if (!passwordValid) {
      console.log("[v0] Invalid password for user:", email)
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
    }

    console.log("[v0] Creating token...")
    const token = createToken(user.id, user.email)
    console.log("[v0] Token created successfully")

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
      },
      token,
    })
  } catch (error) {
    console.error("[v0] Login error:", error)
    console.error("[v0] Error type:", error instanceof Error ? error.constructor.name : typeof error)
    console.error("[v0] Error message:", error instanceof Error ? error.message : String(error))
    console.error("[v0] Error stack:", error instanceof Error ? error.stack : "No stack trace")

    return NextResponse.json(
      {
        error: "Login failed",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
