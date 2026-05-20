import { Hono } from "hono";
import { z } from "zod";
import { scanDocuments, getDocument, saveDocument } from "../documents";

const app = new Hono();

app.get("/", async (c) => {
  const query = c.req.query("q") || "";
  const dir = c.req.query("dir") || "";
  const docs = await scanDocuments(dir, query);
  return c.json({ success: true, data: docs });
});

app.get("/:id", async (c) => {
  const id = c.req.param("id");
  const doc = await getDocument(id);
  if (!doc) {
    return c.json({ success: false, error: "Document not found" }, 404);
  }
  return c.json({ success: true, data: doc });
});

const saveSchema = z.object({
  id: z.string(),
  title: z.string(),
  summary: z.string(),
  type: z.enum(["note", "spec", "decision", "research", "daily"]),
  tags: z.array(z.string()).default([]),
  content: z.string(),
  dir: z.string(),
});

app.post("/", async (c) => {
  const body = await c.req.json();
  const parsed = saveSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ success: false, error: parsed.error.message }, 400);
  }

  const doc = await saveDocument(parsed.data);
  return c.json({ success: true, data: doc });
});

export { app as documentRoutes };
