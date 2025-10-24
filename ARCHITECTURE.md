# Smart FAQ Assistant - Architecture Diagram

## System Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER INTERFACE                          │
│                      (pages/index.tsx)                          │
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │ Chat Input   │  │ Message List │  │ Clear Button │        │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
└────────────────────────┬────────────────────────────────────────┘
                         │ POST /api/chat
                         │ { userId, message, recentMessages }
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│                      API LAYER                                  │
│                   (pages/api/chat.ts)                           │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ 1. PREFERENCE DETECTION                                  │  │
│  │    Pattern match: "I want concise/detailed"              │  │
│  └────────────────────┬─────────────────────────────────────┘  │
│                       │                                         │
│  ┌────────────────────▼─────────────────────────────────────┐  │
│  │ 2. MEMORY RETRIEVAL                                      │  │
│  │    getUserPreference(userId)                             │  │
│  │    → lib/memory.ts → db.json                            │  │
│  └────────────────────┬─────────────────────────────────────┘  │
│                       │                                         │
│  ┌────────────────────▼─────────────────────────────────────┐  │
│  │ 3. RAG RETRIEVAL                                         │  │
│  │    retrieveRelevantFragments(message)                    │  │
│  │    → lib/rag.ts → knowledge_base.txt                    │  │
│  │    • Tokenize query                                      │  │
│  │    • Score sections by keyword match                     │  │
│  │    • Return top 3 fragments                              │  │
│  └────────────────────┬─────────────────────────────────────┘  │
│                       │                                         │
│  ┌────────────────────▼─────────────────────────────────────┐  │
│  │ 4. PROMPT CONSTRUCTION                                   │  │
│  │    System Message                                        │  │
│  │    + [RESPONSE_PREFERENCE] (if exists)                   │  │
│  │    + [RAG INFORMATION]                                   │  │
│  │    + Recent Chat History                                 │  │
│  │    + User Question                                       │  │
│  │    + Assistant Instruction                               │  │
│  └────────────────────┬─────────────────────────────────────┘  │
│                       │                                         │
│                       ↓                                         │
└───────────────────────────────────────────────────────────────┘
                        │
                        ↓ OpenAI API Call
┌─────────────────────────────────────────────────────────────────┐
│                      OPENAI GPT-4o                              │
│                   (temperature: 0.0)                            │
│                                                                 │
│  Processes:                                                     │
│  • System constraints                                           │
│  • User preference                                              │
│  • RAG context                                                  │
│  • Chat history                                                 │
│  • Current question                                             │
│                                                                 │
└────────────────────────┬────────────────────────────────────────┘
                         │ Generated Response
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│                    RESPONSE HANDLING                            │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ 5. SAVE NEW PREFERENCE (if detected)                     │  │
│  │    saveUserPreference(userId, preference)                │  │
│  │    → lib/memory.ts → db.json                            │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ 6. RETURN RESPONSE                                       │  │
│  │    { answer, preferenceDetected }                        │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ↓ JSON Response
┌─────────────────────────────────────────────────────────────────┐
│                    USER SEES ANSWER                             │
│                   + Preference Badge                            │
└─────────────────────────────────────────────────────────────────┘
```

## Data Stores

```
┌──────────────────────┐
│ knowledge_base.txt   │  ← RAG Source (plaintext)
│                      │     • Numbered FAQ sections
│ 1. Hardware...       │     • Keyword searchable
│ 2. Refund Policy...  │     • Easy to update
│ 3. Class Schedule... │
└──────────────────────┘

┌──────────────────────┐
│ db.json (lowdb)      │  ← Memory Store
│                      │
│ {                    │     • Per-user preferences
│   "preferences": [   │     • Persistent across sessions
│     {                │     • Simple JSON format
│       "userId": "...",
│       "preference": "concise",
│       "updatedAt": "..."
│     }
│   ]
│ }
└──────────────────────┘

┌──────────────────────┐
│ localStorage         │  ← Client Storage
│                      │
│ smartfaq_userId      │     • UUID per browser
│                      │     • No cross-device sync
└──────────────────────┘
```

## Key Design Patterns

### RAG (Retrieval-Augmented Generation)
```
User Query → Extract Keywords → Search Knowledge Base 
→ Inject Relevant Fragments → Enhanced Prompt → Better Answer
```

### Memory Pattern
```
User Says Preference → Store in DB → Load on Each Request 
→ Inject into Prompt → Personalized Response
```

### Prompt Engineering (Strict Order)
```
1. System Role Definition
2. User Preference Context
3. Knowledge Base Facts (RAG)
4. Conversation History
5. Current Question
6. Final Instructions
```

## Alternative: Claude-Style Pattern (claude.md)

```
Default: Minimal Context (System + Recent Messages Only)

User Query → Agent Decides → Calls get_user_preference tool (if needed)
                          → Calls RAG tool (if needed)
                          → Generates response

Benefits: 
• Fewer tokens (on-demand only)
• More dynamic
• Tool-based architecture
```
