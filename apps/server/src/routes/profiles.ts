import { Hono } from "hono";
import { z } from "zod";
import {
  getProfiles,
  getActiveProfile,
  setActiveProfile,
  createProfile,
  updateProfile,
  deleteProfile,
} from "../llm";

const app = new Hono();

const profileSchema = z.object({
  label: z.string().min(1, "Label is required"),
  provider: z.enum(["anthropic", "openai", "openai-compatible"]),
  apiKey: z.string().min(1, "API Key is required"),
  baseUrl: z.string().default(""),
  model: z.string().min(1, "Model is required"),
});

app.get("/", async (c) => {
  const profiles = await getProfiles();
  return c.json({ success: true, data: profiles });
});

app.get("/active", async (c) => {
  const profile = await getActiveProfile();
  return c.json({ success: true, data: profile });
});

app.post("/active", async (c) => {
  const { profileId } = await c.req.json();
  if (!profileId) {
    return c.json({ success: false, error: "profileId is required" }, 400);
  }
  await setActiveProfile(profileId);
  return c.json({ success: true });
});

app.post("/", async (c) => {
  const body = await c.req.json();
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ success: false, error: parsed.error.issues[0]?.message || "Validation failed" }, 400);
  }
  const profile = await createProfile(parsed.data);
  return c.json({ success: true, data: profile }, 201);
});

app.put("/:id", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json();
  const parsed = profileSchema.partial().safeParse(body);
  if (!parsed.success) {
    return c.json({ success: false, error: parsed.error.issues[0]?.message || "Validation failed" }, 400);
  }
  const profile = await updateProfile(id, parsed.data);
  return c.json({ success: true, data: profile });
});

app.delete("/:id", async (c) => {
  const id = c.req.param("id");
  await deleteProfile(id);
  return c.json({ success: true });
});

export { app as profileRoutes };
