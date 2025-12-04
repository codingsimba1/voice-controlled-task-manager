"use client"

import { useCallback } from "react"
import useSWR from "swr"
import type { Project } from "@/lib/types"

const fetcher = async (url: string, token: string) => {
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!response.ok) throw new Error("Failed to fetch")
  return response.json()
}

export function useProjects(token: string | null) {
  const {
    data: projects = [],
    error,
    isLoading,
    mutate,
  } = useSWR(token ? ["/api/projects", token] : null, ([url, t]) => fetcher(url, t))

  const createProject = useCallback(
    async (projectData: Omit<Project, "id" | "userId" | "createdAt" | "updatedAt">) => {
      if (!token) throw new Error("Not authenticated")

      const response = await fetch("/api/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(projectData),
      })

      if (!response.ok) throw new Error("Failed to create project")
      const newProject = await response.json()
      mutate([...projects, newProject])
      return newProject
    },
    [token, projects, mutate],
  )

  const updateProject = useCallback(
    async (id: string, updates: Partial<Project>) => {
      if (!token) throw new Error("Not authenticated")

      const response = await fetch(`/api/projects/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updates),
      })

      if (!response.ok) throw new Error("Failed to update project")
      const updatedProject = await response.json()
      mutate(projects.map((p: Project) => (p.id === id ? updatedProject : p)))
      return updatedProject
    },
    [token, projects, mutate],
  )

  const deleteProject = useCallback(
    async (id: string) => {
      if (!token) throw new Error("Not authenticated")

      const response = await fetch(`/api/projects/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!response.ok) throw new Error("Failed to delete project")
      mutate(projects.filter((p: Project) => p.id !== id))
    },
    [token, projects, mutate],
  )

  return {
    projects,
    isLoading,
    error,
    createProject,
    updateProject,
    deleteProject,
  }
}
