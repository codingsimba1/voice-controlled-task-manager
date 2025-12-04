"use client"

import { useEffect, useCallback, useRef } from "react"
import { processVoiceCommand, generateVoiceResponse } from "@/lib/voice-processor"
import { speak } from "@/lib/voice-recognition"
import type { Task, VoiceState } from "@/lib/types"

interface VoiceCommandProcessorProps {
  tasks: Task[]
  projects: any[]
  voiceState: VoiceState
  clearLastCommand: () => void
  onCreateTask: (taskData: any) => Promise<void>
  onUpdateTask: (id: string, updates: Partial<Task>) => Promise<void>
  onDeleteTask: (id: string) => Promise<void>
  onCreateProject: (projectData: { name: string; color: string }) => Promise<void>
  onUpdateProject: (id: string, updates: { name?: string; color?: string }) => Promise<void>
  onDeleteProject: (id: string) => Promise<void>
  selectedProjectId: string | null
}

export function VoiceCommandProcessor({
  tasks,
  projects,
  voiceState,
  clearLastCommand,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
  onCreateProject,
  onUpdateProject,
  onDeleteProject,
  selectedProjectId,
}: VoiceCommandProcessorProps) {
  // Track the last processed command to prevent duplicates
  const processedCommandRef = useRef<string | null>(null)

  const handleVoiceCommand = useCallback(
    async (transcript: string) => {
      console.log("[v0] handleVoiceCommand called with transcript:", transcript)
      const processed = processVoiceCommand(transcript)
      console.log("[v0] Processed result:", JSON.stringify(processed, null, 2))

      try {
        switch (processed.intent) {
          case "create-task":
            console.log("[v0] Intent: create-task, name:", processed.entities.name)
            if (processed.entities.name) {
              console.log("[v0] Projects available:", projects.length)
              if (projects.length > 0) {
                // Use selected project or fall back to first project
                const targetProjectId = selectedProjectId || projects[0].id
                console.log("[v0] Creating task with title:", processed.entities.name, "in project:", targetProjectId)
                await onCreateTask({
                  title: processed.entities.name,
                  projectId: targetProjectId,
                  status: "todo",
                  priority: "medium",
                  tags: [],
                })
                console.log("[v0] Task created successfully!")
                const response = generateVoiceResponse("create-task", true, { title: processed.entities.name })
                speak(response)
              } else {
                console.warn("[v0] No projects found, cannot create task")
                speak("Please create a project first before adding tasks.")
              }
            } else {
              console.warn("[v0] No task name extracted from command")
              speak("Please say the task name. For example: create task buy groceries")
            }
            break

          case "complete-task":
            console.log("[v0] Intent: complete-task, taskId:", processed.entities.taskId)
            console.log("[v0] Available tasks:", tasks.map(t => t.title))
            if (processed.entities.taskId) {
              const taskToComplete = tasks.find((t) =>
                t.title.toLowerCase().includes(processed.entities.taskId?.toLowerCase() || ""),
              )
              if (taskToComplete) {
                console.log("[v0] Found task to complete:", taskToComplete.title)
                await onUpdateTask(taskToComplete.id, { 
                  status: "completed",
                  completedAt: new Date()
                })
                const response = generateVoiceResponse("complete-task", true)
                speak(response)
              } else {
                console.warn("[v0] Task not found for:", processed.entities.taskId)
                speak(`I couldn't find a task called "${processed.entities.taskId}". Please try again.`)
              }
            } else {
              speak("Please say which task to complete. For example: complete task buy milk")
            }
            break

          case "delete-task":
            console.log("[v0] Intent: delete-task, taskId:", processed.entities.taskId)
            console.log("[v0] Available tasks:", tasks.map(t => t.title))
            if (processed.entities.taskId) {
              const taskToDelete = tasks.find((t) =>
                t.title.toLowerCase().includes(processed.entities.taskId?.toLowerCase() || ""),
              )
              if (taskToDelete) {
                console.log("[v0] Found task to delete:", taskToDelete.title)
                await onDeleteTask(taskToDelete.id)
                const response = generateVoiceResponse("delete-task", true)
                speak(response)
              } else {
                console.warn("[v0] Task not found for:", processed.entities.taskId)
                speak(`I couldn't find a task called "${processed.entities.taskId}". Please try again.`)
              }
            } else {
              speak("Please say which task to delete. For example: delete task buy milk")
            }
            break

          case "set-priority":
            console.log("[v0] Intent: set-priority, priority:", processed.entities.priority, "taskId:", processed.entities.taskId)
            console.log("[v0] Available tasks:", tasks.map(t => t.title))
            if (processed.entities.priority) {
              if (processed.entities.taskId) {
                const taskToUpdate = tasks.find((t) =>
                  t.title.toLowerCase().includes(processed.entities.taskId?.toLowerCase() || ""),
                )
                if (taskToUpdate) {
                  console.log("[v0] Found task to update priority:", taskToUpdate.title)
                  await onUpdateTask(taskToUpdate.id, {
                    priority: processed.entities.priority as "low" | "medium" | "high",
                  })
                  const response = generateVoiceResponse("set-priority", true, { priority: processed.entities.priority })
                  speak(response)
                } else {
                  console.warn("[v0] Task not found for:", processed.entities.taskId)
                  speak(`I couldn't find a task called "${processed.entities.taskId}". Please try again.`)
                }
              } else {
                speak("Please say which task. For example: set priority high for buy milk")
              }
            } else {
              speak("Please say the priority level: low, medium, or high")
            }
            break

          case "set-description":
            console.log("[v0] Intent: set-description, description:", processed.entities.description, "taskId:", processed.entities.taskId)
            if (processed.entities.description) {
              if (processed.entities.taskId) {
                const taskToUpdate = tasks.find((t) =>
                  t.title.toLowerCase().includes(processed.entities.taskId?.toLowerCase() || ""),
                )
                if (taskToUpdate) {
                  console.log("[v0] Found task to update description:", taskToUpdate.title)
                  await onUpdateTask(taskToUpdate.id, {
                    description: processed.entities.description,
                  })
                  const response = generateVoiceResponse("set-description", true)
                  speak(response)
                } else {
                  speak(`I couldn't find a task called "${processed.entities.taskId}". Please try again.`)
                }
              } else {
                speak("Please say which task. For example: set description hello world for buy milk")
              }
            } else {
              speak("Please say the description text")
            }
            break

          case "set-due-date":
            console.log("[v0] Intent: set-due-date, dueDate:", processed.entities.dueDate, "taskId:", processed.entities.taskId)
            if (processed.entities.dueDate) {
              if (processed.entities.taskId) {
                const taskToUpdate = tasks.find((t) =>
                  t.title.toLowerCase().includes(processed.entities.taskId?.toLowerCase() || ""),
                )
                if (taskToUpdate) {
                  // Parse common date phrases
                  let dueDate: Date | null = null
                  const dateStr = processed.entities.dueDate.toLowerCase()
                  const today = new Date()
                  
                  if (dateStr.includes("today")) {
                    dueDate = today
                  } else if (dateStr.includes("tomorrow")) {
                    dueDate = new Date(today.getTime() + 24 * 60 * 60 * 1000)
                  } else if (dateStr.includes("next week")) {
                    dueDate = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)
                  } else if (dateStr.includes("next month")) {
                    dueDate = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate())
                  } else {
                    // Try to parse as a date
                    const parsed = new Date(dateStr)
                    if (!isNaN(parsed.getTime())) {
                      dueDate = parsed
                    }
                  }

                  if (dueDate) {
                    console.log("[v0] Found task to update due date:", taskToUpdate.title, "to", dueDate)
                    await onUpdateTask(taskToUpdate.id, { dueDate })
                    const response = generateVoiceResponse("set-due-date", true, { dueDate: dueDate.toLocaleDateString() })
                    speak(response)
                  } else {
                    speak("I couldn't understand that date. Try saying: today, tomorrow, next week, or a specific date")
                  }
                } else {
                  speak(`I couldn't find a task called "${processed.entities.taskId}". Please try again.`)
                }
              } else {
                speak("Please say which task. For example: set date tomorrow for buy milk")
              }
            } else {
              speak("Please say the due date. For example: tomorrow, next week, or a specific date")
            }
            break

          case "add-project":
            console.log("[v0] Intent: add-project, name:", processed.entities.name)
            if (processed.entities.name) {
              // Generate a random color for the project
              const colors = ["#8B5CF6", "#10B981", "#F59E0B", "#EF4444", "#3B82F6", "#EC4899"]
              const randomColor = colors[Math.floor(Math.random() * colors.length)]
              
              await onCreateProject({
                name: processed.entities.name,
                color: randomColor,
              })
              const response = generateVoiceResponse("add-project", true, { name: processed.entities.name })
              speak(response)
            } else {
              speak("Please say the project name. For example: create project work tasks")
            }
            break

          case "rename-project":
            console.log("[v0] Intent: rename-project, name:", processed.entities.projectName, "newName:", processed.entities.newName)
            if (processed.entities.projectName && processed.entities.newName) {
              const project = projects.find((p: any) =>
                p.name.toLowerCase().includes(processed.entities.projectName?.toLowerCase() || "")
              )
              if (project) {
                await onUpdateProject(project.id, { name: processed.entities.newName })
                const response = generateVoiceResponse("rename-project", true, { newName: processed.entities.newName })
                speak(response)
              } else {
                speak(`I couldn't find a project called "${processed.entities.projectName}". Please try again.`)
              }
            } else {
              speak("Please say rename project [old name] to [new name]")
            }
            break

          case "delete-project":
            console.log("[v0] Intent: delete-project, name:", processed.entities.projectName)
            if (processed.entities.projectName) {
              const project = projects.find((p: any) =>
                p.name.toLowerCase().includes(processed.entities.projectName?.toLowerCase() || "")
              )
              if (project) {
                await onDeleteProject(project.id)
                const response = generateVoiceResponse("delete-project", true)
                speak(response)
              } else {
                speak(`I couldn't find a project called "${processed.entities.projectName}". Please try again.`)
              }
            } else {
              speak("Please say which project to delete. For example: delete project work tasks")
            }
            break

          case "unknown":
            speak("Sorry, I didn't understand that command. Try saying: create task, complete task, delete task, or create project")
            break
        }
      } catch (error) {
        console.error("[v0] Voice command execution error:", error)
        speak("Sorry, there was an error executing that command.")
      } finally {
        clearLastCommand()
      }
    },
    [tasks, projects, onCreateTask, onUpdateTask, onDeleteTask, clearLastCommand],
  )

  useEffect(() => {
    console.log("[v0] VoiceCommandProcessor effect - lastCommand:", voiceState.lastCommand)
    if (voiceState.lastCommand && voiceState.lastCommand !== processedCommandRef.current) {
      console.log("[v0] VoiceCommandProcessor handling command:", voiceState.lastCommand)
      // Mark this command as being processed to prevent duplicates
      processedCommandRef.current = voiceState.lastCommand
      handleVoiceCommand(voiceState.lastCommand)
    }
  }, [voiceState.lastCommand, handleVoiceCommand])

  return null
}
