import * as SQLite from 'expo-sqlite';
import { createRepository } from './repository';

export async function openRepository() {
  const db = await SQLite.openDatabaseAsync('diet-recommendation.db');
  const repository = createRepository(db);
  try { await repository.initialize(); return repository; }
  catch (error) { await db.closeAsync(); throw error; }
}
