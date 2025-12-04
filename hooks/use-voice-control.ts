"use client"

import { useState, useCallback, useEffect } from "react"
import { VoiceRecognizer, speak } from "@/lib/voice-recognition"
import { processVoiceCommand, generateVoiceResponse } from "@/lib/voice-processor"
import type { VoiceState } from "@/lib/types"

export function useVoiceControl() {
  const [voiceState, setVoiceState] = useState<VoiceState>({
    isListening: false,
    isProcessing: false,
    transcript: "",
  })

  const [recognizer, setRecognizer] = useState<VoiceRecognizer | null>(null)

  useEffect(() => {
    const voiceRecognizer = new VoiceRecognizer()
    setRecognizer(voiceRecognizer)

    return () => {
      voiceRecognizer.abort()
    }
  }, [])

  const startListening = useCallback(() => {
    if (!recognizer || !recognizer.isVoiceSupported()) {
      setVoiceState((prev) => ({
        ...prev,
        error: "Voice recognition not supported in your browser",
      }))
      return
    }

    setVoiceState((prev) => ({
      ...prev,
      isListening: true,
      transcript: "",
      error: undefined,
    }))

    recognizer.start(
      (transcript, isFinal) => {
        setVoiceState((prev) => ({
          ...prev,
          transcript,
        }))

        if (isFinal) {
          processCommand(transcript)
        }
      },
      (error) => {
        setVoiceState((prev) => ({
          ...prev,
          error,
          isListening: false,
        }))
      },
      () => {
        setVoiceState((prev) => ({
          ...prev,
          isListening: false,
          transcript: "",
        }))
      },
    )
  }, [recognizer])

  const stopListening = useCallback(() => {
    if (recognizer) {
      recognizer.stop()
    }
    setVoiceState((prev) => ({
      ...prev,
      isListening: false,
    }))
  }, [recognizer])

  const processCommand = useCallback((transcript: string) => {
    console.log("[v0] Processing command:", transcript)
    setVoiceState((prev) => ({
      ...prev,
      isProcessing: true,
      lastCommand: transcript,
    }))

    const processed = processVoiceCommand(transcript)
    console.log("[v0] Processed command:", processed)
    
    // NOTE: isProcessing is kept true here. It will be set to false when 
    // VoiceCommandProcessor calls clearLastCommand after handling the command.

    return processed
  }, [])

  const clearLastCommand = useCallback(() => {
    console.log("[v0] Clearing last command")
    setVoiceState((prev) => ({
      ...prev,
      lastCommand: undefined,
      isProcessing: false,
    }))
  }, [])

  const isVoiceSupported = recognizer?.isVoiceSupported() ?? false

  return {
    voiceState,
    startListening,
    stopListening,
    processCommand,
    clearLastCommand,
    isVoiceSupported,
  }
}
