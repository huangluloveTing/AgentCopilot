import { Hono } from "hono";
import { listSkills, loadSkill } from "../skills";

const app = new Hono();

app.get("/", async (c) => {
  const skills = await listSkills();
  return c.json({ success: true, data: skills });
});

app.get("/:id", async (c) => {
  const id = c.req.param("id");
  const skill = await loadSkill(id);
  if (!skill) {
    return c.json({ success: false, error: "Skill not found" }, 404);
  }
  return c.json({ success: true, data: skill });
});

export { app as skillRoutes };
