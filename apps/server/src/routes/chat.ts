import { Hono } from "hono";
import { streamSSE } from "hono/streaming";
import { z } from "zod";
import { runChatGraph } from "../agent/graph";

const chatRequestSchema = z.object({
  messages: z.array(
    z.object({
      role: z.enum(["user", "assistant"]),
      content: z.string(),
    })
  ),
  profileId: z.string().optional(),
  skillId: z.string().optional(),
});

const app = new Hono();

app.post("/", async (c) => {
  const body = await c.req.json();
  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ success: false, error: parsed.error.message }, 400);
  }

  const { messages, profileId, skillId } = parsed.data;

  return streamSSE(c, async (stream) => {
    try {
      const result = await runChatGraph({
        messages,
        profileId,
        skillId,
      });

      for await (const chunk of result) {
        await stream.writeSSE({
          data: JSON.stringify(chunk),
        });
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
