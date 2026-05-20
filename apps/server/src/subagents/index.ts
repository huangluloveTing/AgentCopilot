import { createLLMClient, type ChatMessage } from "../llm/adapter";
import { loadSkill } from "../skills";

export interface SubagentDef {
  id: string;
  task: string;
  skillId?: string;
  profileId?: string;
}

export interface SubagentResult {
  id: string;
  task: string;
  result: string;
  status: "done" | "error";
  error?: string;
}

export async function runSubagent(
  def: SubagentDef,
  signal?: AbortSignal
): Promise<SubagentResult> {
  try {
    const client = await createLLMClient();

    const systemMessages: ChatMessage[] = [];

    if (def.skillId) {
      const skill = await loadSkill(def.skillId);
      if (skill) {
        systemMessages.push({
          role: "system",
          content: `You are a specialized subagent using the "${skill.name}" skill.\n\n${skill.body}`,
        });
      }
    }

    systemMessages.push({
      role: "system",
      content: `You are a subagent. Your task is to research and report back.

CRITICAL: You must respond with ONLY a JSON object, no other text or markdown:
{
  "summary": "Brief summary of findings",
  "details": "Detailed findings",
  "key_points": ["point 1", "point 2"]
}`,
    });

    const userMessage: ChatMessage = {
      role: "user",
      content: def.task,
    };

    let fullResponse = "";
    const stream = client.streamChat([...systemMessages, userMessage], signal);

    for await (const chunk of stream) {
      if (chunk.type === "text_delta" && chunk.content) {
        fullResponse += chunk.content;
      }
    }

    return {
      id: def.id,
      task: def.task,
      result: fullResponse,
      status: "done",
    };
  } catch (err) {
    return {
      id: def.id,
      task: def.task,
      result: "",
      status: "error",
      error: err instanceof Error ? err.message : "Unknown error",
    };
  }
}

export async function runSubagents(
  subagents: SubagentDef[],
  onProgress?: (id: string, status: string) => void
): Promise<SubagentResult[]> {
  const results: SubagentResult[] = [];

  for (const def of subagents) {
    onProgress?.(def.id, "running");
    const result = await runSubagent(def);
    results.push(result);
    onProgress?.(def.id, result.status);
  }

  return results;
}
