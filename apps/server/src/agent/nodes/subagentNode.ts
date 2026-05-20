import { runSubagents, type SubagentResult } from "../../subagents";
import { createLLMClient } from "../../llm/adapter";
import type { AgentState } from "../state";

export async function subagentPlanNode(
  state: AgentState
): Promise<Partial<AgentState>> {
  const lastUserMsg = state.messages
    .filter((m) => m.role === "user")
    .at(-1);

  if (!lastUserMsg) return {};

  // Ask LLM to plan subagent tasks
  const client = await createLLMClient();
  let planResponse = "";

  const stream = client.streamChat([
    {
      role: "system",
      content: `Analyze the user's request. If it requires parallel research on multiple topics, output a JSON plan. Otherwise output "NO_PARALLEL".

Format:
{
  "subagents": [
    {"id": "sub-1", "task": "task description", "skillId": "optional skill name"},
    {"id": "sub-2", "task": "task description", "skillId": "optional skill name"}
  ]
}`,
    },
    { role: "user", content: lastUserMsg.content },
  ]);

  for await (const chunk of stream) {
    if (chunk.type === "text_delta" && chunk.content) {
      planResponse += chunk.content;
    }
  }

  if (planResponse.includes("NO_PARALLEL")) return {};

  try {
    const match = planResponse.match(/\{[\s\S]*\}/);
    if (!match) return {};

    const plan = JSON.parse(match[0]);
    if (!plan.subagents || plan.subagents.length === 0) return {};

    const results: SubagentResult[] = [];
    const defs = plan.subagents.map((s: { id: string; task: string; skillId?: string }) => ({
      id: s.id,
      task: s.task,
      skillId: s.skillId,
    }));

    await runSubagents(defs, (_id, _status) => {
      // Progress could be streamed to frontend
    }).then((r) => results.push(...r));

    return {
      subagentResults: results.map((r) => ({
        id: r.id,
        task: r.task,
        result: r.status === "error" ? `Error: ${r.error}` : r.result,
      })),
    };
  } catch {
    return {};
  }
}
