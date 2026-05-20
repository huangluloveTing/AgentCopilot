export interface LLMProfile {
  id: string;
  label: string;
  provider: "anthropic" | "openai" | "openai-compatible";
  apiKey: string;
  baseUrl: string;
  model: string;
  default?: boolean;
}

export interface AppConfig {
  profiles: LLMProfile[];
  activeProfile: string;
}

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

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  suggestedDoc?: SuggestedDoc;
}

export interface SuggestedDoc {
  title: string;
  summary: string;
  type: DocFrontmatter["type"];
  dir: string;
  content: string;
}

export interface SkillMeta {
  name: string;
  description: string;
  triggers: string[];
  type: "builtin" | "user";
  version: string;
}

export interface SubagentTask {
  id: string;
  task: string;
  skill?: string;
  profile?: string;
  status: "pending" | "running" | "done" | "error";
  result?: string;
}
