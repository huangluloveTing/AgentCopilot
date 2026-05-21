import { Hono } from "hono";
import { cors } from "hono/cors";
import { chatRoutes } from "./routes/chat";
import { documentRoutes } from "./routes/documents";
import { skillRoutes } from "./routes/skills";
import { profileRoutes } from "./routes/profiles";
import { threadRoutes } from "./routes/threads";

const app = new Hono();

app.use("/*", cors({ origin: "*" }));

app.route("/chat", chatRoutes);
app.route("/documents", documentRoutes);
app.route("/skills", skillRoutes);
app.route("/profiles", profileRoutes);
app.route("/threads", threadRoutes);

app.get("/health", (c) => c.json({ status: "ok" }));

const port = Number(process.env.PORT) || 9527;

console.log(`[AgentCopilot] Server starting on port ${port}...`);

export default {
  port,
  fetch: app.fetch,
  idleTimeout: 120, // 2 minutes — SSE streams can be idle during LLM generation
};
