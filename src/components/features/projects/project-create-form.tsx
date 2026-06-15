"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";

import { ImagePlus, Sparkles, WandSparkles } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { loadAIConfig } from "@/lib/ai/config";
import { post } from "@/lib/request";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

interface UploadUrlResponse {
  bucket: string;
  path: string;
  token: string;
}

interface CreateProjectResponse {
  projectId: string;
}

export function ProjectCreateForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [imageSize, setImageSize] = useState<{
    height: number;
    width: number;
  } | null>(null);
  const [maxCanvasSide, setMaxCanvasSide] = useState(96);
  const [aiEnabled, setAiEnabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState("");
  const estimatedCanvasSize = useMemo(() => {
    if (!imageSize) {
      return null;
    }

    const longestSide = Math.max(imageSize.width, imageSize.height);
    const scale = Math.min(maxCanvasSide / longestSide, 1);

    return {
      height: Math.max(1, Math.round(imageSize.height * scale)),
      width: Math.max(1, Math.round(imageSize.width * scale)),
    };
  }, [imageSize, maxCanvasSide]);

  useEffect(() => {
    const config = loadAIConfig();
    setAiEnabled(config.enabled && Boolean(config.apiKey));
  }, []);

  const handleFileChange = (selectedFile: File | null) => {
    setFile(selectedFile);
    setImageSize(null);

    if (!selectedFile) {
      return;
    }

    const previewUrl = URL.createObjectURL(selectedFile);
    const image = new Image();

    image.onload = () => {
      setImageSize({
        height: image.naturalHeight,
        width: image.naturalWidth,
      });
      URL.revokeObjectURL(previewUrl);
    };

    image.onerror = () => {
      URL.revokeObjectURL(previewUrl);
    };

    image.src = previewUrl;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!file) {
      toast.error("请选择一张图片");

      return;
    }

    setLoading(true);
    setStage("准备上传…");

    try {
      const upload = await post<
        UploadUrlResponse,
        { contentType: string; fileName: string }
      >("/api/storage/upload-url", {
        contentType: file.type || "application/octet-stream",
        fileName: file.name,
      });

      setStage("上传原图到 Supabase…");

      const supabase = createSupabaseBrowserClient();
      const { error: uploadError } = await supabase.storage
        .from(upload.bucket)
        .uploadToSignedUrl(upload.path, upload.token, file, {
          contentType: file.type || "application/octet-stream",
        });

      if (uploadError) {
        throw new Error(uploadError.message || "图片上传失败");
      }

      setStage("创建项目记录…");

      const project = await post<
        CreateProjectResponse,
        {
          maxCanvasSide: number;
          name: string;
          originalR2Key: string;
        }
      >("/api/projects", {
        maxCanvasSide,
        name,
        originalR2Key: upload.path,
      });

      setStage(
        aiEnabled ? "AI 正在优化图像…" : "正在压缩成拼豆像素画布并计算颜色…",
      );

      const aiConfig = loadAIConfig();
      await post(`/api/projects/${project.projectId}/process`, {
        aiApiKey: aiConfig.enabled ? aiConfig.apiKey : undefined,
      });
      toast.success("项目已生成");
      router.push(`/app/projects/${project.projectId}`);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setLoading(false);
      setStage("");
    }
  };

  return (
    <div className="grid gap-6">
      <header>
        <p className="text-sm font-black uppercase text-leaf">New project</p>
        <h1 className="mt-2 text-3xl font-black">创建拼豆项目</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-soft">
          选择图片后，系统会先把图片降采样成拼豆画布，再计算豆子用量。
        </p>
      </header>
      <Card className="max-w-3xl p-5">
        <form className="grid gap-5" onSubmit={handleSubmit}>
          <Input
            label="项目名称"
            name="name"
            onChange={(event) => setName(event.target.value)}
            placeholder="比如：小狗头像挂件…"
            required
            value={name}
          />
          <label className="grid gap-2 text-sm font-semibold text-foreground">
            <span>生成精度，宽高自动按原图比例计算</span>
            <select
              className="min-h-11 rounded-md border border-line bg-panel px-3 text-base text-foreground shadow-sm sm:text-sm"
              onChange={(event) => setMaxCanvasSide(Number(event.target.value))}
              value={maxCanvasSide}
            >
              <option value={64}>最长边 64 格，适合快速小作品</option>
              <option value={96}>最长边 96 格，推荐</option>
              <option value={128}>最长边 128 格，细节更多</option>
              <option value={160}>最长边 160 格，较慢</option>
            </select>
          </label>
          {imageSize && estimatedCanvasSize ? (
            <div className="rounded-md border border-line bg-background p-3 text-sm text-ink-soft">
              原图：{imageSize.width} x {imageSize.height} 像素；预计生成：
              <strong className="text-foreground">
                {" "}
                {estimatedCanvasSize.width} x {estimatedCanvasSize.height}{" "}
              </strong>
              格画布。
            </div>
          ) : null}
          <label className="grid cursor-pointer gap-3 rounded-lg border border-dashed border-leaf/40 bg-background p-5 text-center">
            <ImagePlus className="mx-auto size-8 text-leaf" aria-hidden />
            <span className="font-bold">{file ? file.name : "选择图片"}</span>
            <span className="text-sm text-ink-soft">
              支持常见图片格式。系统会保持比例，不裁切主体。
            </span>
            <input
              accept="image/*"
              className="sr-only"
              onChange={(event) =>
                handleFileChange(event.target.files?.[0] || null)
              }
              required
              type="file"
            />
          </label>
          {aiEnabled ? (
            <div className="flex items-center gap-2 rounded-md bg-leaf/10 px-3 py-2 text-sm text-leaf">
              <Sparkles className="size-4" aria-hidden />
              AI 优化已开启 — 上传后将使用 OpenAI 增强图像
            </div>
          ) : null}
          <Button className="w-full" isLoading={loading} type="submit">
            <WandSparkles className="size-4" aria-hidden />
            上传并生成方案
          </Button>
          {stage ? (
            <p className="text-center text-sm font-semibold text-ink-soft">
              {stage}
            </p>
          ) : null}
        </form>
      </Card>
    </div>
  );
}
