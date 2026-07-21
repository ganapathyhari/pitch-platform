/**
 * Provider-agnostic LLM adapter
 *
 * Exposes a single `complete(prompt)` interface so the agent functions
 * in watsonx.ts (and future services) can call any LLM without knowing
 * which provider is in use.
 *
 * Configuration (set in .env):
 *   VITE_LLM_PROVIDER   — "anthropic"  (required to enable live calls)
 *   VITE_LLM_API_KEY    — provider API key  (required)
 *   VITE_LLM_MODEL      — optional model override
 *
 * When either env var is missing, `getAdapter()` returns `null` and
 * callers fall back to their mock implementations automatically.
 */

// ─── Interface ────────────────────────────────────────────────────────────────

/** Minimal contract that every LLM adapter must satisfy. */
export interface LLMAdapter {
  complete: (prompt: string) => Promise<string>;
}

// ─── Anthropic (Claude) ───────────────────────────────────────────────────────

// Always route through the local proxy path — Vite injects the API key
// server-side so the key never reaches the browser and CORS is not an issue.
// The proxy is defined in vite.config.ts: /llm → https://api.anthropic.com
const ANTHROPIC_ENDPOINT = "/llm/v1/messages";

const DEFAULT_MODEL = "claude-sonnet-4-5-20250929";

/**
 * Returns an LLMAdapter backed by the Anthropic Messages API.
 * Uses raw `fetch` — no SDK required.
 * The API key and anthropic-version header are injected by the Vite proxy
 * (vite.config.ts) so they never appear in browser network traffic.
 */
export function anthropicAdapter(_apiKey: string): LLMAdapter {
  const model =
    (import.meta.env.VITE_LLM_MODEL as string | undefined) || DEFAULT_MODEL;

  return {
    async complete(prompt: string): Promise<string> {
      const response = await fetch(ANTHROPIC_ENDPOINT, {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model,
          max_tokens: 2048,
          messages: [{ role: "user", content: prompt }],
        }),
      });

      if (!response.ok) {
        const detail = await response.text().catch(() => response.statusText);
        throw new Error(
          `Anthropic API error ${response.status}: ${detail}`
        );
      }

      const data = await response.json();
      return (data.content[0] as { text: string }).text;
    },
  };
}

// ─── Router ───────────────────────────────────────────────────────────────────

/**
 * Reads VITE_LLM_PROVIDER and VITE_LLM_API_KEY from the environment and
 * returns the matching adapter, or `null` when the app is not configured
 * (signals callers to use their mock fallback).
 */
export function getAdapter(): LLMAdapter | null {
  const provider = import.meta.env.VITE_LLM_PROVIDER as string | undefined;
  const apiKey = import.meta.env.VITE_LLM_API_KEY as string | undefined;

  if (!provider || !apiKey) return null;

  switch (provider) {
    case "anthropic":
      return anthropicAdapter(apiKey);

    // ADD NEW PROVIDER HERE — add a case for your provider, e.g.:
    // case "openai":   return openaiAdapter(apiKey);
    // case "ollama":   return ollamaAdapter(apiKey);

    default:
      throw new Error(`Unknown LLM provider: ${provider}`);
  }
}
