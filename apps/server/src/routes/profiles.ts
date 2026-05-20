import { Hono } from "hono";
import { getProfiles, getActiveProfile, setActiveProfile } from "../llm";

const app = new Hono();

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
  await setActiveProfile(profileId);
  return c.json({ success: true });
});

export { app as profileRoutes };
