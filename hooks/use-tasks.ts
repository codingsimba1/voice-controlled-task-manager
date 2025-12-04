"use client"

import { useCallback } from "react"
import useSWR from "swr"
import type { Task } from "@/lib/types"

const fetcher = async (url: string, token: string) => {
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!response.ok) throw new Error("Failed to fetch")
  return response.json()
}

export function useTasks(token: string | null) {
  const {
    data: tasks = [],
    error,
    isLoading,
    mutate,
  } = useSWR(token ? ["/api/tasks", token] : null, ([url, t]) => fetcher(url, t))

  const createTask = useCallback(
    async (taskData: Omit<Task, "id" | "userId" | "createdAt" | "updatedAt">) => {
      if (!token) throw new Error("Not authenticated")

      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(taskData),
      })

      if (!response.ok) throw new Error("Failed to create task")
      const newTask = await response.json()
      mutate([...tasks, newTask])
      return newTask
    },
    [token, tasks, mutate],
  )

  const updateTask = useCallback(
    async (id: string, updates: Partial<Task>) => {
      if (!token) throw new Error("Not authenticated")

      const response = await fetch(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      })

      if (!response.ok) throw new Error("Failed to update task")
      const updated = await response.json()
      mutate(tasks.map((t) => (t.id === id ? updated : t)))
      return updated
    },
    [token, tasks, mutate],
  )

  const deleteTask = useCallback(
    async (id: string) => {
      if (!token) throw new Error("Not authenticated")

      const response = await fetch(`/api/tasks/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!response.ok) throw new Error("Failed to delete task")
      mutate(tasks.filter((t) => t.id !== id))
    },
    [token, tasks, mutate],
  )

  return {
    tasks,
    isLoading,
    error,
    createTask,
    updateTask,
    deleteTask,
  }
}
