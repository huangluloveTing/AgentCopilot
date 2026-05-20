import { promises as fs } from "node:fs";
import { join } from "node:path";
import YAML from "yaml";
import type { LLMProfile } from "../llm";

const CONFIG_DIR = process.env.AGENTCOPILOT_DIR || join(process.env.HOME || "~", ".agentcopilot");
const CONFIG_PATH = join(CONFIG_DIR, "config.yaml");

interface AppConfig {
  profiles: LLMProfile[];
  activeProfile: string;
}

const DEFAULT_CONFIG: AppConfig = {
  profiles: [],
  activeProfile: "",
};

export async function getConfig(): Promise<AppConfig> {
  try {
    const raw = await fs.readFile(CONFIG_PATH, "utf-8");
    const parsed = YAML.parse(raw);
    return { ...DEFAULT_CONFIG, ...parsed };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

export async function saveConfig(config: AppConfig): Promise<void> {
  await fs.mkdir(CONFIG_DIR, { recursive: true });
  await fs.writeFile(CONFIG_PATH, YAML.stringify(config), "utf-8");
}

export { CONFIG_DIR, CONFIG_PATH };
