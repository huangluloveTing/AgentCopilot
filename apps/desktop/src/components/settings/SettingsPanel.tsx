import { useState, useEffect } from "react";
import { fetchProfiles } from "../../api/client";
import type { LLMProfile } from "../../types";

export function SettingsPanel() {
  const [profiles, setProfiles] = useState<LLMProfile[]>([]);
  const [activeProfile, setActiveProfile] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfiles();
  }, []);

  async function loadProfiles() {
    try {
      const res = await fetchProfiles();
      if (res.success) {
        setProfiles(res.data || []);
        const active = res.data?.find((p: LLMProfile) => p.default);
        if (active) setActiveProfile(active.id);
      }
    } catch {
      // Server might not be running
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div className="p-4 text-sm text-[var(--color-text-muted)]">加载中...</div>;

  return (
    <div className="flex flex-col h-full">
      <header className="h-12 shrink-0 flex items-center px-4 border-b border-[var(--color-border)]">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
          设置
        </h2>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <section>
          <h3 className="text-sm font-semibold mb-3">LLM Profiles</h3>
          {profiles.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[var(--color-border)] p-6 text-center">
              <p className="text-sm text-[var(--color-text-muted)]">
                尚未配置 LLM Profile
              </p>
              <p className="text-xs text-[var(--color-text-muted)] mt-2">
                编辑 ~/.agentcopilot/config.yaml 添加配置
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {profiles.map((p) => (
                <div
                  key={p.id}
                  className={`rounded-lg border px-4 py-3 text-sm cursor-pointer transition-colors ${
                    p.id === activeProfile || p.default
                      ? "border-[var(--color-accent)] bg-[var(--color-accent)]/5"
                      : "border-[var(--color-border)] hover:border-[var(--color-text-muted)]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{p.label}</span>
                    {p.default && (
                      <span className="text-xs text-[var(--color-accent)]">当前使用</span>
                    )}
                  </div>
                  <div className="text-xs text-[var(--color-text-muted)] mt-1">
                    {p.provider} · {p.model}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <h3 className="text-sm font-semibold mb-3">配置示例</h3>
          <pre className="rounded-lg bg-[var(--color-bg)] border border-[var(--color-border)] p-4 text-xs leading-relaxed overflow-x-auto">
{`# ~/.agentcopilot/config.yaml
profiles:
  - id: claude
    label: "Claude Opus"
    provider: anthropic
    apiKey: \${ANTHROPIC_API_KEY}
    baseUrl: https://api.anthropic.com
    model: claude-opus-4-5
    default: true

  - id: local-qwen
    label: "本地 Qwen"
    provider: openai-compatible
    apiKey: ollama
    baseUrl: http://localhost:11434/v1
    model: qwen3

activeProfile: claude`}
          </pre>
        </section>
      </div>
    </div>
  );
}
