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
    apiKey: p.apiKey,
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

export async function createProfile(profile: Omit<LLMProfile, "id"> & { id?: string }): Promise<LLMProfile> {
  const config = await getConfig();
  const id = profile.id || `profile-${Date.now()}`;

  const newProfile: LLMProfile = {
    ...profile,
    id,
    provider: profile.provider,
    apiKey: profile.apiKey,
    baseUrl: profile.baseUrl,
    model: profile.model,
    label: profile.label,
  };

  config.profiles.push(newProfile);

  // First profile automatically becomes active
  if (config.profiles.length === 1) {
    config.activeProfile = id;
    newProfile.default = true;
  }

  await saveConfig(config);
  return newProfile;
}

export async function updateProfile(id: string, updates: Partial<Omit<LLMProfile, "id">>): Promise<LLMProfile> {
  const config = await getConfig();
  const idx = config.profiles.findIndex((p) => p.id === id);
  if (idx === -1) {
    throw new Error(`Profile "${id}" not found`);
  }

  config.profiles[idx] = {
    ...config.profiles[idx]!,
    ...updates,
    id, // id is immutable
  };

  await saveConfig(config);
  return config.profiles[idx]!;
}

export async function deleteProfile(id: string): Promise<void> {
  const config = await getConfig();
  const idx = config.profiles.findIndex((p) => p.id === id);
  if (idx === -1) {
    throw new Error(`Profile "${id}" not found`);
  }

  config.profiles.splice(idx, 1);

  // If deleted profile was active, switch to first available
  if (config.activeProfile === id) {
    config.activeProfile = config.profiles[0]?.id || "";
  }

  await saveConfig(config);
}

export async function getResolvedApiKey(profile: LLMProfile): Promise<string> {
  return resolveApiKey(profile.apiKey);
}

export async function createLLMClient() {
  const profile = await getActiveProfile();
  if (!profile) {
    throw new Error("No LLM profile configured. Please add one in Settings.");
  }
  void await getResolvedApiKey(profile);

  return {
    profile,
    async chat(messages: { role: string; content: string }[]) {
      return {
        role: "assistant" as const,
        content: `[占位] 已收到 ${messages.length} 条消息，模型: ${profile.model}`,
      };
    },
  };
}
