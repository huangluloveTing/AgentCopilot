import { Hono } from "hono";
import { cors } from "hono/cors";
import { chatRoutes } from "./routes/chat";
import { documentRoutes } from "./routes/documents";
import { skillRoutes } from "./routes/skills";
import { profileRoutes } from "./routes/profiles";

const app = new Hono();

app.use("/*", cors({ origin: "*" }));

app.route("/chat", chatRoutes);
app.route("/documents", documentRoutes);
app.route("/skills", skillRoutes);
app.route("/profiles", profileRoutes);

app.get("/health", (c) => c.json({ status: "ok" }));

const port = Number(process.env.PORT) || 9527;

console.log(`[AgentCopilot] Server starting on port ${port}...`);

export default {
  port,
  fetch: app.fetch,
};
