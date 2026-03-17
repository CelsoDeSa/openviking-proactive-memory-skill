# OpenViking Proactive Memory Skill for OpenCode

This OpenCode Skill automatically retrieves and injects relevant OpenViking memories to enhance your agent's context awareness throughout conversations.

## ✨ What It Does

### 1. **Automatic Memory Retrieval on Session Start**
When you open a new OpenCode session, the skill automatically searches OpenViking for:
- Memories related to your current project/workspace
- Previous work in similar contexts
- Relevant skills and resources

### 2. **Smart Context Injection**
Before you even ask a question, the skill:
- Searches multiple relevant queries
- Ranks memories by relevance
- Injects the most relevant context into the system prompt
- Suggests memories you might want to read

### 3. **Pre-Tool Context Checks**
Before executing significant actions (write_file, edit_file, refactor), the skill:
- Checks if similar work has been done before
- Warns you about related memories
- Suggests reading previous context to avoid mistakes

### 4. **Topic-Aware Periodic Search**
During long conversations, when topics shift:
- Detects new keywords and themes
- Searches for memories related to new topics
- Suggests relevant context automatically

## 🚀 Installation

### Step 1: Copy to OpenCode Skills Directory
```bash
# From your OpenViking fork or this repo
cp -r skills/openviking-proactive-memory ~/.config/opencode/skills/

# Or manually copy the files:
# ~/.config/opencode/skills/openviking-proactive-memory/
# ├── skill.json
# ├── hooks/
# │   ├── on_start.ts
# │   ├── before_tool.ts
# │   └── on_message.ts
# └── utils/
#     └── memory-client.ts
```

### Step 2: Enable the Skill
Add to your OpenCode configuration (`~/.config/opencode/opencode.json`):
```json
{
  "skills": ["openviking-proactive-memory"]
}
```

### Step 3: Configure (Optional)
Edit `~/.config/opencode/skills/openviking-proactive-memory/skill.json`:
```json
{
  "config": {
    "auto_search_on_start": true,        // Search when session starts
    "search_interval_messages": 5,       // Search every N messages
    "max_memories_to_inject": 3,         // Max memories in context
    "min_relevance_score": 0.7,          // Minimum relevance threshold
    "search_categories": ["memories", "resources", "skills"]
  }
}
```

## 🎯 How It Works

### Example 1: Starting a Session
```
[You open OpenCode in ~/projects/my-app]

🔍 Proactive Memory: Searching for relevant context...
✅ Found 3 relevant memories

[System prompt now includes:]
## Relevant Context from Previous Sessions

1. **[MEMORY]** Authentication Implementation Guide (relevance: 92%)
   - JWT token handling, session management patterns
   - URI: `viking://agent/memories/auth-patterns`

2. **[RESOURCE]** React Best Practices (relevance: 85%)
   - Component architecture patterns from previous project
   - URI: `viking://resources/react-patterns`

[Your agent now knows about previous auth work without you asking!]
```

### Example 2: Before Making Changes
```
[You ask: "Create a login component"]

🔍 Checking memories before write_file...
⚠️  Found 2 highly relevant memories. Consider reviewing them.

⚠️  **Relevant Previous Work Detected**

Before proceeding with write_file, consider reviewing:
- Authentication flow patterns
- Form validation best practices

You can read them with: @memread uri="<uri>"
```

### Example 3: Topic Shift Detection
```
[After 5 messages about UI components...]

You: "Now let's implement the API endpoints"

🔍 Proactive search: New topics detected [api, endpoints, backend]
✅ Found 2 relevant memories for new topics

💡 **Relevant Context Found** (topics: api, endpoints)

The following previous work may be helpful:
1. REST API Design Patterns
2. Error Handling in Express.js
```

## ⚙️ Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `auto_search_on_start` | boolean | `true` | Search memories when session starts |
| `search_interval_messages` | number | `5` | Minimum messages between searches |
| `max_memories_to_inject` | number | `3` | Maximum memories in system prompt |
| `min_relevance_score` | number | `0.7` | Minimum relevance (0.0-1.0) |
| `search_categories` | string[] | `["memories", "resources", "skills"]` | Which categories to search |

## 🔧 Advanced Usage

### Custom Search Queries
The skill generates search queries from:
- Project/workspace names
- Directory structure
- Your initial messages
- Recent conversation topics

### Tool-Specific Interventions
The skill intervenes before these tools:
- `write_file` - Checks for related file patterns
- `edit_file` - Warns about previous similar edits
- `create_component` - Suggests component patterns
- `refactor` - References previous refactors
- `implement_feature` - Finds related feature docs
- `fix_bug` - Searches for similar bug fixes

## 📊 Performance Impact

- **On Start:** 1-2 search calls (cached results)
- **Per Message:** ~0.1ms if no search needed
- **Periodic Search:** Every 5 messages, only if topics change
- **Memory Usage:** Minimal (<1MB)

## 🐛 Troubleshooting

### Skill not loading?
1. Check OpenCode version (requires v1.2.27+)
2. Verify skill path: `~/.config/opencode/skills/openviking-proactive-memory/`
3. Check OpenCode logs for errors

### No memories found?
1. Ensure OpenViking server is running: `openviking-server`
2. Check you have memories committed: `@memcommit` in previous sessions
3. Verify OpenViking config has correct API keys

### Too many/too few suggestions?
1. Adjust `min_relevance_score` in skill.json
2. Change `search_interval_messages` to search more/less often
3. Modify `max_memories_to_inject` to show more/less context

## 🤝 Integration with OpenViking Plugin

This skill works alongside the [OpenViking Memory Plugin](https://github.com/volcengine/OpenViking/tree/main/examples/opencode-memory-plugin):

- **Plugin:** Provides the core `memsearch`, `memread`, `membrowse`, `memcommit` tools
- **Skill:** Automatically decides WHEN to use those tools and injects results

Both are needed for the full proactive memory experience!

## 📝 License

Apache 2.0 - Same as OpenViking

## 🙏 Attribution

Built on top of the [OpenViking Memory Plugin](https://github.com/volcengine/OpenViking) by the OpenViking team.
