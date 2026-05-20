import { promises as fs } from "node:fs";
import { join, extname } from "node:path";
import { CONFIG_DIR } from "../config";
import type { DocFrontmatter, DocEntry } from "@agentcopilot/shared";

export type { DocFrontmatter, DocEntry };

const WORKSPACE_DIR = join(CONFIG_DIR, "workspace");

export async function ensureWorkspace(): Promise<void> {
  const dirs = ["notes", "specs", "decisions", "research", "daily"];
  for (const dir of dirs) {
    await fs.mkdir(join(WORKSPACE_DIR, dir), { recursive: true });
  }
}

export async function scanDocuments(dirFilter = "", query = ""): Promise<DocEntry[]> {
  await ensureWorkspace();
  const results: DocEntry[] = [];
  const scanDir = dirFilter ? join(WORKSPACE_DIR, dirFilter) : WORKSPACE_DIR;

  await scanRecursive(scanDir, results);

  if (query) {
    const q = query.toLowerCase();
    return results.filter(
      (d) =>
        d.frontmatter.summary.toLowerCase().includes(q) ||
        d.frontmatter.title.toLowerCase().includes(q) ||
        d.frontmatter.tags.some((t) => t.toLowerCase().includes(q))
    );
  }

  return results;
}

async function scanRecursive(dir: string, results: DocEntry[]): Promise<void> {
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) {
        await scanRecursive(fullPath, results);
      } else if (extname(entry.name) === ".md") {
        try {
          const doc = await parseDocument(fullPath);
          if (doc) results.push(doc);
        } catch {
          // Skip unparseable files
        }
      }
    }
  } catch {
    // Directory doesn't exist or can't be read
  }
}

async function parseDocument(path: string): Promise<DocEntry | null> {
  const raw = await fs.readFile(path, "utf-8");
  const match = raw.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return null;

  const parsed = JSON.parse(
    JSON.stringify(
      await import("yaml").then((m) => m.parse(match[1] || ""))
    )
  ) as DocFrontmatter;

  if (!parsed.id || !parsed.title || !parsed.summary) return null;

  return {
    frontmatter: {
      ...parsed,
      tags: parsed.tags || [],
      type: parsed.type || "note",
    },
    path,
  };
}

export async function getDocument(id: string): Promise<{ frontmatter: DocFrontmatter; content: string; path: string } | null> {
  const allDocs = await scanDocuments();
  const entry = allDocs.find((d) => d.frontmatter.id === id);
  if (!entry) return null;

  const raw = await fs.readFile(entry.path, "utf-8");
  const bodyMatch = raw.match(/^---\n[\s\S]*?\n---\n?([\s\S]*)$/);
  return {
    frontmatter: entry.frontmatter,
    content: bodyMatch?.[1]?.trim() || "",
    path: entry.path,
  };
}

export async function saveDocument(doc: {
  id: string;
  title: string;
  summary: string;
  type: DocFrontmatter["type"];
  tags: string[];
  content: string;
  dir: string;
}): Promise<DocEntry> {
  await ensureWorkspace();

  const now = new Date().toISOString();
  const frontmatter: DocFrontmatter = {
    id: doc.id,
    title: doc.title,
    summary: doc.summary,
    type: doc.type,
    tags: doc.tags,
    created: now,
    updated: now,
  };

  const yamlStr = [
    `id: ${frontmatter.id}`,
    `title: ${frontmatter.title}`,
    `summary: ${frontmatter.summary}`,
    `type: ${frontmatter.type}`,
    `tags: [${frontmatter.tags.join(", ")}]`,
    `created: ${frontmatter.created}`,
    `updated: ${frontmatter.updated}`,
  ].join("\n");

  const fileContent = `---\n${yamlStr}\n---\n\n${doc.content}`;
  const dirPath = join(WORKSPACE_DIR, doc.dir);
  await fs.mkdir(dirPath, { recursive: true });
  const filePath = join(dirPath, `${doc.id}.md`);
  await fs.writeFile(filePath, fileContent, "utf-8");

  return { frontmatter, path: filePath };
}
