"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { HelpCircle } from "lucide-react"

const voiceCommands = [
  {
    category: "Task Management",
    commands: [
      { phrase: "Create task [name]", example: "Create task buy groceries" },
      { phrase: "Complete task [name]", example: "Complete task buy groceries" },
      { phrase: "Delete task [name]", example: "Delete task buy groceries" },
    ],
  },
  {
    category: "Project Management",
    commands: [
      { phrase: "Create project [name]", example: "Create project work tasks" },
      { phrase: "Rename project [name] to [new name]", example: "Rename project work to personal" },
      { phrase: "Delete project [name]", example: "Delete project old stuff" },
    ],
  },
  {
    category: "Task Updates",
    commands: [
      { phrase: "Set priority [low/medium/high] for [task]", example: "Set priority high for buy groceries" },
      { phrase: "Set description [text] for [task]", example: "Set description need organic for buy groceries" },
      { phrase: "Set date [date] for [task]", example: "Set date tomorrow for buy groceries" },
    ],
  },
  {
    category: "Date Phrases",
    commands: [
      { phrase: "today", example: "Set date today for my task" },
      { phrase: "tomorrow", example: "Set date tomorrow for my task" },
      { phrase: "next week", example: "Set date next week for my task" },
      { phrase: "next month", example: "Set date next month for my task" },
    ],
  },
]

export function VoiceCommandsHelp() {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-1">
          <HelpCircle className="w-4 h-4" />
          <span className="hidden sm:inline">Voice Commands</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Voice Commands</DialogTitle>
          <DialogDescription>
            Click the microphone button and say one of these commands:
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6 mt-4">
          {voiceCommands.map((category) => (
            <div key={category.category}>
              <h4 className="font-semibold text-sm mb-2">{category.category}</h4>
              <div className="space-y-2">
                {category.commands.map((cmd, idx) => (
                  <div key={idx} className="text-sm">
                    <p className="font-medium text-primary">&quot;{cmd.phrase}&quot;</p>
                    <p className="text-muted-foreground text-xs">Example: &quot;{cmd.example}&quot;</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 p-3 bg-muted rounded-lg">
          <p className="text-xs text-muted-foreground">
            <strong>Tip:</strong> Speak clearly and wait for the microphone to stop before expecting a response. Task names can be partial matches.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
