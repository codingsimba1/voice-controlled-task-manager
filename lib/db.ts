// Database operations using Neon Serverless PostgreSQL
import { neon } from "@neondatabase/serverless"
import type { Task, Project, User, VoiceCommand } from "./types"

// Get database connection
function getDb() {
  // Check multiple possible env var names
  const databaseUrl = process.env.DATABASE_URL || 
                      process.env.POSTGRES_URL || 
                      process.env.PRODUCTION_DATABASE_URL
  if (!databaseUrl) {
    throw new Error("Database URL environment variable is not set. Expected DATABASE_URL, POSTGRES_URL, or PRODUCTION_DATABASE_URL")
  }
  return neon(databaseUrl)
}

// Initialize database tables
async function initializeDatabase(): Promise<void> {
  try {
    const sql = getDb()

    // Create users table
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(36) PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `

    // Create projects table
    await sql`
      CREATE TABLE IF NOT EXISTS projects (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        color VARCHAR(20) DEFAULT '#8B5CF6',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `

    // Create tasks table
    await sql`
      CREATE TABLE IF NOT EXISTS tasks (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        project_id VARCHAR(36) NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        status VARCHAR(20) DEFAULT 'todo',
        priority VARCHAR(20) DEFAULT 'medium',
        due_date TIMESTAMP WITH TIME ZONE,
        completed_at TIMESTAMP WITH TIME ZONE,
        tags TEXT[] DEFAULT '{}',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `

    // Create voice_commands table
    await sql`
      CREATE TABLE IF NOT EXISTS voice_commands (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        transcript TEXT NOT NULL,
        intent VARCHAR(50),
        success BOOLEAN DEFAULT false,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `

    console.log("[DB] Database tables initialized")
  } catch (error) {
    console.error("[DB] Error initializing database:", error)
    throw error
  }
}

// Ensure database is initialized
let initialized = false
async function ensureInitialized(): Promise<void> {
  if (!initialized) {
    await initializeDatabase()
    initialized = true
  }
}

// Helper to convert row to User
function rowToUser(row: any): User {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    password: row.password_hash,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  }
}

// Helper to convert row to Project
function rowToProject(row: any): Project {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    color: row.color,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  }
}

// Helper to convert row to Task
function rowToTask(row: any): Task {
  return {
    id: row.id,
    userId: row.user_id,
    projectId: row.project_id,
    title: row.title,
    description: row.description || undefined,
    status: row.status,
    priority: row.priority,
    dueDate: row.due_date ? new Date(row.due_date) : undefined,
    completedAt: row.completed_at ? new Date(row.completed_at) : undefined,
    tags: row.tags || [],
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  }
}

export const db = {
  // User operations
  async getUserById(id: string): Promise<User | null> {
    await ensureInitialized()
    const sql = getDb()
    const result = await sql`SELECT * FROM users WHERE id = ${id}`
    return result[0] ? rowToUser(result[0]) : null
  },

  async getUserByEmail(email: string): Promise<User | null> {
    await ensureInitialized()
    const sql = getDb()
    const result = await sql`SELECT * FROM users WHERE email = ${email}`
    return result[0] ? rowToUser(result[0]) : null
  },

  async createUser(user: User): Promise<User> {
    await ensureInitialized()
    const sql = getDb()
    await sql`
      INSERT INTO users (id, email, name, password_hash, created_at, updated_at)
      VALUES (${user.id}, ${user.email}, ${user.name}, ${user.password}, ${user.createdAt.toISOString()}, ${user.updatedAt.toISOString()})
    `
    return user
  },

  // Project operations
  async getUserProjects(userId: string): Promise<Project[]> {
    await ensureInitialized()
    const sql = getDb()
    const result = await sql`SELECT * FROM projects WHERE user_id = ${userId} ORDER BY created_at DESC`
    return result.map(rowToProject)
  },

  async createProject(project: Project): Promise<Project> {
    await ensureInitialized()
    const sql = getDb()
    await sql`
      INSERT INTO projects (id, user_id, name, color, created_at, updated_at)
      VALUES (${project.id}, ${project.userId}, ${project.name}, ${project.color}, ${project.createdAt.toISOString()}, ${project.updatedAt.toISOString()})
    `
    return project
  },

  async updateProject(id: string, updates: Partial<Project>): Promise<Project | null> {
    await ensureInitialized()
    const sql = getDb()
    const existing = await sql`SELECT * FROM projects WHERE id = ${id}`
    if (!existing[0]) return null

    const current = rowToProject(existing[0])
    const updated = { ...current, ...updates, updatedAt: new Date() }

    await sql`
      UPDATE projects
      SET name = ${updated.name}, color = ${updated.color}, updated_at = ${updated.updatedAt.toISOString()}
      WHERE id = ${id}
    `
    return updated
  },

  async deleteProject(id: string): Promise<boolean> {
    await ensureInitialized()
    const sql = getDb()
    const result = await sql`DELETE FROM projects WHERE id = ${id} RETURNING id`
    return result.length > 0
  },

  // Task operations
  async getUserTasks(userId: string): Promise<Task[]> {
    await ensureInitialized()
    const sql = getDb()
    const result = await sql`SELECT * FROM tasks WHERE user_id = ${userId} ORDER BY created_at DESC`
    return result.map(rowToTask)
  },

  async getProjectTasks(projectId: string): Promise<Task[]> {
    await ensureInitialized()
    const sql = getDb()
    const result = await sql`SELECT * FROM tasks WHERE project_id = ${projectId} ORDER BY created_at DESC`
    return result.map(rowToTask)
  },

  async createTask(task: Task): Promise<Task> {
    await ensureInitialized()
    const sql = getDb()
    await sql`
      INSERT INTO tasks (id, user_id, project_id, title, description, status, priority, due_date, completed_at, tags, created_at, updated_at)
      VALUES (
        ${task.id},
        ${task.userId},
        ${task.projectId},
        ${task.title},
        ${task.description || null},
        ${task.status},
        ${task.priority},
        ${task.dueDate?.toISOString() || null},
        ${task.completedAt?.toISOString() || null},
        ${task.tags || []},
        ${task.createdAt.toISOString()},
        ${task.updatedAt.toISOString()}
      )
    `
    return task
  },

  async updateTask(id: string, updates: Partial<Task>): Promise<Task | null> {
    await ensureInitialized()
    const sql = getDb()
    const existing = await sql`SELECT * FROM tasks WHERE id = ${id}`
    if (!existing[0]) return null

    const current = rowToTask(existing[0])
    const updated = { ...current, ...updates, updatedAt: new Date() }

    await sql`
      UPDATE tasks
      SET 
        title = ${updated.title},
        description = ${updated.description || null},
        status = ${updated.status},
        priority = ${updated.priority},
        due_date = ${updated.dueDate?.toISOString() || null},
        completed_at = ${updated.completedAt?.toISOString() || null},
        tags = ${updated.tags || []},
        updated_at = ${updated.updatedAt.toISOString()}
      WHERE id = ${id}
    `
    return updated
  },

  async deleteTask(id: string): Promise<boolean> {
    await ensureInitialized()
    const sql = getDb()
    const result = await sql`DELETE FROM tasks WHERE id = ${id} RETURNING id`
    return result.length > 0
  },

  // Voice command operations (for analytics)
  async logVoiceCommand(command: VoiceCommand): Promise<VoiceCommand> {
    await ensureInitialized()
    const sql = getDb()
    await sql`
      INSERT INTO voice_commands (id, user_id, transcript, intent, success, created_at)
      VALUES (${command.id}, ${command.userId}, ${command.command}, ${command.intent}, ${command.success}, ${command.createdAt.toISOString()})
    `
    return command
  },

  async getUserVoiceCommands(userId: string): Promise<VoiceCommand[]> {
    await ensureInitialized()
    const sql = getDb()
    const result = await sql`SELECT * FROM voice_commands WHERE user_id = ${userId} ORDER BY created_at DESC LIMIT 100`
    return result.map((row: any) => ({
      id: row.id,
      userId: row.user_id,
      command: row.transcript,
      intent: row.intent,
      entities: {},
      result: "",
      success: row.success,
      createdAt: new Date(row.created_at),
    }))
  },
}
