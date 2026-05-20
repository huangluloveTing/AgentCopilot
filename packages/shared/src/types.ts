/** LLM Provider profile configuration */
export interface LLMProfile {
  id: string;
  label: string;
  provider: "anthropic" | "openai" | "openai-compatible";
  apiKey: string;
  baseUrl: string;
  model: string;
  default?: boolean;
}

/** Application configuration (YAML) */
export interface AppConfig {
  profiles: LLMProfile[];
  activeProfile: string;
}

/** Document frontmatter stored in markdown files */
export interface DocFrontmatter {
  id: string;
  title: string;
  summary: string;
  type: "note" | "spec" | "decision" | "research" | "daily";
  tags: string[];
  created: string;
  updated: string;
  related?: string[];
}

/** AI-suggested document draft */
export interface SuggestedDoc {
  title: string;
  summary: string;
  type: DocFrontmatter["type"];
  dir: string;
  content: string;
}

/** Skill metadata (from frontmatter) */
export interface SkillMeta {
  name: string;
  description: string;
  triggers: string[];
  type: "builtin" | "user";
  version: string;
  path: string;
}

/** Skill with full body content */
export interface SkillDetail extends SkillMeta {
  body: string;
}

/** Subagent task definition */
export interface SubagentTask {
  id: string;
  task: string;
  skill?: string;
  profile?: string;
  status: "pending" | "running" | "done" | "error";
  result?: string;
}

/** Document entry returned from index scan */
export interface DocEntry {
  frontmatter: DocFrontmatter;
  path: string;
}
