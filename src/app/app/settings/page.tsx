"use client";

import { useEffect, useState } from "react";

import { Eye, EyeOff, Key, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Card } from "@/components/ui/card";
import { type AIConfig, loadAIConfig, saveAIConfig } from "@/lib/ai/config";

export default function SettingsPage() {
  const [aiConfig, setAiConfig] = useState<AIConfig>({
    enabled: false,
    apiKey: "",
  });
  const [showKey, setShowKey] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setAiConfig(loadAIConfig());
  }, []);

  const handleSave = () => {
    saveAIConfig(aiConfig);
    setDirty(false);
    toast.success(aiConfig.enabled ? "AI 配置已保存" : "AI 增强已关闭");
  };

  return (
    <div className="grid gap-6">
      <header>
        <p className="text-sm font-black uppercase text-leaf">Settings</p>
        <h1 className="mt-2 text-3xl font-black">设置</h1>
      </header>

      <Card className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <Key className="size-5 text-leaf" aria-hidden />
            <div>
              <h2 className="text-lg font-black">AI 图像增强</h2>
              <p className="mt-1 text-sm text-ink-soft">
                配置 OpenAI API Key 后，上传图片时会先经过 AI
                优化成更适合拼豆的像素图，再生成方案。
              </p>
            </div>
          </div>
          <label className="relative inline-flex cursor-pointer items-center">
            <input
              checked={aiConfig.enabled}
              className="peer sr-only"
              onChange={(event) => {
                setAiConfig((prev) => ({
                  ...prev,
                  enabled: event.target.checked,
                }));
                setDirty(true);
              }}
              type="checkbox"
            />
            <span className="h-6 w-11 rounded-full bg-line after:absolute after:start-[2px] after:top-[2px] after:size-5 after:rounded-full after:bg-white after:transition-all peer-checked:bg-leaf peer-checked:after:translate-x-full" />
          </label>
        </div>

        {aiConfig.enabled ? (
          <div className="mt-4 grid gap-4">
            <div className="relative">
              <input
                className="w-full rounded-md border border-line bg-background px-3 py-2 pr-10 text-sm outline-none focus:border-leaf"
                onChange={(event) => {
                  setAiConfig((prev) => ({
                    ...prev,
                    apiKey: event.target.value,
                  }));
                  setDirty(true);
                }}
                placeholder="sk-..."
                type={showKey ? "text" : "password"}
                value={aiConfig.apiKey}
              />
              <button
                className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-soft hover:text-foreground"
                onClick={() => setShowKey(!showKey)}
                tabIndex={-1}
                type="button"
              >
                {showKey ? (
                  <EyeOff className="size-4" aria-hidden />
                ) : (
                  <Eye className="size-4" aria-hidden />
                )}
              </button>
            </div>
            <div className="flex items-center gap-2 text-xs text-ink-soft">
              <Sparkles className="size-3" aria-hidden />
              创建项目时，AI 会使用 gpt-image-2 模型优化图像
            </div>
            <div>
              <button
                className="rounded-md bg-leaf px-4 py-2 text-sm font-semibold text-white hover:bg-leaf-strong disabled:opacity-50"
                disabled={!dirty || !aiConfig.apiKey.trim()}
                onClick={handleSave}
                type="button"
              >
                保存配置
              </button>
            </div>
          </div>
        ) : null}
      </Card>
    </div>
  );
}
