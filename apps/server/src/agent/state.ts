import { z } from "zod";

export const MessageSchema = z.object({
  role: z.enum(["user", "assistant", "system"]),
  content: z.string(),
});

export const SuggestedDocSchema = z.object({
  title: z.string(),
  summary: z.string(),
  type: z.enum(["note", "spec", "decision", "research", "daily"]),
  dir: z.string(),
  content: z.string(),
});

export const AgentStateSchema = z.object({
  messages: z.array(MessageSchema),
  profileId: z.string().optional(),
  activeSkillId: z.string().optional(),
  suggestedDoc: SuggestedDocSchema.optional(),
  subagentResults: z.array(
    z.object({
      id: z.string(),
      task: z.string(),
      result: z.string(),
    })
  ).default([]),
  sessionId: z.string().optional(),
});

export type AgentState = z.infer<typeof AgentStateSchema>;
export type Message = z.infer<typeof MessageSchema>;
export type SuggestedDoc = z.infer<typeof SuggestedDocSchema>;

export function createInitialState(partial: Partial<AgentState> = {}): AgentState {
  return {
    messages: [],
    subagentResults: [],
    ...partial,
  };
}
