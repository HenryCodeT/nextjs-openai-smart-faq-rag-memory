import type { NextApiRequest, NextApiResponse } from 'next';
import OpenAI from 'openai';
import { getUserPreference, saveUserPreference } from '../../lib/memory';
import { retrieveRelevantFragments, formatRecentMessages } from '../../lib/rag';

interface ChatRequest {
  userId: string;
  message: string;
  recentMessages: Array<{ role: string; content: string }>;
}

interface ChatResponse {
  answer: string;
  preferenceDetected?: 'concise' | 'detailed';
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ChatResponse | { error: string }>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { userId, message, recentMessages }: ChatRequest = req.body;

    if (!userId || !message) {
      return res.status(400).json({ error: 'Missing userId or message' });
    }

    // Check for OpenAI API key
    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({ error: 'OpenAI API key not configured' });
    }

    // 1. Memory: Check stored user preference
    const preference = await getUserPreference(userId);

    // 2. Detect preference-setting phrases in user message
    let preferenceDetected: 'concise' | 'detailed' | undefined;
    const messageLower = message.toLowerCase();
    
    if (messageLower.includes('concise') && (messageLower.includes('want') || messageLower.includes('prefer'))) {
      preferenceDetected = 'concise';
      await saveUserPreference(userId, 'concise');
    } else if (messageLower.includes('detailed') && (messageLower.includes('want') || messageLower.includes('prefer'))) {
      preferenceDetected = 'detailed';
      await saveUserPreference(userId, 'detailed');
    }

    // 3. RAG: Retrieve relevant fragments from knowledge base
    const ragFragments = retrieveRelevantFragments(message);

    // 4. Build prompt in strict order
    const systemMessage = `You are the 'SmartFAQ-Bot' — a support assistant for the Bootcamp AI. Only answer using the [RAG INFORMATION] content and user preference. If no relevant RAG content exists, politely say you cannot answer and suggest contacting support.`;

    const memoryBlock = preference 
      ? `[RESPONSE_PREFERENCE]: The user prefers ${preference} responses. Format your answer accordingly.`
      : '';

    const ragBlock = `[RAG INFORMATION]:\n${ragFragments}`;

    const historyBlock = recentMessages && recentMessages.length > 0
      ? formatRecentMessages(recentMessages)
      : '';

    const userLine = `User: ${message}`;

    const assistantInstruction = `Answer now, referencing only the [RAG INFORMATION] and adapting to [RESPONSE_PREFERENCE] if specified.`;

    // Combine all parts
    const promptParts = [
      memoryBlock,
      ragBlock,
      historyBlock,
      userLine,
      assistantInstruction
    ].filter(Boolean);

    const userPrompt = promptParts.join('\n\n');

    // 5. Call OpenAI
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        { role: 'system', content: systemMessage },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.0,
      max_tokens: 500
    });

    const answer = completion.choices[0]?.message?.content || 'No response generated';

    // 6. Return response
    const response: ChatResponse = {
      answer,
      ...(preferenceDetected && { preferenceDetected })
    };

    res.status(200).json(response);

  } catch (error) {
    console.error('Chat API error:', error);
    res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Internal server error' 
    });
  }
}
