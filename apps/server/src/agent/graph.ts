import { StateGraph, Annotation } from "@langchain/langgraph";
import type { AgentState, SuggestedDoc } from "./state";
import { createLLMClient } from "../llm/adapter";
import { listSkills, matchSkillTrigger, loadSkill } from "../skills";
import { subagentPlanNode } from "./nodes/subagentNode";

const GraphState = Annotation.Root({
  messages: Annotation<AgentState["messages"]>({
    reducer: (a, b) => [...a, ...b],
    default: () => [],
  }),
  profileId: Annotation<string | undefined>({
    reducer: (_, b) => b,
    default: () => undefined,
  }),
  activeSkillId: Annotation<string | undefined>({
    reducer: (_, b) => b,
    default: () => undefined,
  }),
  suggestedDoc: Annotation<SuggestedDoc | undefined>({
    reducer: (_, b) => b,
    default: () => undefined,
  }),
  subagentResults: Annotation<AgentState["subagentResults"]>({
    reducer: (a, b) => [...a, ...b],
    default: () => [],
  }),
  sessionId: Annotation<string | undefined>({
    reducer: (_, b) => b,
    default: () => undefined,
  }),
});

async function routerNode(state: typeof GraphState.State) {
  const lastMsg = state.messages.filter((m) => m.role === "user").at(-1);
  if (!lastMsg) return "chat";

  const content = lastMsg.content.toLowerCase();

  // Check for explicit /research or /调研 commands
  if (/^\/(research|调研)/.test(content)) {
    return "subagent_plan";
  }

  // Check for skill triggers
  const skills = await listSkills();
  const matched = matchSkillTrigger(skills, content);
  if (matched) {
    return "chat";
  }

  return "chat";
}

async function chatNode(_state: typeof GraphState.State) {
  // Chat is handled by the streaming wrapper in runChatGraph
  // This node is for batch mode (non-streaming) invocation
  return {};
}

async function knowledgeExtractorNode(_state: typeof GraphState.State) {
  return {};
}

const graph = new StateGraph(GraphState)
  .addNode("router", routerNode)
  .addNode("chat", chatNode)
  .addNode("subagent_plan", subagentPlanNode)
  .addNode("knowledge_extractor", knowledgeExtractorNode)
  .addEdge("__start__", "router")
  .addConditionalEdges("router", routerNode)
  .addEdge("subagent_plan", "chat")
  .addEdge("chat", "knowledge_extractor")
  .addEdge("knowledge_extractor", "__end__");

const compiledGraph = graph.compile();

export interface StreamEvent {
  type: "text" | "suggest" | "subagent_progress" | "error" | "done";
  content?: string;
  doc?: SuggestedDoc;
  message?: string;
  subagentId?: string;
  subagentStatus?: string;
}

export async function* runChatGraph(input: {
  messages: { role: "user" | "assistant"; content: string }[];
  profileId?: string;
  skillId?: string;
}): AsyncGenerator<StreamEvent> {
  const lastUserMsg = input.messages.filter((m) => m.role === "user").at(-1);
  if (!lastUserMsg) {
    yield { type: "done" };
    return;
  }

  try {
    const client = await createLLMClient();

    const systemMessages: { role: "user" | "assistant" | "system"; content: string }[] = [];

    if (input.skillId) {
      const skill = await loadSkill(input.skillId);
      if (skill) {
        systemMessages.push({
          role: "system",
          content: `You are operating with the following skill:\n\n${skill.body}`,
        });
      }
    }

    const skills = await listSkills();
    const matchedSkill = matchSkillTrigger(skills, lastUserMsg.content);
    if (matchedSkill) {
      const skill = await loadSkill(matchedSkill.name);
      if (skill) {
        systemMessages.push({
          role: "system",
          content: `The user triggered skill "${matchedSkill.name}".\n\n${skill.body}`,
        });
      }
    }

    // Check if subagents should be spawned
    const content = lastUserMsg.content.toLowerCase();
    if (/^\/(research|调研)\s/.test(content)) {
      // Dispatch subagents for parallel research
      const tasks = content
        .replace(/^\/(research|调研)\s+/, "")
        .split(/\s*,\s*|\s*;\s*|\s+vs+\s+/)
        .filter(Boolean);

      if (tasks.length > 1) {
        const defs = tasks.map((task, i) => ({
          id: `sub-${i + 1}`,
          task: `Research: ${task}`,
          skillId: (matchedSkill?.name ?? "").includes("research") ? "researcher" : undefined,
        }));

        yield* withSubagents(systemMessages, input.messages, defs);
        return;
      }
    }

    // Standard chat flow
    systemMessages.push({
      role: "system",
      content: `You are AgentCopilot, an AI assistant that helps users manage knowledge.

When you notice the conversation contains knowledge worth preserving (insights, decisions, research conclusions, code explanations, technical comparisons), you MUST suggest saving it. Use this format at the end of your response:

[SUGGEST_DOC]
title: <document title>
summary: <one-line summary>
type: <note|spec|decision|research|daily>
dir: <notes|specs|decisions|research|daily>
content: |
  <full document content in markdown>
[/SUGGEST_DOC]

Available types: note, spec, decision, research, daily
Available directories: notes, specs, decisions, research, daily
User can also use /save <type> to manually save.`,
    });

    const stream = client.streamChat([...systemMessages, ...input.messages]);
    let fullContent = "";

    for await (const chunk of stream) {
      if (chunk.type === "text_delta" && chunk.content) {
        fullContent += chunk.content;
        yield { type: "text", content: chunk.content };
      } else if (chunk.type === "error") {
        yield { type: "error", message: chunk.message };
        return;
      }
    }

    // Parse suggested doc — lenient regex for varied LLM output
    const suggestMatch = fullContent.match(
      /\[SUGGEST_DOC\]\s*([\s\S]*?)\s*\[\/SUGGEST_DOC\]/
    );
    if (suggestMatch) {
      const block = suggestMatch[1] || "";
      const lines = block.split(/\r?\n/);
      const fields: Record<string, string> = {};
      let currentKey = "";
      const contentLines: string[] = [];
      let contentStarted = false;

      for (const line of lines) {
        const fieldMatch = line.match(/^(\w+):\s*(.*)/);
        if (fieldMatch && !contentStarted) {
          currentKey = fieldMatch[1]!;
          const value = fieldMatch[2] || "";

          if (currentKey === "content") {
            // If value starts with |, it's a pipe-delimited block
            // Otherwise the value itself is the content start
            if (value.startsWith("|")) {
              contentLines.push(value.slice(1).trimStart());
            } else {
              contentLines.push(value);
            }
            contentStarted = true;
          } else {
            fields[currentKey] = value;
          }
        } else if (contentStarted && currentKey === "content") {
          contentLines.push(line);
        }
      }

      const content = contentLines.join("\n").trim();
      if (fields["title"] && fields["summary"] && content) {
        yield {
          type: "suggest",
          doc: {
            title: fields["title"]!,
            summary: fields["summary"]!,
            type: (fields["type"] as SuggestedDoc["type"]) || "note",
            dir: fields["dir"] || "notes",
            content,
          },
        };
      }
    }

    yield { type: "done" };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    yield { type: "error", message };
  }
}

async function* withSubagents(
  systemMessages: { role: "user" | "assistant" | "system"; content: string }[],
  messages: { role: "user" | "assistant"; content: string }[],
  defs: { id: string; task: string; skillId?: string }[]
): AsyncGenerator<StreamEvent> {
  const { runSubagents } = await import("../subagents");

  yield { type: "text", content: `启动 ${defs.length} 个子任务并行调研...\n\n` };

  const results = await runSubagents(defs, (_id, _status) => {
    // Could stream progress, but for now we collect results
  });

  for (const r of results) {
    if (r.status === "error") {
      yield { type: "text", content: `\n---\n**${r.task}**: 错误 — ${r.error}\n` };
    } else {
      yield { type: "text", content: `\n---\n**${r.task}**:\n${r.result}\n` };
    }
  }

  // Synthesize results
  const client = await createLLMClient();
  const synthesisPrompt = `Synthesize the following subagent research results into a cohesive summary.
If the content is valuable, include a [SUGGEST_DOC] block.

Results:
${results.map((r) => `## ${r.task}\n${r.result}`).join("\n\n")}`;

  const stream = client.streamChat([
    {
      role: "system",
      content: `You are AgentCopilot. Synthesize research results. Use [SUGGEST_DOC] if the findings are worth saving.`,
    },
    ...systemMessages,
    ...messages,
    {
      role: "user",
      content: synthesisPrompt,
    },
  ]);

  let fullContent = "";
  for await (const chunk of stream) {
    if (chunk.type === "text_delta" && chunk.content) {
      fullContent += chunk.content;
      yield { type: "text", content: chunk.content };
    }
  }

  yield { type: "done" };
}

export { compiledGraph };
