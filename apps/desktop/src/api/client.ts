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
  options?: { profileId?: string; skillId?: string }
): Promise<void> {
  const response = await fetch(`${AGENT_SERVER_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages,
      profileId: options?.profileId,
      skillId: options?.skillId,
    }),
  });

  if (!response.ok || !response.body) {
    callbacks.onError(`HTTP ${response.status}`);
    return;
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
