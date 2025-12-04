import { type NextRequest, NextResponse } from "next/server"
import { createToken, hashPassword } from "@/lib/auth"
import { db } from "@/lib/db"
import { randomBytes } from "node:crypto"

function generateId(): string {
  return randomBytes(16).toString("hex")
}

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] Register endpoint called")

    let body
    try {
      body = await request.json()
      console.log("[v0] Request body parsed successfully")
    } catch (parseError) {
      console.error("[v0] JSON parse error:", parseError)
      return NextResponse.json({ error: "Invalid JSON in request body" }, { status: 400 })
    }

    const { email, password, name } = body
    console.log("[v0] Register request:", { email, name })

    if (!email || !password || !name) {
      console.log("[v0] Missing required fields")
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    console.log("[v0] Checking if user exists...")
    const existingUser = await db.getUserByEmail(email)
    if (existingUser) {
      console.log("[v0] User already exists:", email)
      return NextResponse.json({ error: "User already exists" }, { status: 409 })
    }

    console.log("[v0] User does not exist, creating new user...")
    const userId = generateId()
    console.log("[v0] Generated user ID:", userId)

    const hashedPassword = hashPassword(password)
    console.log("[v0] Password hashed successfully")

    const user = await db.createUser({
      id: userId,
      email,
      name,
      password: hashedPassword,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    console.log("[v0] User created successfully:", user.id)

    const token = createToken(userId, email)
    console.log("[v0] Token created successfully")

    return NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          createdAt: user.createdAt,
        },
        token,
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("[v0] Registration error:", error)
    console.error("[v0] Error type:", error instanceof Error ? error.constructor.name : typeof error)
    console.error("[v0] Error message:", error instanceof Error ? error.message : String(error))
    console.error("[v0] Error stack:", error instanceof Error ? error.stack : "No stack trace")

    return NextResponse.json(
      {
        error: "Registration failed",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    )
  }
}
