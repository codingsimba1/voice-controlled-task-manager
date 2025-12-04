"use client"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { useTasks } from "@/hooks/use-tasks"
import { useProjects } from "@/hooks/use-projects"
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts"
import { TaskItem } from "./task-item"
import { TaskForm } from "./task-form"
import type { Task, Project } from "@/lib/types"
import { VoiceControlButton } from "./voice-control-button"
import { VoiceCommandProcessor } from "./voice-command-processor"
import { VoiceCommandsHelp } from "./voice-commands-help"
import { CommandPalette } from "./command-palette"
import { KeyboardHelp } from "./keyboard-help"
import { AnalyticsDashboard } from "./analytics-dashboard"
import { NotificationCenter } from "./notification-center"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { LogOut, Plus, HelpCircle, BarChart3, Edit2, Trash2, Check, X } from "lucide-react"

import { useVoiceControl } from "@/hooks/use-voice-control"

export function Dashboard() {
  const router = useRouter()
  const { user, token, logout } = useAuth()
  const { tasks, createTask, updateTask, deleteTask } = useTasks(token)
  const { projects, createProject, updateProject, deleteProject } = useProjects(token)
  const { voiceState, startListening, stopListening, isVoiceSupported, clearLastCommand } = useVoiceControl()
  const [showTaskForm, setShowTaskForm] = useState(false)
  const [showCommandPalette, setShowCommandPalette] = useState(false)
  const [showKeyboardHelp, setShowKeyboardHelp] = useState(false)
  const [newProjectName, setNewProjectName] = useState("")
  const [notifications, setNotifications] = useState<any[]>([])
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null)
  const [editProjectName, setEditProjectName] = useState("")

  const handleLogout = useCallback(() => {
    logout()
    router.replace("/login")
  }, [logout, router])

  useKeyboardShortcuts({
    "cmd+k": () => setShowCommandPalette(true),
    "cmd+n": () => setShowTaskForm(true),
    "cmd+/": () => setShowKeyboardHelp(true),
    escape: () => {
      setShowTaskForm(false)
      setShowCommandPalette(false)
      setShowKeyboardHelp(false)
    },
  })

  const handleCreateProject = async () => {
    if (!newProjectName.trim()) return
    try {
      await createProject({
        name: newProjectName,
        color: "#8B5CF6",
      })
      setNewProjectName("")
    } catch (error) {
      console.error("[v0] Failed to create project:", error)
    }
  }

  const handleMarkNotificationAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }

  // Filter tasks by selected project
  const filteredTasks = selectedProjectId 
    ? tasks.filter((t: Task) => t.projectId === selectedProjectId)
    : tasks

  const todoTasks = filteredTasks.filter((t: Task) => t.status === "todo")
  const inProgressTasks = filteredTasks.filter((t: Task) => t.status === "in-progress")
  const completedTasks = filteredTasks.filter((t: Task) => t.status === "completed")

  const commands = [
    {
      id: "new-task",
      label: "New Task",
      description: "Create a new task",
      icon: <Plus className="w-4 h-4" />,
      action: () => setShowTaskForm(true),
    },
    {
      id: "help",
      label: "Keyboard Shortcuts",
      description: "Show keyboard shortcuts",
      icon: <HelpCircle className="w-4 h-4" />,
      action: () => setShowKeyboardHelp(true),
    },
    {
      id: "logout",
      label: "Sign Out",
      description: "Sign out of your account",
      icon: <LogOut className="w-4 h-4" />,
      action: handleLogout,
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Task Manager</h1>
            <p className="text-sm text-muted-foreground">Welcome, {user?.name}</p>
          </div>
          <div className="flex items-center gap-2">
            <NotificationCenter notifications={notifications} onMarkAsRead={handleMarkNotificationAsRead} />
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowCommandPalette(true)}
              className="gap-2 bg-transparent hidden sm:flex"
            >
              <span className="text-xs text-muted-foreground">Cmd+K</span>
            </Button>
            <Button variant="outline" onClick={handleLogout} className="gap-2 bg-transparent">
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <Tabs defaultValue="tasks" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="analytics" className="gap-2">
              <BarChart3 className="w-4 h-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="tasks" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Sidebar */}
              <aside className="lg:col-span-1">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Projects</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {/* All Projects option */}
                    <div
                      onClick={() => setSelectedProjectId(null)}
                      className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                        selectedProjectId === null
                          ? "border-primary bg-primary/10"
                          : "border-border hover:bg-secondary"
                      }`}
                    >
                      <span className="text-sm font-medium">All Projects</span>
                    </div>
                    
                    {projects.map((project: Project) => (
                      <div
                        key={project.id}
                        className={`group p-3 rounded-lg border cursor-pointer transition-colors ${
                          selectedProjectId === project.id
                            ? "border-primary bg-primary/10"
                            : "border-border hover:bg-secondary"
                        }`}
                      >
                        {editingProjectId === project.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={editProjectName}
                              onChange={(e) => setEditProjectName(e.target.value)}
                              className="flex-1 px-2 py-1 text-sm border border-input rounded"
                              autoFocus
                              onClick={(e) => e.stopPropagation()}
                            />
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={async (e) => {
                                e.stopPropagation()
                                if (editProjectName.trim()) {
                                  await updateProject(project.id, { name: editProjectName.trim() })
                                }
                                setEditingProjectId(null)
                              }}
                            >
                              <Check className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={(e) => {
                                e.stopPropagation()
                                setEditingProjectId(null)
                              }}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between" onClick={() => setSelectedProjectId(project.id)}>
                            <div className="flex items-center gap-2">
                              <div
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: project.color }}
                                aria-label={`Project color: ${project.color}`}
                              />
                              <span className="text-sm font-medium">{project.name}</span>
                            </div>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100">
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-6 w-6 p-0"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setEditProjectName(project.name)
                                  setEditingProjectId(project.id)
                                }}
                              >
                                <Edit2 className="w-3 h-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                                onClick={async (e) => {
                                  e.stopPropagation()
                                  if (window.confirm(`Delete project "${project.name}"? All tasks in this project will also be deleted.`)) {
                                    await deleteProject(project.id)
                                    if (selectedProjectId === project.id) {
                                      setSelectedProjectId(null)
                                    }
                                  }
                                }}
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}

                    <div className="pt-3 border-t border-border">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="New project..."
                          value={newProjectName}
                          onChange={(e) => setNewProjectName(e.target.value)}
                          onKeyPress={(e) => {
                            if (e.key === "Enter") handleCreateProject()
                          }}
                          className="flex-1 px-2 py-1 text-sm border border-input rounded"
                        />
                        <Button size="sm" onClick={handleCreateProject}>
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <div className="mt-4 flex flex-col items-center gap-2">
                  <VoiceControlButton
                    voiceState={voiceState}
                    startListening={startListening}
                    stopListening={stopListening}
                    isVoiceSupported={isVoiceSupported}
                  />
                  <VoiceCommandsHelp />
                </div>
              </aside>

              {/* Tasks */}
              <div className="lg:col-span-2 space-y-6">
                {showTaskForm && projects.length > 0 ? (
                  <TaskForm projects={projects} onSubmit={createTask} onCancel={() => setShowTaskForm(false)} />
                ) : (
                  <Button onClick={() => setShowTaskForm(true)} className="w-full gap-2">
                    <Plus className="w-4 h-4" />
                    New Task (Cmd+N)
                  </Button>
                )}

                <Tabs defaultValue="all" className="w-full">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="all">All ({tasks.length})</TabsTrigger>
                    <TabsTrigger value="todo">To Do ({todoTasks.length})</TabsTrigger>
                    <TabsTrigger value="in-progress">In Progress ({inProgressTasks.length})</TabsTrigger>
                    <TabsTrigger value="completed">Done ({completedTasks.length})</TabsTrigger>
                  </TabsList>

                  <TabsContent value="all" className="space-y-3 mt-4">
                    {tasks.length === 0 ? (
                      <Card className="p-8 text-center">
                        <p className="text-muted-foreground">No tasks yet. Create one to get started!</p>
                      </Card>
                    ) : (
                      tasks.map((task) => (
                        <TaskItem key={task.id} task={task} onUpdate={updateTask} onDelete={deleteTask} />
                      ))
                    )}
                  </TabsContent>

                  <TabsContent value="todo" className="space-y-3 mt-4">
                    {todoTasks.length === 0 ? (
                      <Card className="p-8 text-center">
                        <p className="text-muted-foreground">No to-do tasks</p>
                      </Card>
                    ) : (
                      todoTasks.map((task) => (
                        <TaskItem key={task.id} task={task} onUpdate={updateTask} onDelete={deleteTask} />
                      ))
                    )}
                  </TabsContent>

                  <TabsContent value="in-progress" className="space-y-3 mt-4">
                    {inProgressTasks.length === 0 ? (
                      <Card className="p-8 text-center">
                        <p className="text-muted-foreground">No in-progress tasks</p>
                      </Card>
                    ) : (
                      inProgressTasks.map((task) => (
                        <TaskItem key={task.id} task={task} onUpdate={updateTask} onDelete={deleteTask} />
                      ))
                    )}
                  </TabsContent>

                  <TabsContent value="completed" className="space-y-3 mt-4">
                    {completedTasks.length === 0 ? (
                      <Card className="p-8 text-center">
                        <p className="text-muted-foreground">No completed tasks yet</p>
                      </Card>
                    ) : (
                      completedTasks.map((task) => (
                        <TaskItem key={task.id} task={task} onUpdate={updateTask} onDelete={deleteTask} />
                      ))
                    )}
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="mt-6">
            <AnalyticsDashboard tasks={tasks} />
          </TabsContent>
        </Tabs>
      </main>

      <VoiceCommandProcessor
        tasks={tasks}
        projects={projects}
        voiceState={voiceState}
        clearLastCommand={clearLastCommand}
        onCreateTask={createTask}
        onUpdateTask={updateTask}
        onDeleteTask={deleteTask}
        onCreateProject={createProject}
        onUpdateProject={updateProject}
        onDeleteProject={deleteProject}
        selectedProjectId={selectedProjectId}
      />

      <CommandPalette open={showCommandPalette} onOpenChange={setShowCommandPalette} commands={commands} />

      <KeyboardHelp open={showKeyboardHelp} onOpenChange={setShowKeyboardHelp} />
    </div>
  )
}
