// Database initialization and queries
// This is a mock implementation - in production, use Supabase or similar

import type { Task, Project, User, VoiceCommand, Notification } from "./types"
import { hashPassword } from "./auth"
import { promises as fs } from "fs"
import { join } from "path"

// Mock in-memory storage for demo purposes
const users: Map<string, User> = new Map()
const usersByEmail: Map<string, User> = new Map()
const projects: Map<string, Project> = new Map()
const tasks: Map<string, Task> = new Map()
const voiceCommands: Map<string, VoiceCommand> = new Map()
const notifications: Map<string, Notification> = new Map()

// Data directory for persistence
const DATA_DIR = join(process.cwd(), ".data")
const DATA_FILE = join(DATA_DIR, "db.json")

// Helper to convert Map to object for JSON serialization
function mapToObject<T>(map: Map<string, T>): Record<string, T> {
  const obj: Record<string, T> = {}
  map.forEach((value, key) => {
    obj[key] = value
  })
  return obj
}

// Helper to convert object to Map
function objectToMap<T>(obj: Record<string, T>): Map<string, T> {
  const map = new Map<string, T>()
  Object.entries(obj).forEach(([key, value]) => {
    map.set(key, value)
  })
  return map
}

// Save data to file
async function saveData(): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true })
    const data = {
      users: mapToObject(users),
      usersByEmail: mapToObject(usersByEmail),
      projects: mapToObject(projects),
      tasks: mapToObject(tasks),
      voiceCommands: mapToObject(voiceCommands),
      notifications: mapToObject(notifications),
    }
    await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2))
    console.log("[DB] Data saved to disk")
  } catch (error) {
    console.error("[DB] Error saving data:", error)
  }
}

// Load data from file
async function loadData(): Promise<void> {
  try {
    const fileContent = await fs.readFile(DATA_FILE, "utf-8")
    const data = JSON.parse(fileContent)

    // Clear existing data
    users.clear()
    usersByEmail.clear()
    projects.clear()
    tasks.clear()
    voiceCommands.clear()
    notifications.clear()

    // Load data into Maps with date conversion
    if (data.users) {
      Object.entries(data.users).forEach(([key, value]) => {
        const user = value as User
        // Convert date strings back to Date objects
        if (user.createdAt) user.createdAt = new Date(user.createdAt)
        if (user.updatedAt) user.updatedAt = new Date(user.updatedAt)
        users.set(key, user)
      })
    }
    if (data.usersByEmail) {
      Object.entries(data.usersByEmail).forEach(([key, value]) => {
        const user = value as User
        // Convert date strings back to Date objects
        if (user.createdAt) user.createdAt = new Date(user.createdAt)
        if (user.updatedAt) user.updatedAt = new Date(user.updatedAt)
        usersByEmail.set(key, user)
      })
    }
    if (data.projects) {
      Object.entries(data.projects).forEach(([key, value]) => {
        const project = value as Project
        // Convert date strings back to Date objects
        if (project.createdAt) project.createdAt = new Date(project.createdAt)
        if (project.updatedAt) project.updatedAt = new Date(project.updatedAt)
        projects.set(key, project)
      })
    }
    if (data.tasks) {
      Object.entries(data.tasks).forEach(([key, value]) => {
        const task = value as Task
        // Convert date strings back to Date objects
        if (task.createdAt) task.createdAt = new Date(task.createdAt)
        if (task.updatedAt) task.updatedAt = new Date(task.updatedAt)
        if (task.dueDate) task.dueDate = new Date(task.dueDate)
        if (task.completedAt) task.completedAt = new Date(task.completedAt)
        tasks.set(key, task)
      })
    }
    if (data.voiceCommands) {
      Object.entries(data.voiceCommands).forEach(([key, value]) => {
        const command = value as VoiceCommand
        // Convert date strings back to Date objects
        if (command.createdAt) command.createdAt = new Date(command.createdAt)
        voiceCommands.set(key, command)
      })
    }
    if (data.notifications) {
      Object.entries(data.notifications).forEach(([key, value]) => {
        const notification = value as Notification
        // Convert date strings back to Date objects
        if (notification.createdAt) notification.createdAt = new Date(notification.createdAt)
        notifications.set(key, notification)
      })
    }

    console.log("[DB] Data loaded from disk:", {
      users: users.size,
      projects: projects.size,
      tasks: tasks.size,
    })
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      console.log("[DB] No existing data file found, starting fresh")
    } else {
      console.error("[DB] Error loading data:", error)
    }
  }
}

// Initialize demo user
function initializeDemoUser(): void {
  const demoEmail = "demo@example.com"
  const demoPassword = "demo123"

  if (!usersByEmail.has(demoEmail)) {
    const demoUser: User = {
      id: "demo-user-id",
      email: demoEmail,
      name: "Demo User",
      password: hashPassword(demoPassword),
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    users.set(demoUser.id, demoUser)
    usersByEmail.set(demoUser.email, demoUser)

    console.log("[DB] Demo user initialized:", {
      email: demoEmail,
      password: demoPassword,
    })

    // Save after initialization
    saveData().catch(console.error)
  }
}

// Initialize database on module load
let initPromise: Promise<void> | null = null
let isInitialized = false

async function initialize() {
  if (isInitialized) {
    // Already initialized, don't reload data
    return
  }
  
  if (!initPromise) {
    initPromise = (async () => {
      await loadData()
      initializeDemoUser()
      isInitialized = true
    })()
  }
  return initPromise
}

// Call initialize immediately
initialize().catch(console.error)

export const db = {
  // User operations
  async getUser(id: string): Promise<User | null> {
    await initialize()
    return users.get(id) || null
  },

  async getUserByEmail(email: string): Promise<User | null> {
    await initialize()
    return usersByEmail.get(email) || null
  },

  async createUser(user: User): Promise<User> {
    await initialize()
    users.set(user.id, user)
    usersByEmail.set(user.email, user)
    await saveData()
    return user
  },

  // Project operations
  async getUserProjects(userId: string): Promise<Project[]> {
    await initialize()
    return Array.from(projects.values()).filter((p) => p.userId === userId)
  },

  async createProject(project: Project): Promise<Project> {
    await initialize()
    projects.set(project.id, project)
    await saveData()
    return project
  },

  async updateProject(id: string, updates: Partial<Project>): Promise<Project | null> {
    await initialize()
    const project = projects.get(id)
    if (!project) return null
    const updated = { ...project, ...updates, updatedAt: new Date() }
    projects.set(id, updated)
    await saveData()
    return updated
  },

  async deleteProject(id: string): Promise<boolean> {
    await initialize()
    const deleted = projects.delete(id)
    if (deleted) {
      // Also delete all tasks in this project
      for (const [taskId, task] of tasks) {
        if (task.projectId === id) {
          tasks.delete(taskId)
        }
      }
      await saveData()
    }
    return deleted
  },

  // Task operations
  async getUserTasks(userId: string): Promise<Task[]> {
    await initialize()
    return Array.from(tasks.values()).filter((t) => t.userId === userId)
  },

  async getProjectTasks(projectId: string): Promise<Task[]> {
    await initialize()
    return Array.from(tasks.values()).filter((t) => t.projectId === projectId)
  },

  async createTask(task: Task): Promise<Task> {
    await initialize()
    tasks.set(task.id, task)
    await saveData()
    return task
  },

  async updateTask(id: string, updates: Partial<Task>): Promise<Task | null> {
    await initialize()
    const task = tasks.get(id)
    if (!task) return null
    const updated = { ...task, ...updates, updatedAt: new Date() }
    tasks.set(id, updated)
    await saveData()
    return updated
  },

  async deleteTask(id: string): Promise<boolean> {
    await initialize()
    const result = tasks.delete(id)
    if (result) await saveData()
    return result
  },

  // Voice command logging
  async logVoiceCommand(command: VoiceCommand): Promise<VoiceCommand> {
    voiceCommands.set(command.id, command)
    return command
  },

  // Notification operations
  async getUserNotifications(userId: string): Promise<Notification[]> {
    return Array.from(notifications.values()).filter((n) => n.userId === userId)
  },

  async createNotification(notification: Notification): Promise<Notification> {
    notifications.set(notification.id, notification)
    await saveData()
    return notification
  },

  async markNotificationAsRead(id: string): Promise<boolean> {
    const notification = notifications.get(id)
    if (!notification) return false
    notification.read = true
    notifications.set(id, notification)
    await saveData()
    return true
  },
}
