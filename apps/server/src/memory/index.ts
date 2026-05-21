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
      title TEXT NOT NULL DEFAULT '新会话',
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

// ── Thread operations ──

export interface ThreadRow {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export function listThreads(): ThreadRow[] {
  const d = getMemoryDb();
  return d
    .query("SELECT id, title, created_at, updated_at FROM sessions ORDER BY updated_at DESC")
    .all() as ThreadRow[];
}

export function createThread(id?: string): ThreadRow {
  const d = getMemoryDb();
  const threadId = id || `thread-${Date.now()}`;
  d.run("INSERT INTO sessions (id) VALUES (?)", [threadId]);
  return d
    .query("SELECT id, title, created_at, updated_at FROM sessions WHERE id = ?")
    .get(threadId) as ThreadRow;
}

export function updateThreadTitle(id: string, title: string): void {
  const d = getMemoryDb();
  d.run("UPDATE sessions SET title = ?, updated_at = datetime('now') WHERE id = ?", [title, id]);
}

export function deleteThread(id: string): void {
  const d = getMemoryDb();
  d.run("DELETE FROM conversation_turns WHERE session_id = ?", [id]);
  d.run("DELETE FROM sessions WHERE id = ?", [id]);
}

// ── Message operations ──

export interface MessageRow {
  id: number;
  session_id: string;
  role: string;
  content: string;
  created_at: string;
}

export function getMessages(threadId: string): MessageRow[] {
  const d = getMemoryDb();
  return d
    .query("SELECT id, session_id, role, content, created_at FROM conversation_turns WHERE session_id = ? ORDER BY id ASC")
    .all(threadId) as MessageRow[];
}

export function saveMessage(threadId: string, role: string, content: string): void {
  const d = getMemoryDb();
  d.run(
    "INSERT INTO conversation_turns (session_id, role, content) VALUES (?, ?, ?)",
    [threadId, role, content]
  );
  d.run("UPDATE sessions SET updated_at = datetime('now') WHERE id = ?", [threadId]);
}

// ── User preferences ──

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
