/**
 * OpenViking Proactive Memory Skill - On Message
 * 
 * Periodically searches for relevant context during conversations,
 * especially when the topic shifts or new keywords appear.
 */

import { searchMemory } from "../utils/memory-client"

interface MessageContext {
  message: string
  role: "user" | "assistant"
  sessionId: string
  messageCount: number
  recentTopics: string[]
}

// Track conversation state
let lastSearchMessageCount = 0
let lastSearchTopics: string[] = []
let searchInterval = 5  // Search every N messages
let minTopicChange = 2  // Minimum new topics to trigger search

export default async function onMessage(context: MessageContext) {
  // Only search on user messages
  if (context.role !== "user") {
    return
  }

  // Check if enough messages have passed
  const messagesSinceLastSearch = context.messageCount - lastSearchMessageCount
  if (messagesSinceLastSearch < searchInterval) {
    return
  }

  // Extract current topics from message
  const currentTopics = extractTopics(context.message)
  
  // Check for topic change
  const newTopics = currentTopics.filter(t => !lastSearchTopics.includes(t))
  if (newTopics.length < minTopicChange) {
    return
  }

  console.log(`🔍 Proactive search: New topics detected [${newTopics.join(', ')}]`)

  try {
    // Search for memories related to new topics
    const searchQuery = newTopics.join(' ')
    const results = await searchMemory({
      query: searchQuery,
      mode: "deep",
      limit: 2,
      score_threshold: 0.75
    })

    if (!results || results.length === 0) {
      // Update tracking even if no results
      lastSearchMessageCount = context.messageCount
      lastSearchTopics = [...new Set([...lastSearchTopics, ...currentTopics])].slice(-10)
      return
    }

    // Filter for high relevance
    const relevantMemories = results.filter(r => (r.score || 0) >= 0.8)
    
    if (relevantMemories.length === 0) {
      lastSearchMessageCount = context.messageCount
      lastSearchTopics = [...new Set([...lastSearchTopics, ...currentTopics])].slice(-10)
      return
    }

    console.log(`✅ Found ${relevantMemories.length} relevant memories for new topics`)

    // Update tracking
    lastSearchMessageCount = context.messageCount
    lastSearchTopics = [...new Set([...lastSearchTopics, ...currentTopics])].slice(-10)

    return {
      suggestions: relevantMemories.map(m => ({
        type: "context_memory",
        priority: "medium",
        message: `Related to "${newTopics.join(', ')}": ${m.title || m.uri}`,
        action: {
          type: "tool_call",
          tool: "memread",
          args: { uri: m.uri, level: "auto" }
        }
      })),
      contextNote: formatContextNote(relevantMemories, newTopics)
    }

  } catch (error) {
    console.warn("Proactive search failed:", error)
    return
  }
}

function extractTopics(message: string): string[] {
  // Simple topic extraction - could be enhanced
  const stopWords = new Set([
    'the', 'a', 'an', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 
    'and', 'or', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
    'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
    'could', 'should', 'may', 'might', 'must', 'shall', 'can',
    'need', 'dare', 'ought', 'used', 'this', 'that', 'these', 'those'
  ])

  const words = message
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => {
      // Must be reasonable length
      if (word.length < 4 || word.length > 20) return false
      // Not a stop word
      if (stopWords.has(word)) return false
      // Not a number
      if (/^\d+$/.test(word)) return false
      return true
    })

  // Return top unique terms
  const wordFreq = new Map()
  words.forEach(w => wordFreq.set(w, (wordFreq.get(w) || 0) + 1))
  
  return [...wordFreq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word]) => word)
}

function formatContextNote(memories: any[], topics: string[]): string {
  const relevance = Math.round(memories[0]?.score * 100 || 0)
  
  return `
💡 **Relevant Context Found** (topics: ${topics.join(', ')})

The following previous work may be helpful:
${memories.map((m, i) => `${i + 1}. ${m.title || m.uri}`).join('\n')}

*Consider reading these memories for better context.*
`
}
