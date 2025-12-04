import { type NextRequest, NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"
import { db } from "@/lib/db"
import { v4 as uuidv4 } from "uuid"
import type { Task } from "@/lib/types"

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const payload = await verifyToken(token)
    if (!payload) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const tasks = await db.getUserTasks(payload.userId)
    return NextResponse.json(tasks)
  } catch (error) {
    console.error("[v0] Get tasks error:", error)
    return NextResponse.json({ error: "Failed to fetch tasks" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "")
    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const payload = await verifyToken(token)
    if (!payload) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const { title, description, projectId, priority = "medium", dueDate, tags = [] } = await request.json()

    if (!title || !projectId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const task: Task = {
      id: uuidv4(),
      userId: payload.userId,
      projectId,
      title,
      description,
      status: "todo",
      priority,
      dueDate: dueDate ? new Date(dueDate) : undefined,
      tags,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const createdTask = await db.createTask(task)
    return NextResponse.json(createdTask, { status: 201 })
  } catch (error) {
    console.error("[v0] Create task error:", error)
    return NextResponse.json({ error: "Failed to create task" }, { status: 500 })
  }
}
