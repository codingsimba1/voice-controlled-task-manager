// Core type definitions for the voice-controlled task manager

export interface User {
  id: string
  email: string
  name: string
  password: string
  createdAt: Date
  updatedAt: Date
}

export interface Project {
  id: string
  userId: string
  name: string
  description?: string
  color: string
  createdAt: Date
  updatedAt: Date
}

export interface Task {
  id: string
  userId: string
  projectId: string
  title: string
  description?: string
  status: "todo" | "in-progress" | "completed"
  priority: "low" | "medium" | "high"
  dueDate?: Date
  tags: string[]
  createdAt: Date
  updatedAt: Date
  completedAt?: Date
}

export interface VoiceCommand {
  id: string
  userId: string
  command: string
  intent: string
  entities: Record<string, string>
  result: string
  success: boolean
  createdAt: Date
}

export interface TaskAnalytics {
  userId: string
  totalTasks: number
  completedTasks: number
  inProgressTasks: number
  todoTasks: number
  completionRate: number
  averageCompletionTime: number
  tasksCompletedToday: number
  tasksCompletedThisWeek: number
}

export interface Notification {
  id: string
  userId: string
  type: "task-created" | "task-completed" | "task-due" | "task-assigned"
  title: string
  message: string
  taskId?: string
  read: boolean
  createdAt: Date
}

export interface VoiceState {
  isListening: boolean
  isProcessing: boolean
  transcript: string
  error?: string
  lastCommand?: string
}
