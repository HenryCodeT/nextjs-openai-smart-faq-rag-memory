import type { NextApiRequest, NextApiResponse } from 'next';
import { clearUserPreference } from '../../lib/memory';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<{ success: boolean } | { error: string }>
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'Missing userId' });
    }

    await clearUserPreference(userId);

    res.status(200).json({ success: true });

  } catch (error) {
    console.error('Clear preference error:', error);
    res.status(500).json({ 
      error: error instanceof Error ? error.message : 'Internal server error' 
    });
  }
}
