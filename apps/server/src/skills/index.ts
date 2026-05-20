import { promises as fs } from "node:fs";
import { join } from "node:path";
import { CONFIG_DIR } from "../config";
import type { SkillMeta, SkillDetail } from "@agentcopilot/shared";

const SKILLS_DIR = join(CONFIG_DIR, "skills");
// From apps/server/src/skills/ -> go up 4 levels to reach project root
const BUILTIN_SKILLS_DIR = join(import.meta.dirname || ".", "..", "..", "..", "..", "skills");

export type { SkillMeta, SkillDetail };

export async function listSkills(): Promise<SkillMeta[]> {
  const skills: SkillMeta[] = [];

  async function scan(dir: string, type: "builtin" | "user") {
    try {
      const entries = await fs.readdir(dir, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.isFile() && entry.name.endsWith(".md")) {
          const meta = await parseSkillFrontmatter(join(dir, entry.name), type);
          if (meta) skills.push(meta);
        }
      }
    } catch {
      // Directory not found
    }
  }

  await scan(BUILTIN_SKILLS_DIR, "builtin");
  await scan(SKILLS_DIR, "user");

  return skills;
}

async function parseSkillFrontmatter(
  path: string,
  type: "builtin" | "user"
): Promise<SkillMeta | null> {
  try {
    const raw = await fs.readFile(path, "utf-8");
    const match = raw.match(/^---\n([\s\S]*?)\n---/);
    if (!match) return null;
    const yaml = await import("yaml").then((m) => m.parse(match[1] || ""));
    if (!yaml.name || !yaml.description) return null;

    return {
      name: yaml.name,
      description: yaml.description,
      triggers: yaml.triggers || [],
      type,
      version: yaml.version || "1.0.0",
      path,
    };
  } catch {
    return null;
  }
}

export async function loadSkill(id: string): Promise<SkillDetail | null> {
  const skills = await listSkills();
  const meta = skills.find((s) => s.name === id || s.path === id);
  if (!meta) return null;

  const raw = await fs.readFile(meta.path, "utf-8");
  const bodyMatch = raw.match(/^---\n[\s\S]*?\n---\n?([\s\S]*)$/);

  return {
    ...meta,
    body: bodyMatch?.[1]?.trim() || "",
  };
}

export function matchSkillTrigger(
  skills: SkillMeta[],
  input: string
): SkillMeta | null {
  for (const skill of skills) {
    for (const trigger of skill.triggers) {
      if (input.includes(trigger)) {
        return skill;
      }
    }
  }
  return null;
}
