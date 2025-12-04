import type { Task, TaskAnalytics } from "./types"

export function calculateTaskAnalytics(tasks: Task[]): TaskAnalytics {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)

  const completedTasks = tasks.filter((t) => t.status === "completed")
  const completedToday = completedTasks.filter((t) => {
    const completedDate = t.completedAt ? new Date(t.completedAt) : null
    return completedDate && completedDate >= today
  })
  const completedThisWeek = completedTasks.filter((t) => {
    const completedDate = t.completedAt ? new Date(t.completedAt) : null
    return completedDate && completedDate >= weekAgo
  })

  const completionRate = tasks.length > 0 ? (completedTasks.length / tasks.length) * 100 : 0

  // Calculate average completion time (in days)
  let totalCompletionTime = 0
  let completedWithTime = 0

  completedTasks.forEach((task) => {
    if (task.completedAt) {
      const completionTime =
        (new Date(task.completedAt).getTime() - new Date(task.createdAt).getTime()) / (1000 * 60 * 60 * 24)
      totalCompletionTime += completionTime
      completedWithTime++
    }
  })

  const averageCompletionTime = completedWithTime > 0 ? totalCompletionTime / completedWithTime : 0

  return {
    userId: "", // Will be set by caller
    totalTasks: tasks.length,
    completedTasks: completedTasks.length,
    inProgressTasks: tasks.filter((t) => t.status === "in-progress").length,
    todoTasks: tasks.filter((t) => t.status === "todo").length,
    completionRate,
    averageCompletionTime,
    tasksCompletedToday: completedToday.length,
    tasksCompletedThisWeek: completedThisWeek.length,
  }
}

export function getPriorityDistribution(tasks: Task[]) {
  return {
    high: tasks.filter((t) => t.priority === "high").length,
    medium: tasks.filter((t) => t.priority === "medium").length,
    low: tasks.filter((t) => t.priority === "low").length,
  }
}

export function getStatusDistribution(tasks: Task[]) {
  return {
    todo: tasks.filter((t) => t.status === "todo").length,
    inProgress: tasks.filter((t) => t.status === "in-progress").length,
    completed: tasks.filter((t) => t.status === "completed").length,
  }
}
