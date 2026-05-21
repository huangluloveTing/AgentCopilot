import { Hono } from "hono";
import { listThreads, createThread, deleteThread, getMessages } from "../memory";

const app = new Hono();

app.get("/", (c) => {
  const threads = listThreads();
  return c.json({ success: true, data: threads });
});

app.post("/", (c) => {
  const thread = createThread();
  return c.json({ success: true, data: thread }, 201);
});

app.delete("/:id", (c) => {
  const id = c.req.param("id");
  deleteThread(id);
  return c.json({ success: true });
});

app.get("/:id/messages", (c) => {
  const id = c.req.param("id");
  const messages = getMessages(id);
  return c.json({ success: true, data: messages });
});

export { app as threadRoutes };
