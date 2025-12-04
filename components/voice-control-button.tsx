"use client"

import { Button } from "@/components/ui/button"
import { Mic, MicOff } from "lucide-react"
import type { VoiceState } from "@/lib/types"

interface VoiceControlButtonProps {
  voiceState: VoiceState
  startListening: () => void
  stopListening: () => void
  isVoiceSupported: boolean
}

export function VoiceControlButton({
  voiceState,
  startListening,
  stopListening,
  isVoiceSupported,
}: VoiceControlButtonProps) {

  if (!isVoiceSupported) {
    return null
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <Button
        onClick={voiceState.isListening ? stopListening : startListening}
        className={`rounded-full w-16 h-16 ${
          voiceState.isListening
            ? "bg-destructive hover:bg-destructive/90 voice-active"
            : "bg-primary hover:bg-primary/90"
        }`}
        aria-label={voiceState.isListening ? "Stop listening" : "Start listening"}
      >
        {voiceState.isListening ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
      </Button>

      {voiceState.transcript && (
        <div className="text-center max-w-xs">
          <p className="text-sm text-muted-foreground">Listening...</p>
          <p className="text-sm font-medium text-foreground">{voiceState.transcript}</p>
        </div>
      )}

      {voiceState.error && (
        <div className="text-center max-w-xs">
          <p className="text-sm text-destructive">{voiceState.error}</p>
        </div>
      )}

      {voiceState.isProcessing && (
        <div className="text-center">
          <p className="text-sm text-muted-foreground">Processing...</p>
        </div>
      )}
    </div>
  )
}
