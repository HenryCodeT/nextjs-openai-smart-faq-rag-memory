# claude.md: Claude-style Alternative Agent Design

## Memory Pattern (Claude "Clean Slate")
- Default context: System Message + Recent Messages only.
- Memory is **conditional**: user preferences (concise/detailed) are NOT injected by default.
- Memory is retrieved via an explicit **Tool** (on-demand), e.g. `get_user_preference`.

## Tool Definition
```json
{
  "name": "get_user_preference",
  "description": "Return the user's response format preference: 'concise' or 'detailed'.",
  "parameters": {
    "user_id": {"type": "string", "required": true}
  }
}
```

## Prompt/Agent Flow
1. System Message: instruct assistant to use `[RAG INFORMATION]` or data from `get_user_preference`.
2. If the agent detects the question needs prior knowledge of the user's preference, call `get_user_preference`.
3. RAG retrieval: perform a full-text search on `knowledge_base.txt` and inject the found fragment(s) under `[RAG INFORMATION]`.
4. Return the composed answer. Only call memory/tool when needed.

## Rationale
- Minimizes tokens by fetching memory and RAG only on demand.
- Simulates Claude's approach to active memory retrieval via tools.
