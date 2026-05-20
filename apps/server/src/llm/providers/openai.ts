import OpenAI from "openai";
import type { LLMProfile } from "../index";
import type { LLMClient, ChatMessage, StreamChunk } from "../adapter";

export function createOpenAIClient(
  profile: LLMProfile,
  apiKey: string
): LLMClient {
  const client = new OpenAI({
    apiKey,
    baseURL: profile.baseUrl || undefined,
  });

  async function* streamChat(
    messages: ChatMessage[],
    signal?: AbortSignal
  ): AsyncGenerator<StreamChunk> {
    try {
      const stream = await client.chat.completions.create(
        {
          model: profile.model,
          messages: messages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          stream: true,
        },
        { signal }
      );

      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta?.content;
        if (delta) {
          yield { type: "text_delta", content: delta };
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
