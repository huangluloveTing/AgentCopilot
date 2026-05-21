import { useState, useEffect, useCallback } from "react";
import {
  fetchProfiles,
  createProfile,
  updateProfile,
  deleteProfile,
  setActiveProfile,
} from "../../api/client";
import type { LLMProfile } from "../../types";

const EMPTY_FORM: FormData = {
  label: "",
  provider: "anthropic",
  apiKey: "",
  baseUrl: "https://api.anthropic.com",
  model: "",
};

interface FormData {
  label: string;
  provider: "anthropic" | "openai" | "openai-compatible";
  apiKey: string;
  baseUrl: string;
  model: string;
}

const PROVIDER_DEFAULTS: Record<string, string> = {
  anthropic: "https://api.anthropic.com",
  openai: "https://api.openai.com/v1",
  "openai-compatible": "http://localhost:11434/v1",
};

export function SettingsPanel() {
  const [profiles, setProfiles] = useState<LLMProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormData>({ ...EMPTY_FORM });
  const [errors, setErrors] = useState<string[]>([]);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetchProfiles();
      if (res.success) setProfiles(res.data || []);
    } catch {
      // Server not available
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function startAdd() {
    setEditingId("__new__");
    setForm({ ...EMPTY_FORM });
    setErrors([]);
  }

  function startEdit(profile: LLMProfile) {
    setEditingId(profile.id);
    setForm({
      label: profile.label,
      provider: profile.provider,
      apiKey: profile.apiKey,
      baseUrl: profile.baseUrl,
      model: profile.model,
    });
    setErrors([]);
  }

  function cancelEdit() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setErrors([]);
  }

  function setField<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "provider" && !prev.baseUrl) {
        next.baseUrl = PROVIDER_DEFAULTS[value] || "";
      }
      return next;
    });
  }

  function validate(): string[] {
    const errs: string[] = [];
    if (!form.label.trim()) errs.push("Label is required");
    if (!form.model.trim()) errs.push("Model is required");
    if (!form.apiKey.trim()) errs.push("API Key is required");
    return errs;
  }

  async function handleSave() {
    const errs = validate();
    if (errs.length > 0) {
      setErrors(errs);
      return;
    }

    try {
      if (editingId === "__new__") {
        await createProfile(form);
      } else if (editingId) {
        await updateProfile(editingId, form);
      }
      setEditingId(null);
      setForm({ ...EMPTY_FORM });
      await load();
    } catch (e) {
      setErrors([e instanceof Error ? e.message : "Save failed"]);
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteProfile(id);
      setDeleteConfirmId(null);
      if (editingId === id) {
        setEditingId(null);
        setForm({ ...EMPTY_FORM });
      }
      await load();
    } catch (e) {
      setErrors([e instanceof Error ? e.message : "Delete failed"]);
    }
  }

  async function handleSetActive(id: string) {
    try {
      await setActiveProfile(id);
      await load();
    } catch {
      // ignore
    }
  }

  const activeProfile = profiles.find((p) => p.default) || profiles[0];

  if (loading) {
    return (
      <div className="p-4 text-sm text-[var(--color-text-muted)]">加载中...</div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <header className="h-12 shrink-0 flex items-center px-4 border-b border-[var(--color-border)]">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
          LLM 配置
        </h2>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Profile List */}
        {profiles.length > 0 && (
          <section className="space-y-2">
            {profiles.map((p) => (
              <div
                key={p.id}
                className={`rounded-lg border px-3 py-2 text-sm transition-colors ${
                  p.id === activeProfile?.id
                    ? "border-[var(--color-accent)] bg-[var(--color-accent)]/5"
                    : "border-[var(--color-border)]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{p.label}</p>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      {p.provider} · {p.model}
                    </p>
                  </div>
                  {p.id !== activeProfile?.id && (
                    <button
                      className="text-xs text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] px-2"
                      onClick={() => handleSetActive(p.id)}
                    >
                      启用
                    </button>
                  )}
                  {p.id === activeProfile?.id && (
                    <span className="text-xs text-[var(--color-accent)] px-2">
                      当前
                    </span>
                  )}
                  <button
                    className="text-xs text-[var(--color-text-muted)] hover:text-[var(--color-text)] px-1"
                    onClick={() => startEdit(p)}
                  >
                    编辑
                  </button>
                  <button
                    className="text-xs text-[var(--color-text-muted)] hover:text-red-400 px-1"
                    onClick={() => setDeleteConfirmId(p.id)}
                  >
                    删除
                  </button>
                </div>
                {/* Delete confirmation */}
                {deleteConfirmId === p.id && (
                  <div className="mt-2 pt-2 border-t border-[var(--color-border)] flex gap-2 text-xs">
                    <span className="text-[var(--color-text-muted)]">确认删除？</span>
                    <button
                      className="text-red-400 hover:text-red-300"
                      onClick={() => handleDelete(p.id)}
                    >
                      确认
                    </button>
                    <button
                      className="text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                      onClick={() => setDeleteConfirmId(null)}
                    >
                      取消
                    </button>
                  </div>
                )}
              </div>
            ))}
          </section>
        )}

        {/* Empty state */}
        {profiles.length === 0 && !editingId && (
          <div className="text-center py-8">
            <p className="text-sm text-[var(--color-text-muted)]">
              尚未配置任何 LLM 模型
            </p>
            <p className="text-xs text-[var(--color-text-muted)] mt-1">
              添加一个 Profile 即可开始对话
            </p>
          </div>
        )}

        {/* Add button */}
        {!editingId && (
          <button
            className="w-full rounded-lg border border-dashed border-[var(--color-border)] py-3 text-sm text-[var(--color-text-muted)] hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] transition-colors"
            onClick={startAdd}
          >
            + 添加 Profile
          </button>
        )}

        {/* Edit/Create Form */}
        {editingId && (
          <section className="rounded-lg border border-[var(--color-accent)] p-4 space-y-3">
            <h3 className="text-sm font-semibold">
              {editingId === "__new__" ? "新建 Profile" : "编辑 Profile"}
            </h3>

            {errors.length > 0 && (
              <div className="rounded bg-red-500/10 border border-red-500/20 p-2 text-xs text-red-400 space-y-1">
                {errors.map((e, i) => (
                  <p key={i}>{e}</p>
                ))}
              </div>
            )}

            <div>
              <label className="text-xs text-[var(--color-text-muted)]">Label</label>
              <input
                className="w-full rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-1 text-sm mt-1 outline-none focus:border-[var(--color-accent)]"
                placeholder="例如：Claude Opus"
                value={form.label}
                onChange={(e) => setField("label", e.target.value)}
              />
            </div>

            <div>
              <label className="text-xs text-[var(--color-text-muted)]">Provider</label>
              <select
                className="w-full rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-1 text-sm mt-1 outline-none focus:border-[var(--color-accent)]"
                value={form.provider}
                onChange={(e) =>
                  setField("provider", e.target.value as FormData["provider"])
                }
              >
                <option value="anthropic">Anthropic</option>
                <option value="openai">OpenAI</option>
                <option value="openai-compatible">OpenAI Compatible</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-[var(--color-text-muted)]">
                API Key
              </label>
              <input
                className="w-full rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-1 text-sm mt-1 outline-none focus:border-[var(--color-accent)]"
                placeholder="sk-... 或 ${ENV_VAR}"
                value={form.apiKey}
                onChange={(e) => setField("apiKey", e.target.value)}
              />
              <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                支持 $&#123;ENV_VAR&#125; 格式引用环境变量
              </p>
            </div>

            <div>
              <label className="text-xs text-[var(--color-text-muted)]">
                Base URL
              </label>
              <input
                className="w-full rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-1 text-sm mt-1 outline-none focus:border-[var(--color-accent)]"
                placeholder="https://api.anthropic.com"
                value={form.baseUrl}
                onChange={(e) => setField("baseUrl", e.target.value)}
              />
            </div>

            <div>
              <label className="text-xs text-[var(--color-text-muted)]">Model</label>
              <input
                className="w-full rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-2 py-1 text-sm mt-1 outline-none focus:border-[var(--color-accent)]"
                placeholder="claude-opus-4-5"
                value={form.model}
                onChange={(e) => setField("model", e.target.value)}
              />
            </div>

            <div className="flex gap-2 pt-1">
              <button
                className="flex-1 rounded bg-[var(--color-accent)] py-1.5 text-sm font-medium text-white hover:bg-[var(--color-accent-hover)] transition-colors"
                onClick={handleSave}
              >
                保存
              </button>
              <button
                className="rounded border border-[var(--color-border)] px-4 py-1.5 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
                onClick={cancelEdit}
              >
                取消
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
