import { JSONFilePreset } from 'lowdb/node';
import path from 'path';

interface UserPreference {
  userId: string;
  preference: 'concise' | 'detailed';
  updatedAt: string;
}

interface Database {
  preferences: UserPreference[];
}

const dbPath = path.join(process.cwd(), 'db.json');

let db: Awaited<ReturnType<typeof JSONFilePreset<Database>>> | null = null;

async function getDb() {
  if (!db) {
    db = await JSONFilePreset<Database>(dbPath, { preferences: [] });
  }
  return db;
}

export async function getUserPreference(userId: string): Promise<'concise' | 'detailed' | null> {
  const database = await getDb();
  const userPref = database.data.preferences.find(p => p.userId === userId);
  return userPref?.preference || null;
}

export async function saveUserPreference(userId: string, preference: 'concise' | 'detailed'): Promise<void> {
  const database = await getDb();
  const existingIndex = database.data.preferences.findIndex(p => p.userId === userId);
  
  const newPref: UserPreference = {
    userId,
    preference,
    updatedAt: new Date().toISOString()
  };

  if (existingIndex >= 0) {
    database.data.preferences[existingIndex] = newPref;
  } else {
    database.data.preferences.push(newPref);
  }

  await database.write();
}

export async function clearUserPreference(userId: string): Promise<void> {
  const database = await getDb();
  database.data.preferences = database.data.preferences.filter(p => p.userId !== userId);
  await database.write();
}
