import { Database } from "bun:sqlite";
import { join } from "node:path";
import { CONFIG_DIR } from "../config";

const DB_PATH = join(CONFIG_DIR, "memory.db");

let db: Database | null = null;

export function getMemoryDb(): Database {
  if (!db) {
    import("node:fs").then((fs) =>
      fs.mkdirSync(CONFIG_DIR, { recursive: true })
    );
    db = new Database(DB_PATH);
    db.exec("PRAGMA journal_mode = WAL");
    initSchema(db);
  }
  return db;
}

function initSchema(db: Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS conversation_turns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (session_id) REFERENCES sessions(id)
    );

    CREATE TABLE IF NOT EXISTS user_preferences (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS behavior_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      action TEXT NOT NULL,
      context TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

export interface BehaviorEntry {
  action: string;
  context?: string;
}

export function logBehavior(entry: BehaviorEntry): void {
  const d = getMemoryDb();
  d.run("INSERT INTO behavior_log (action, context) VALUES (?, ?)", [
    entry.action,
    entry.context || null,
  ]);
}

export function getPreference(key: string): string | null {
  const d = getMemoryDb();
  const row = d
    .query("SELECT value FROM user_preferences WHERE key = ?")
    .get(key) as { value: string } | null;
  return row?.value || null;
}

export function setPreference(key: string, value: string): void {
  const d = getMemoryDb();
  d.run(
    "INSERT INTO user_preferences (key, value, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')",
    [key, value]
  );
}
