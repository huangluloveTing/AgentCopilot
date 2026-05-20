import { getConfig, saveConfig } from "../config";
import type { LLMProfile } from "@agentcopilot/shared";

export type { LLMProfile };

function resolveApiKey(apiKey: string): string {
  if (apiKey.startsWith("${") && apiKey.endsWith("}")) {
    const envVar = apiKey.slice(2, -1);
    return process.env[envVar] || apiKey;
  }
  return apiKey;
}

export async function getProfiles(): Promise<LLMProfile[]> {
  const config = await getConfig();
  return config.profiles.map((p) => ({
    ...p,
    apiKey: p.apiKey, // Don't leak resolved key
  }));
}

export async function getActiveProfile(): Promise<LLMProfile | null> {
  const config = await getConfig();
  const active = config.profiles.find((p) => p.id === config.activeProfile)
    || config.profiles[0];
  return active || null;
}

export async function setActiveProfile(profileId: string): Promise<void> {
  const config = await getConfig();
  if (!config.profiles.find((p) => p.id === profileId)) {
    throw new Error(`Profile "${profileId}" not found`);
  }
  config.activeProfile = profileId;
  await saveConfig(config);
}

export async function getResolvedApiKey(profile: LLMProfile): Promise<string> {
  return resolveApiKey(profile.apiKey);
}

/**
 * Creates an LLM client for the active profile.
 * Phase 2: 将对接 @anthropic-ai/sdk 和 openai SDK
 */
export async function createLLMClient() {
  const profile = await getActiveProfile();
  if (!profile) {
    throw new Error("No LLM profile configured");
  }
  // Phase 2: SDK client 将在后续阶段使用 apiKey
  void await getResolvedApiKey(profile);

  return {
    profile,
    // Phase 2: return actual SDK client
    async chat(messages: { role: string; content: string }[]) {
      return {
        role: "assistant" as const,
        content: `[占位] 已收到 ${messages.length} 条消息，模型: ${profile.model}`,
      };
    },
  };
}
