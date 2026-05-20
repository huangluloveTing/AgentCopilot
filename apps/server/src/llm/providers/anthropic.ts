import Anthropic from "@anthropic-ai/sdk";
import type { LLMProfile } from "../index";
import type { LLMClient, ChatMessage, StreamChunk } from "../adapter";

export function createAnthropicClient(
  profile: LLMProfile,
  apiKey: string
): LLMClient {
  const client = new Anthropic({ apiKey, baseURL: profile.baseUrl || undefined });

  async function* streamChat(
    messages: ChatMessage[],
    signal?: AbortSignal
  ): AsyncGenerator<StreamChunk> {
    try {
      const systemMessages = messages.filter((m) => m.role === "system");
      const conversation = messages.filter((m) => m.role !== "system");

      const systemPrompt = systemMessages
        .map((m) => m.content)
        .join("\n\n") || undefined;

      const stream = client.messages.stream(
        {
          model: profile.model,
          max_tokens: 8192,
          system: systemPrompt,
          messages: conversation.map((m) => ({
            role: m.role as "user" | "assistant",
            content: m.content,
          })),
        },
        { signal }
      );

      for await (const event of stream) {
        if (
          event.type === "content_block_delta" &&
          event.delta.type === "text_delta"
        ) {
          yield { type: "text_delta", content: event.delta.text };
        }
      }

      yield { type: "done" };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      yield { type: "error", message };
    }
  }

  return { streamChat, profile };
}
