import { Hono } from "hono";
import { streamSSE } from "hono/streaming";
import { z } from "zod";
import { runChatGraph } from "../agent/graph";
import { createThread, saveMessage, getMessages, updateThreadTitle } from "../memory";

const chatRequestSchema = z.object({
  messages: z.array(
    z.object({
      role: z.enum(["user", "assistant"]),
      content: z.string(),
    })
  ),
  profileId: z.string().optional(),
  skillId: z.string().optional(),
  threadId: z.string().optional(),
});

const app = new Hono();

app.post("/", async (c) => {
  const body = await c.req.json();
  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ success: false, error: parsed.error.message }, 400);
  }

  let { messages, profileId, skillId, threadId } = parsed.data;

  // Auto-create thread if not provided
  if (!threadId) {
    threadId = createThread().id;
  }

  // Persist the user's last message
  const lastUserMsg = messages.filter((m) => m.role === "user").at(-1);
  if (lastUserMsg) {
    saveMessage(threadId, "user", lastUserMsg.content);
  }

  // Auto-title: use first user message (only if title is still default)
  const existingMessages = getMessages(threadId);
  if (existingMessages.length <= 1 && lastUserMsg) {
    const title = lastUserMsg.content.slice(0, 30) + (lastUserMsg.content.length > 30 ? "..." : "");
    updateThreadTitle(threadId, title);
  }

  return streamSSE(c, async (stream) => {
    try {
      // Send threadId to client
      await stream.writeSSE({
        data: JSON.stringify({ type: "thread", threadId }),
      });

      const result = await runChatGraph({
        messages,
        profileId,
        skillId,
      });

      let fullResponse = "";

      for await (const chunk of result) {
        await stream.writeSSE({
          data: JSON.stringify(chunk),
        });
        if (chunk.type === "text" && chunk.content) {
          fullResponse += chunk.content;
        }
      }

      // Persist assistant response
      if (fullResponse) {
        saveMessage(threadId, "assistant", fullResponse);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      await stream.writeSSE({
        data: JSON.stringify({ type: "error", message }),
      });
    }
  });
});

export { app as chatRoutes };
