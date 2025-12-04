export interface ProcessedCommand {
  intent: string
  entities: Record<string, string>
  confidence: number
}

// Intent patterns for voice command recognition
// These patterns are designed to be flexible and capture various phrasings
const intentPatterns = {
  "create-task": /(?:create|add|new|make)\s+(?:a\s+)?(?:new\s+)?(?:task|todo|item)(?:\s+(?:called|named|for|to)?\s*(.+))?/i,
  "complete-task": /(?:complete|finish|done|mark)\s+(?:the\s+)?(?:task|todo)(?:\s+(.+))?/i,
  "list-tasks": /(?:show|list|get|what\s+are)\s+(?:my\s+)?(?:all\s+)?tasks/i,
  "delete-task": /(?:delete|remove)\s+(?:the\s+)?(?:task|todo)(?:\s+(.+))?/i,
  "set-priority": /(?:set|change)\s+priority\s+(?:to\s+)?(low|medium|high)(?:\s+(?:for|on)\s+(.+))?/i,
  "set-description": /(?:set|add|change)\s+description\s+(?:to\s+)?(.+?)(?:\s+(?:for|on)\s+(.+))?$/i,
  "set-due-date": /(?:set|add|change)\s+(?:due\s+)?date\s+(?:to\s+)?(.+?)(?:\s+(?:for|on)\s+(.+))?$/i,
  "add-project": /(?:create|add|new)\s+(?:a\s+)?project(?:\s+(?:called|named)\s*)?(.+)?/i,
  "rename-project": /(?:rename|change)\s+project\s+(.+?)\s+to\s+(.+)/i,
  "delete-project": /(?:delete|remove)\s+project\s+(.+)/i,
  "list-projects": /(?:show|list|get)\s+(?:my\s+)?projects/i,
  "search-tasks": /(?:search|find)\s+(?:tasks?|todos?)(?:\s+(?:for|containing|with)\s*)?(.+)?/i,
  "get-analytics": /(?:show|get)\s+(?:my\s+)?(?:stats|analytics|summary)/i,
}

export function processVoiceCommand(transcript: string): ProcessedCommand {
  let bestMatch: { intent: string; confidence: number; match: RegExpMatchArray | null } = {
    intent: "unknown",
    confidence: 0,
    match: null,
  }

  for (const [intent, pattern] of Object.entries(intentPatterns)) {
    const match = transcript.match(pattern)
    if (match) {
      const confidence = 0.9 // High confidence for pattern matches
      if (confidence > bestMatch.confidence) {
        bestMatch = { intent, confidence, match }
      }
    }
  }

  const entities = extractEntities(transcript, bestMatch.intent, bestMatch.match)

  return {
    intent: bestMatch.intent,
    entities,
    confidence: bestMatch.confidence,
  }
}

function extractEntities(transcript: string, intent: string, match: RegExpMatchArray | null): Record<string, string> {
  const entities: Record<string, string> = {}

  if (!match) return entities

  switch (intent) {
    case "create-task":
    case "add-project":
      entities.name = match[1] || ""
      break
    case "complete-task":
    case "delete-task":
      entities.taskId = match[1] || ""
      break
    case "set-priority":
      entities.priority = match[1] || ""
      entities.taskId = match[2] || ""
      break
    case "set-description":
      entities.description = match[1] || ""
      entities.taskId = match[2] || ""
      break
    case "set-due-date":
      entities.dueDate = match[1] || ""
      entities.taskId = match[2] || ""
      break
    case "rename-project":
      entities.projectName = match[1] || ""
      entities.newName = match[2] || ""
      break
    case "delete-project":
      entities.projectName = match[1] || ""
      break
    case "search-tasks":
      entities.query = match[1] || ""
      break
  }

  return entities
}

export function generateVoiceResponse(intent: string, success: boolean, data?: any): string {
  const responses: Record<string, string> = {
    "create-task": success ? `Task "${data?.title}" created successfully` : "Failed to create task",
    "complete-task": success ? "Task marked as complete" : "Failed to complete task",
    "list-tasks": success ? `You have ${data?.count || 0} tasks` : "Failed to fetch tasks",
    "delete-task": success ? "Task deleted" : "Failed to delete task",
    "set-priority": success ? `Priority set to ${data?.priority}` : "Failed to set priority",
    "set-description": success ? "Description updated" : "Failed to update description",
    "set-due-date": success ? `Due date set to ${data?.dueDate}` : "Failed to set due date",
    "add-project": success ? `Project "${data?.name}" created` : "Failed to create project",
    "rename-project": success ? `Project renamed to "${data?.newName}"` : "Failed to rename project",
    "delete-project": success ? "Project deleted" : "Failed to delete project",
    "list-projects": success ? `You have ${data?.count || 0} projects` : "Failed to fetch projects",
    "search-tasks": success ? `Found ${data?.count || 0} tasks` : "No tasks found",
    "get-analytics": success ? "Analytics loaded" : "Failed to load analytics",
    unknown: "Sorry, I did not understand that command",
  }

  return responses[intent] || "Command processed"
}
