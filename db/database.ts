import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';

export type Mantra = {
  id: string;
  tradition_id: string;
  deity: string;
  sanskrit: string;
  transliteration: string;
  meaning: string;
  recommended_count: number;
};

export type SessionHistory = {
  id: string;
  mantra_id: string;
  count: number;
  duration_seconds: number;
  completed_at: string; // ISO8601
};

export type DailyStat = {
  date: string;
  total_count: number;
  session_count: number;
};

export type Sankalpa = {
  id: string;
  mantra_id: string;
  mantra_name: string;
  target_count: number;
  current_count: number;
  duration_days: number;
  start_date: string;
  end_date: string;
  status: 'active' | 'completed' | 'paused';
  created_at: string;
};

const BUILT_IN_MANTRAS: Mantra[] = [
  {
    id: 'om',
    tradition_id: 'hindu',
    deity: 'Shiva',
    sanskrit: 'ॐ',
    transliteration: 'Om',
    meaning: 'The primordial sound of the universe',
    recommended_count: 108,
  },
  {
    id: 'shiva_panchakshari',
    tradition_id: 'hindu',
    deity: 'Shiva',
    sanskrit: 'ॐ नमः शिवाय',
    transliteration: 'Om Namah Shivaya',
    meaning: 'Adoration to Lord Shiva',
    recommended_count: 108,
  },
  {
    id: 'ganesh_mool',
    tradition_id: 'hindu',
    deity: 'Ganesh',
    sanskrit: 'ॐ गं गणपतये नमः',
    transliteration: 'Om Gam Ganapataye Namaha',
    meaning: 'Salutations to the remover of obstacles',
    recommended_count: 108,
  },
  {
    id: 'gayatri',
    tradition_id: 'hindu',
    deity: 'Devi',
    sanskrit: 'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्',
    transliteration: 'Om Bhur Bhuva Svaha Tat Savitur Varenyam',
    meaning: 'May the divine light of the Supreme awaken our intellect',
    recommended_count: 108,
  },
];

type PracticeProgressSnapshot = {
  currentStreak: number;
  bestStreak: number;
  lastSessionDate: string;
};

async function ensureBuiltInMantras(db: SQLite.SQLiteDatabase) {
  const countResult = await db.getAllAsync<{ count: number }>('SELECT COUNT(*) as count FROM mantras');
  if (countResult[0]?.count !== 0) return;

  for (const mantra of BUILT_IN_MANTRAS) {
    await db.runAsync(
      'INSERT INTO mantras (id, tradition_id, deity, sanskrit, transliteration, meaning, recommended_count) VALUES (?, ?, ?, ?, ?, ?, ?)',
      mantra.id,
      mantra.tradition_id,
      mantra.deity,
      mantra.sanskrit,
      mantra.transliteration,
      mantra.meaning,
      mantra.recommended_count
    );
  }
}

function getDateOnly(date: Date) {
  return date.toISOString().split('T')[0];
}

function calculatePracticeProgressSnapshot(dateStrings: string[]): PracticeProgressSnapshot {
  const uniqueDates = [...new Set(dateStrings)].sort();
  if (uniqueDates.length === 0) {
    return { currentStreak: 0, bestStreak: 0, lastSessionDate: '' };
  }

  let bestStreak = 1;
  let runningStreak = 1;

  for (let index = 1; index < uniqueDates.length; index += 1) {
    const previousDate = new Date(uniqueDates[index - 1]);
    const currentDate = new Date(uniqueDates[index]);
    const dayDiff = Math.round((currentDate.getTime() - previousDate.getTime()) / 86400000);

    if (dayDiff === 1) {
      runningStreak += 1;
    } else {
      runningStreak = 1;
    }

    bestStreak = Math.max(bestStreak, runningStreak);
  }

  let currentStreak = 1;
  for (let index = uniqueDates.length - 1; index > 0; index -= 1) {
    const currentDate = new Date(uniqueDates[index]);
    const previousDate = new Date(uniqueDates[index - 1]);
    const dayDiff = Math.round((currentDate.getTime() - previousDate.getTime()) / 86400000);

    if (dayDiff !== 1) break;
    currentStreak += 1;
  }

  return {
    currentStreak,
    bestStreak,
    lastSessionDate: uniqueDates[uniqueDates.length - 1],
  };
}

export async function getPracticeProgressSnapshot(): Promise<PracticeProgressSnapshot> {
  const db = await openDatabase();
  const dailyRows = await db.getAllAsync<{ date: string }>('SELECT date FROM daily_stats ORDER BY date ASC');
  return calculatePracticeProgressSnapshot(dailyRows.map((row) => row.date));
}

export async function clearPracticeDataForTesting() {
  const db = await openDatabase();
  await db.execAsync('DELETE FROM sessions; DELETE FROM daily_stats; DELETE FROM sankalpas;');
}

export async function resetDatabaseForFreshStart() {
  const db = await openDatabase();
  await clearPracticeDataForTesting();
  await db.runAsync("DELETE FROM mantras WHERE tradition_id = 'custom'");
  await ensureBuiltInMantras(db);
}

export async function seedMockHistoryForTesting(): Promise<PracticeProgressSnapshot> {
  const db = await openDatabase();
  await ensureBuiltInMantras(db);
  await clearPracticeDataForTesting();

  const today = new Date();
  const mantraIds = BUILT_IN_MANTRAS.map((mantra) => mantra.id);
  const seededDates: string[] = [];

  for (let i = 0; i < 90; i += 1) {
    if (Math.random() > 0.7) continue;

    const day = new Date(today);
    day.setDate(today.getDate() - i);
    const dateStr = getDateOnly(day);
    seededDates.push(dateStr);

    const sessionsToday = Math.floor(Math.random() * 3) + 1;
    let totalCount = 0;

    for (let sessionIndex = 0; sessionIndex < sessionsToday; sessionIndex += 1) {
      const countOptions = [27, 54, 108, 108, 108];
      const count = countOptions[Math.floor(Math.random() * countOptions.length)];
      totalCount += count;

      const completedAt = new Date(day);
      completedAt.setHours(8 + Math.floor(Math.random() * 10), 0, 0, 0);

      await db.runAsync(
        'INSERT INTO sessions (id, mantra_id, count, duration_seconds, completed_at) VALUES (?, ?, ?, ?, ?)',
        `mock_${i}_${sessionIndex}`,
        mantraIds[Math.floor(Math.random() * mantraIds.length)],
        count,
        count * 2,
        completedAt.toISOString()
      );
    }

    await db.runAsync(
      'INSERT INTO daily_stats (date, total_count, session_count) VALUES (?, ?, ?)',
      dateStr,
      totalCount,
      sessionsToday
    );
  }

  return calculatePracticeProgressSnapshot(seededDates);
}

let _db: SQLite.SQLiteDatabase | null = null;
let _dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function openDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (Platform.OS === 'web') {
    return {
      execAsync: async () => {},
      getAllAsync: async <T>() => [] as T[],
      getFirstAsync: async <T>() => null as T | null,
      runAsync: async () => ({ lastInsertRowId: 0, changes: 0 }),
      closeAsync: async () => {},
    } as any;
  }

  // Return the cached instance immediately
  if (_db) return _db;

  // If already opening, wait for that promise (don't open twice)
  if (_dbPromise) return _dbPromise;

  _dbPromise = SQLite.openDatabaseAsync('jaapsathi.db').then(db => {
    _db = db;
    _dbPromise = null;
    return db;
  });

  return _dbPromise;
}

export async function initDatabase() {
  const db = await openDatabase();
  
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    
    CREATE TABLE IF NOT EXISTS mantras (
      id TEXT PRIMARY KEY,
      tradition_id TEXT NOT NULL,
      deity TEXT NOT NULL,
      sanskrit TEXT NOT NULL,
      transliteration TEXT NOT NULL,
      meaning TEXT NOT NULL,
      recommended_count INTEGER DEFAULT 108
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      mantra_id TEXT NOT NULL,
      count INTEGER NOT NULL,
      duration_seconds INTEGER NOT NULL,
      completed_at TEXT NOT NULL,
      FOREIGN KEY (mantra_id) REFERENCES mantras(id)
    );

    CREATE TABLE IF NOT EXISTS daily_stats (
      date TEXT PRIMARY KEY,
      total_count INTEGER DEFAULT 0,
      session_count INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS sankalpas (
      id TEXT PRIMARY KEY,
      mantra_id TEXT NOT NULL,
      mantra_name TEXT NOT NULL,
      target_count INTEGER NOT NULL,
      current_count INTEGER DEFAULT 0,
      duration_days INTEGER NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      status TEXT DEFAULT 'active',
      created_at TEXT NOT NULL
    );
  `);

  await ensureBuiltInMantras(db);
}
