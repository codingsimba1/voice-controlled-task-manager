"use client"

import { useState } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Task } from "@/lib/types"
import { Trash2, Edit2, Flag, Check, X } from "lucide-react"

interface TaskItemProps {
  task: Task
  onUpdate: (id: string, updates: Partial<Task>) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

const priorityColors = {
  low: "text-blue-500",
  medium: "text-yellow-500",
  high: "text-red-500",
}

export function TaskItem({ task, onUpdate, onDelete }: TaskItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [editTitle, setEditTitle] = useState(task.title)
  const [editDescription, setEditDescription] = useState(task.description || "")
  const [editPriority, setEditPriority] = useState(task.priority)
  const [editStatus, setEditStatus] = useState(task.status)

  const handleToggleComplete = async () => {
    const newStatus = task.status === "completed" ? "todo" : "completed"
    await onUpdate(task.id, {
      status: newStatus,
      completedAt: newStatus === "completed" ? new Date() : undefined,
    })
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      await onDelete(task.id)
    } finally {
      setIsDeleting(false)
    }
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await onUpdate(task.id, {
        title: editTitle,
        description: editDescription || undefined,
        priority: editPriority,
        status: editStatus,
        completedAt: editStatus === "completed" ? new Date() : undefined,
      })
      setIsEditing(false)
    } catch (error) {
      console.error("[v0] Failed to update task:", error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setEditTitle(task.title)
    setEditDescription(task.description || "")
    setEditPriority(task.priority)
    setEditStatus(task.status)
    setIsEditing(false)
  }

  if (isEditing) {
    return (
      <Card className="p-4">
        <div className="space-y-3">
          <Input
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            placeholder="Task title"
            className="w-full"
          />
          <textarea
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            placeholder="Task description (optional)"
            className="w-full px-3 py-2 text-sm border border-input rounded-md bg-background resize-none min-h-[80px]"
          />
          <div className="flex gap-2">
            <Select value={editStatus} onValueChange={(v) => setEditStatus(v as Task["status"])}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todo">To Do</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
            <Select value={editPriority} onValueChange={(v) => setEditPriority(v as Task["priority"])}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" size="sm" onClick={handleCancel} disabled={isSaving}>
              <X className="w-4 h-4 mr-1" />
              Cancel
            </Button>
            <Button size="sm" onClick={handleSave} disabled={isSaving}>
              <Check className="w-4 h-4 mr-1" />
              {isSaving ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-3">
        <Checkbox
          checked={task.status === "completed"}
          onCheckedChange={handleToggleComplete}
          className="mt-1"
          aria-label={`Mark "${task.title}" as ${task.status === "completed" ? "incomplete" : "complete"}`}
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3
              className={`font-medium text-sm ${
                task.status === "completed" ? "line-through text-muted-foreground" : ""
              }`}
            >
              {task.title}
            </h3>
            <Flag className={`w-4 h-4 ${priorityColors[task.priority]}`} aria-label={`Priority: ${task.priority}`} />
          </div>

          {task.description && <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{task.description}</p>}

          <div className="flex flex-wrap gap-1">
            {task.tags.map((tag) => (
              <span
                key={tag}
                className="inline-block px-2 py-0.5 bg-secondary text-secondary-foreground text-xs rounded"
              >
                {tag}
              </span>
            ))}
          </div>

          {task.dueDate && (
            <p className="text-xs text-muted-foreground mt-2">Due: {new Date(task.dueDate).toLocaleDateString()}</p>
          )}
        </div>

        <div className="flex gap-1">
          <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)} aria-label="Edit task">
            <Edit2 className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={handleDelete} disabled={isDeleting} aria-label="Delete task">
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  )
}

