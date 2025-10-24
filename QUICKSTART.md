# Smart FAQ Assistant - Quick Start Guide

## What You've Got

A complete Next.js application implementing:
✅ RAG (Retrieval-Augmented Generation) with knowledge_base.txt
✅ User memory (concise vs detailed preferences)
✅ Clean chat interface
✅ OpenAI GPT-4o integration
✅ Persistent storage with lowdb

## Getting Started in 3 Steps

### Step 1: Install
```bash
cd smart-faq-mvp
npm install
```

### Step 2: Configure
```bash
# Copy the example env file
cp .env.example .env

# Edit .env and add your OpenAI API key:
# OPENAI_API_KEY=sk-your-actual-key-here
```

### Step 3: Run
```bash
npm run dev
```

Visit: http://localhost:3000

## Try These Examples

1. **Test RAG**: "What is the refund policy?"
2. **Set Memory**: "I want concise answers"
3. **Ask Again**: "What are the hardware requirements?"
   → Notice the response is now concise!
4. **Test Edge Case**: "What's the weather today?"
   → Should say it can't answer (not in knowledge base)

## Key Files to Understand

- `pages/api/chat.ts` - Main logic (RAG + Memory + OpenAI)
- `lib/rag.ts` - RAG retrieval algorithm
- `lib/memory.ts` - User preference storage
- `knowledge_base.txt` - Your FAQ content
- `pages/index.tsx` - Chat UI

## Customization

### Add More FAQs
Edit `knowledge_base.txt` and add numbered sections

### Change Response Style
Modify the system message in `pages/api/chat.ts`

### Use Different Model
Change `model: 'gpt-4o'` to another OpenAI model

## Architecture Overview

```
User Query
    ↓
1. Detect preference phrase ("I want concise...")
    ↓
2. Retrieve preference from memory (lowdb)
    ↓
3. RAG: Search knowledge_base.txt
    ↓
4. Build prompt: System + Memory + RAG + History + Query
    ↓
5. Send to OpenAI GPT-4o
    ↓
6. Return answer to user
    ↓
7. Save new preference if detected
```

## Troubleshooting

**"OpenAI API key not configured"**
→ Make sure `.env` file exists with your API key

**"No relevant information found"**
→ The RAG system couldn't find matching content. Add more to knowledge_base.txt

**Memory not persisting**
→ Check that `db.json` is being created in the project root

## Next Steps

1. ✅ Get it running locally
2. Customize `knowledge_base.txt` for your use case
3. Test the RAG and memory features
4. Read `claude.md` for alternative patterns
5. Explore vector-based RAG for production

Happy building! 🚀
