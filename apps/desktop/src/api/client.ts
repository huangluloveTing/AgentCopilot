const AGENT_SERVER_URL = "http://localhost:9527";

interface APICallbacks {
  onText: (text: string) => void;
  onSuggest: (doc: {
    title: string;
    summary: string;
    type: string;
    dir: string;
    content: string;
  }) => void;
  onError: (message: string) => void;
  onDone: () => void;
}

export async function sendChatMessage(
  messages: { role: "user" | "assistant"; content: string }[],
  callbacks: APICallbacks,
  options?: { profileId?: string; skillId?: string; threadId?: string }
): Promise<{ threadId?: string }> {
  let resultThreadId: string | undefined;
  const response = await fetch(`${AGENT_SERVER_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages,
      profileId: options?.profileId,
      skillId: options?.skillId,
      threadId: options?.threadId,
    }),
  });

  if (!response.ok || !response.body) {
    callbacks.onError(`HTTP ${response.status}`);
    return { threadId: undefined };
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      if (line.startsWith("data: ")) {
        try {
          const event = JSON.parse(line.slice(6));
          switch (event.type) {
            case "text":
              callbacks.onText(event.content);
              break;
            case "suggest":
              callbacks.onSuggest(event.doc);
              break;
            case "error":
              callbacks.onError(event.message);
              break;
            case "thread":
              resultThreadId = event.threadId;
              break;
            case "done":
              callbacks.onDone();
              break;
          }
        } catch {
          // Skip malformed SSE lines
        }
      }
    }
  }

  callbacks.onDone();
  return { threadId: resultThreadId };
}

export async function fetchDocuments(query?: string, dir?: string) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (dir) params.set("dir", dir);
  const res = await fetch(`${AGENT_SERVER_URL}/documents?${params}`);
  return res.json();
}

export async function saveDocument(doc: {
  id: string;
  title: string;
  summary: string;
  type: string;
  tags: string[];
  content: string;
  dir: string;
}) {
  const res = await fetch(`${AGENT_SERVER_URL}/documents`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(doc),
  });
  return res.json();
}

export async function fetchSkills() {
  const res = await fetch(`${AGENT_SERVER_URL}/skills`);
  return res.json();
}

export async function fetchProfiles() {
  const res = await fetch(`${AGENT_SERVER_URL}/profiles`);
  return res.json();
}

export async function fetchActiveProfile() {
  const res = await fetch(`${AGENT_SERVER_URL}/profiles/active`);
  return res.json();
}

export async function createProfile(profile: {
  label: string;
  provider: string;
  apiKey: string;
  baseUrl: string;
  model: string;
}) {
  const res = await fetch(`${AGENT_SERVER_URL}/profiles`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(profile),
  });
  return res.json();
}

export async function updateProfile(
  id: string,
  updates: Partial<{
    label: string;
    provider: string;
    apiKey: string;
    baseUrl: string;
    model: string;
  }>
) {
  const res = await fetch(`${AGENT_SERVER_URL}/profiles/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  return res.json();
}

export async function deleteProfile(id: string) {
  const res = await fetch(`${AGENT_SERVER_URL}/profiles/${id}`, {
    method: "DELETE",
  });
  return res.json();
}

export async function setActiveProfile(profileId: string) {
  const res = await fetch(`${AGENT_SERVER_URL}/profiles/active`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ profileId }),
  });
  return res.json();
}

// ── Thread APIs ──

export async function fetchThreads() {
  const res = await fetch(`${AGENT_SERVER_URL}/threads`);
  return res.json();
}

export async function createThread() {
  const res = await fetch(`${AGENT_SERVER_URL}/threads`, { method: "POST" });
  return res.json();
}

export async function deleteThreadRequest(id: string) {
  const res = await fetch(`${AGENT_SERVER_URL}/threads/${id}`, { method: "DELETE" });
  return res.json();
}

export async function fetchThreadMessages(id: string) {
  const res = await fetch(`${AGENT_SERVER_URL}/threads/${id}/messages`);
  return res.json();
}
