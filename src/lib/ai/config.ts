export type AIProvider = "openai";

export interface AIConfig {
  enabled: boolean;
  apiKey: string;
}

export const providerLabels: Record<AIProvider, string> = {
  openai: "OpenAI",
};

const STORAGE_KEY = "pinxiaodou-ai-config";

export function loadAIConfig(): AIConfig {
  if (typeof window === "undefined") {
    return { enabled: false, apiKey: "" };
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { enabled: false, apiKey: "" };

    return JSON.parse(raw) as AIConfig;
  } catch {
    return { enabled: false, apiKey: "" };
  }
}

export function saveAIConfig(config: AIConfig): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}
