import { createHmac } from "crypto"

export function createToken(userId: string, email: string): string {
  const secret = process.env.JWT_SECRET || "your-secret-key-change-in-production"
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url")
  const payload = Buffer.from(
    JSON.stringify({
      userId,
      email,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60, // 7 days
    }),
  ).toString("base64url")

  const signature = createHmac("sha256", secret).update(`${header}.${payload}`).digest("base64url")
  return `${header}.${payload}.${signature}`
}

export function verifyToken(token: string): { userId: string; email: string } | null {
  try {
    const secret = process.env.JWT_SECRET || "your-secret-key-change-in-production"
    const [header, payload, signature] = token.split(".")

    if (!header || !payload || !signature) {
      return null
    }

    const expectedSignature = createHmac("sha256", secret).update(`${header}.${payload}`).digest("base64url")

    if (signature !== expectedSignature) {
      return null
    }

    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString())

    if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) {
      return null
    }

    return { userId: decoded.userId, email: decoded.email }
  } catch (error) {
    console.error("[v0] Token verification error:", error)
    return null
  }
}

export function hashPassword(password: string): string {
  // Simple hash for demo - use bcrypt in production
  return createHmac("sha256", "password-salt").update(password).digest("hex")
}

export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash
}
