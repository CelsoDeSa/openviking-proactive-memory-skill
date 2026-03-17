/**
 * Memory Client Utility
 * 
 * Helper module to search and retrieve memories from OpenViking
 */

interface SearchOptions {
  query: string
  mode?: "auto" | "fast" | "deep"
  limit?: number
  score_threshold?: number
  target_uri?: string
}

interface MemoryResult {
  uri: string
  title?: string
  abstract?: string
  context_type: "memory" | "resource" | "skill"
  score?: number
  level?: number
  match_reason?: string
}

/**
 * Search OpenViking for relevant memories
 */
export async function searchMemory(options: SearchOptions): Promise<MemoryResult[]> {
  try {
    // This simulates calling @memsearch
    // In practice, OpenCode will provide a way to call tools from skills
    
    const results = await callMemsearchTool({
      query: options.query,
      mode: options.mode || "auto",
      limit: options.limit || 5,
      score_threshold: options.score_threshold,
      target_uri: options.target_uri
    })

    return parseSearchResults(results)
  } catch (error) {
    console.error("Memory search failed:", error)
    return []
  }
}

/**
 * Read a specific memory by URI
 */
export async function readMemory(uri: string, level: string = "auto"): Promise<string> {
  try {
    const result = await callMemreadTool({
      uri,
      level
    })
    return result
  } catch (error) {
    console.error("Memory read failed:", error)
    return ""
  }
}

/**
 * Browse memories at a URI
 */
export async function browseMemory(uri: string, view: string = "list"): Promise<any[]> {
  try {
    const result = await callMembrowseTool({
      uri,
      view,
      recursive: view === "list"
    })
    return result
  } catch (error) {
    console.error("Memory browse failed:", error)
    return []
  }
}

// Placeholder functions - OpenCode will provide actual implementations
// These represent what the skill expects from the OpenCode runtime

async function callMemsearchTool(args: any): Promise<any> {
  // In actual OpenCode, this would be: return await tools.memsearch(args)
  // For now, we assume OpenCode provides a global tools object or similar
  
  if (typeof globalThis !== 'undefined' && (globalThis as any).tools?.memsearch) {
    return await (globalThis as any).tools.memsearch(args)
  }
  
  // Fallback: simulate a search
  console.warn("memsearch tool not available in skill context")
  return { memories: [], resources: [], skills: [], total: 0 }
}

async function callMemreadTool(args: any): Promise<string> {
  if (typeof globalThis !== 'undefined' && (globalThis as any).tools?.memread) {
    return await (globalThis as any).tools.memread(args)
  }
  
  console.warn("memread tool not available in skill context")
  return ""
}

async function callMembrowseTool(args: any): Promise<any> {
  if (typeof globalThis !== 'undefined' && (globalThis as any).tools?.membrowse) {
    return await (globalThis as any).tools.membrowse(args)
  }
  
  console.warn("membrowse tool not available in skill context")
  return []
}

function parseSearchResults(result: any): MemoryResult[] {
  if (!result) return []
  
  const allResults: MemoryResult[] = []
  
  if (result.memories) {
    allResults.push(...result.memories.map((m: any) => ({ ...m, context_type: "memory" })))
  }
  if (result.resources) {
    allResults.push(...result.resources.map((r: any) => ({ ...r, context_type: "resource" })))
  }
  if (result.skills) {
    allResults.push(...result.skills.map((s: any) => ({ ...s, context_type: "skill" })))
  }
  
  return allResults.sort((a, b) => (b.score || 0) - (a.score || 0))
}
