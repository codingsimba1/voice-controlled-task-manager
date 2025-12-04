"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { CheckCircle, AlertCircle, Loader } from "lucide-react"

interface VoiceFeedbackProps {
  message?: string
  type?: "success" | "error" | "processing"
  visible?: boolean
}

export function VoiceFeedback({ message, type = "processing", visible = false }: VoiceFeedbackProps) {
  const [show, setShow] = useState(visible)

  useEffect(() => {
    setShow(visible)
    if (visible && type !== "processing") {
      const timer = setTimeout(() => setShow(false), 3000)
      return () => clearTimeout(timer)
    }
  }, [visible, type])

  if (!show || !message) return null

  const icons = {
    success: <CheckCircle className="w-5 h-5 text-green-500" />,
    error: <AlertCircle className="w-5 h-5 text-destructive" />,
    processing: <Loader className="w-5 h-5 text-primary animate-spin" />,
  }

  return (
    <Card className="fixed bottom-4 right-4 p-4 flex items-center gap-3 shadow-lg">
      {icons[type]}
      <p className="text-sm font-medium">{message}</p>
    </Card>
  )
}
