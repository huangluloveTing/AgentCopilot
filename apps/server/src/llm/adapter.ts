import type { LLMProfile } from "./index";

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface StreamChunk {
  type: "text_delta" | "text_done" | "error" | "done";
  content?: string;
  message?: string;
}

export interface LLMClient {
  streamChat(
    messages: ChatMessage[],
    signal?: AbortSignal
  ): AsyncGenerator<StreamChunk>;
  profile: LLMProfile;
}

export async function createLLMClient(): Promise<LLMClient> {
  const { getActiveProfile, getResolvedApiKey } = await import("./index");
  const profile = await getActiveProfile();
  if (!profile) {
    throw new Error("No LLM profile configured. Please add one in Settings.");
  }

  const resolvedKey = await getResolvedApiKey(profile);

  if (profile.provider === "anthropic") {
    const { createAnthropicClient } = await import("./providers/anthropic");
    return createAnthropicClient(profile, resolvedKey);
  }

  // openai and openai-compatible use the same adapter
  const { createOpenAIClient } = await import("./providers/openai");
  return createOpenAIClient(profile, resolvedKey);
}
