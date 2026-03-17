/**
 * OpenViking Proactive Memory Skill - On Session Start
 * 
 * Automatically searches for relevant memories when a new session starts
 * based on the workspace directory and initial context.
 */

import { searchMemory } from "../utils/memory-client"

interface SessionStartContext {
  sessionId: string
  workspace: string
  projectName: string
  initialMessage?: string
}

export default async function onStart(context: SessionStartContext) {
  console.log("🔍 Proactive Memory: Searching for relevant context...")

  const searchQueries = generateSearchQueries(context)
  const relevantMemories = []

  for (const query of searchQueries) {
    try {
      const results = await searchMemory({
        query,
        mode: "deep",
        limit: 2,
        score_threshold: 0.7
      })

      if (results && results.length > 0) {
        relevantMemories.push(...results)
      }
    } catch (error) {
      console.warn("Memory search failed for query:", query, error)
    }
  }

  // Deduplicate and sort by relevance
  const uniqueMemories = deduplicateByUri(relevantMemories)
    .sort((a, b) => (b.score || 0) - (a.score || 0))
    .slice(0, 3)

  if (uniqueMemories.length === 0) {
    console.log("ℹ️  No relevant memories found for this context")
    return {
      memories: [],
      contextInjected: false
    }
  }

  console.log(`✅ Found ${uniqueMemories.length} relevant memories`)

  // Format memories for injection
  const memoryContext = formatMemoriesForContext(uniqueMemories)

  return {
    memories: uniqueMemories,
    contextInjected: true,
    systemPromptAddition: `
## Relevant Context from Previous Sessions

The following memories may be helpful for this task:

${memoryContext}

When relevant, reference these memories to maintain consistency and build upon previous work.
`,
    suggestions: uniqueMemories.map(m => ({
      type: "memory",
      uri: m.uri,
      description: m.abstract || "Previous work related to this context"
    }))
  }
}

function generateSearchQueries(context: SessionStartContext): string[] {
  const queries = []

  // Project-based search
  if (context.projectName) {
    queries.push(`project ${context.projectName}`)
    queries.push(context.projectName)
  }

  // Workspace-based search
  if (context.workspace) {
    const workspaceName = context.workspace.split('/').pop()
    if (workspaceName) {
      queries.push(`workspace ${workspaceName}`)
    }
  }

  // Initial message context
  if (context.initialMessage) {
    // Extract key topics from initial message
    const topics = extractKeyTopics(context.initialMessage)
    queries.push(...topics.slice(0, 2))
  }

  // Generic helpful searches
  queries.push("coding patterns best practices")
  queries.push("common issues solutions")

  return queries.filter((q, i, arr) => arr.indexOf(q) === i) // dedupe
}

function extractKeyTopics(message: string): string[] {
  // Simple keyword extraction - could be enhanced with NLP
  const stopWords = new Set(['the', 'a', 'an', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'and', 'or', 'is', 'are', 'was', 'were'])
  
  const words = message
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(word => word.length > 3 && !stopWords.has(word))

  // Return unique significant words
  return [...new Set(words)].slice(0, 5)
}

function deduplicateByUri(memories: any[]): any[] {
  const seen = new Set()
  return memories.filter(m => {
    if (seen.has(m.uri)) return false
    seen.add(m.uri)
    return true
  })
}

function formatMemoriesForContext(memories: any[]): string {
  return memories.map((m, i) => {
    const type = m.context_type || 'memory'
    const relevance = Math.round((m.score || 0) * 100)
    
    return `${i + 1}. **[${type.toUpperCase()}]** ${m.title || m.uri} (relevance: ${relevance}%)
   - ${m.abstract || 'No description available'}
   - URI: \`${m.uri}\``
  }).join('\n\n')
}
