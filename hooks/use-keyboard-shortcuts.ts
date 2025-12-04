"use client"

import { useEffect, useCallback } from "react"

interface KeyboardShortcuts {
  "cmd+k": () => void // Open command palette
  "cmd+n": () => void // New task
  "cmd+/": () => void // Show help
  escape: () => void // Close modals
  "cmd+v": () => void // Toggle voice control
}

export function useKeyboardShortcuts(shortcuts: Partial<KeyboardShortcuts>) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      const isMac = navigator.platform.toUpperCase().indexOf("MAC") >= 0
      const cmdKey = isMac ? event.metaKey : event.ctrlKey

      // Cmd/Ctrl + K: Command palette
      if (cmdKey && event.key === "k") {
        event.preventDefault()
        shortcuts["cmd+k"]?.()
      }

      // Cmd/Ctrl + N: New task
      if (cmdKey && event.key === "n") {
        event.preventDefault()
        shortcuts["cmd+n"]?.()
      }

      // Cmd/Ctrl + /: Help
      if (cmdKey && event.key === "/") {
        event.preventDefault()
        shortcuts["cmd+/"]?.()
      }

      // Escape: Close modals
      if (event.key === "Escape") {
        shortcuts.escape?.()
      }

      // Cmd/Ctrl + V: Toggle voice
      if (cmdKey && event.key === "v") {
        event.preventDefault()
        shortcuts["cmd+v"]?.()
      }
    },
    [shortcuts],
  )

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [handleKeyDown])
}
