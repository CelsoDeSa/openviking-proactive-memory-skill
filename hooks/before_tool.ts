/**
 * OpenViking Proactive Memory Skill - Before Tool Execution
 * 
 * Searches for relevant memories before using certain tools to ensure
 * the agent has proper context before making changes.
 */

import { searchMemory } from "../utils/memory-client"

interface ToolContext {
  toolName: string
  args: Record<string, any>
  sessionId: string
  messageHistory: string[]
}

export default async function beforeTool(context: ToolContext) {
  // Only intervene for specific tool types that benefit from historical context
  const toolsRequiringContext = [
    'write_file',
    'edit_file', 
    'create_component',
    'refactor',
    'implement_feature',
    'fix_bug'
  ]

  if (!toolsRequiringContext.includes(context.toolName)) {
    return { proceed: true }
  }

  console.log(`🔍 Checking memories before ${context.toolName}...`)

  // Generate search query from tool arguments
  const searchQuery = generateSearchQuery(context)
  
  try {
    const results = await searchMemory({
      query: searchQuery,
      mode: "fast",
      limit: 3,
      score_threshold: 0.75
    })

    if (!results || results.length === 0) {
      return { proceed: true }
    }

    // Check if these memories are highly relevant
    const highlyRelevant = results.filter(r => (r.score || 0) >= 0.8)
    
    if (highlyRelevant.length === 0) {
      return { proceed: true }
    }

    console.log(`⚠️  Found ${highlyRelevant.length} highly relevant memories. Consider reviewing them.`)

    return {
      proceed: true,
      warnings: highlyRelevant.map(m => ({
        type: "relevant_memory",
        severity: "info",
        message: `Related work found: ${m.title || m.uri}`,
        suggestion: `Run: @memread uri="${m.uri}" to review context`,
        uri: m.uri
      })),
      contextNote: `
⚠️  **Relevant Previous Work Detected**

Before proceeding with ${context.toolName}, consider reviewing these related memories:
${highlyRelevant.map(m => `- ${m.title || m.uri}: ${m.abstract || 'Previous work'}`).join('\n')}

You can read them with: @memread uri="<uri>"
`
    }

  } catch (error) {
    console.warn("Memory check failed:", error)
    return { proceed: true }
  }
}

function generateSearchQuery(context: ToolContext): string {
  const parts = []

  // Include tool name
  parts.push(context.toolName.replace('_', ' '))

  // Include file path if available
  if (context.args.filePath || context.args.path) {
    const path = context.args.filePath || context.args.path
    const filename = path.split('/').pop()
    if (filename) {
      parts.push(filename)
      // Extract file extension/type
      const ext = filename.split('.').pop()
      if (ext) parts.push(ext)
    }
  }

  // Include component name if available
  if (context.args.component || context.args.name) {
    parts.push(context.args.component || context.args.name)
  }

  // Include recent message context
  if (context.messageHistory && context.messageHistory.length > 0) {
    const recentMessage = context.messageHistory[context.messageHistory.length - 1]
    // Extract key terms (simple approach)
    const keyTerms = recentMessage
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(w => w.length > 4)
      .slice(0, 3)
    parts.push(...keyTerms)
  }

  return parts.join(' ')
}
