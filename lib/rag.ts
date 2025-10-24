import fs from 'fs';
import path from 'path';

/**
 * Simple keyword-based RAG retrieval
 * Searches knowledge_base.txt for relevant fragments based on user query
 */
export function retrieveRelevantFragments(userMessage: string, maxFragments: number = 3): string {
  const kbPath = path.join(process.cwd(), 'knowledge_base.txt');
  const knowledgeBase = fs.readFileSync(kbPath, 'utf8');

  // Split into sections (numbered items)
  const sections = knowledgeBase.split(/\n(?=\d+\.\s)/);
  
  // Extract keywords from user message (simple tokenization)
  const keywords = userMessage
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter(word => word.length > 3); // ignore short words

  // Score each section by keyword matches
  const scoredSections = sections.map(section => {
    const sectionLower = section.toLowerCase();
    let score = 0;
    
    keywords.forEach(keyword => {
      // Count occurrences of each keyword
      const matches = (sectionLower.match(new RegExp(keyword, 'g')) || []).length;
      score += matches;
    });

    return { section: section.trim(), score };
  });

  // Sort by score descending and take top fragments
  const topFragments = scoredSections
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxFragments)
    .map(s => s.section);

  // If no matches found, return a note
  if (topFragments.length === 0) {
    return "No relevant information found in knowledge base.";
  }

  return topFragments.join('\n\n');
}

/**
 * Format recent messages for context
 */
export function formatRecentMessages(messages: Array<{ role: string; content: string }>, maxMessages: number = 5): string {
  const recent = messages.slice(-maxMessages);
  return recent.map(msg => `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.content}`).join('\n');
}
