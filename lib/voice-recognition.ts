interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList
  resultIndex: number
  interpretation: any
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string
  message: string
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  start(): void
  stop(): void
  abort(): void
  onstart: ((this: SpeechRecognition, ev: Event) => any) | null
  onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => any) | null
  onerror: ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => any) | null
  onend: ((this: SpeechRecognition, ev: Event) => any) | null
}

export class VoiceRecognizer {
  private recognition: SpeechRecognition | null = null
  private isSupported = false

  constructor() {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition()
        this.isSupported = true
        this.setupRecognition()
      }
    }
  }

  private setupRecognition() {
    if (!this.recognition) return

    this.recognition.continuous = false
    this.recognition.interimResults = true
    this.recognition.lang = "en-US"
  }

  start(
    onResult: (transcript: string, isFinal: boolean) => void,
    onError: (error: string) => void,
    onEnd?: () => void,
  ): void {
    if (!this.isSupported || !this.recognition) {
      onError("Speech recognition not supported in this browser")
      return
    }

    this.recognition.onstart = () => {
      console.log("[v0] Voice recognition started")
    }

    this.recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interimTranscript = ""
      let finalTranscript = ""

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript

        if (event.results[i].isFinal) {
          finalTranscript += transcript + " "
        } else {
          interimTranscript += transcript
        }
      }

      if (finalTranscript) {
        onResult(finalTranscript.trim(), true)
      } else if (interimTranscript) {
        onResult(interimTranscript, false)
      }
    }

    this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      let errorMessage = `Speech recognition error: ${event.error}`

      switch (event.error) {
        case "network":
          errorMessage = "Network error. Please check your internet connection."
          break
        case "not-allowed":
        case "service-not-allowed":
          errorMessage = "Microphone access denied. Please allow microphone access."
          break
        case "no-speech":
          errorMessage = "No speech detected. Please try again."
          break
        case "audio-capture":
          errorMessage = "No microphone found. Please check your microphone settings."
          break
        case "aborted":
          // Don't show error for aborted actions (usually manual stop)
          return
      }

      onError(errorMessage)
    }

    this.recognition.onend = () => {
      console.log("[v0] Voice recognition ended")
      if (onEnd) {
        onEnd()
      }
    }

    this.recognition.start()
  }

  stop(): void {
    if (this.recognition) {
      this.recognition.stop()
    }
  }

  abort(): void {
    if (this.recognition) {
      this.recognition.abort()
    }
  }

  isVoiceSupported(): boolean {
    return this.isSupported
  }
}

export function speak(text: string, onEnd?: () => void): void {
  if (typeof window === "undefined") return

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.rate = 1
  utterance.pitch = 1
  utterance.volume = 1

  if (onEnd) {
    utterance.onend = onEnd
  }

  window.speechSynthesis.speak(utterance)
}
