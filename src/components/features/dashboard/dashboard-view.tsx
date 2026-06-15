import Link from "next/link";

import { ArrowRight, Boxes, ImagePlus, WandSparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

const steps = [
  {
    icon: ImagePlus,
    label: "上传原图",
    text: "Supabase Storage 保存原始素材，项目记录保存在 Supabase。",
  },
  {
    icon: WandSparkles,
    label: "AI 增强 + 算法落色",
    text: "AI 把图片优化成更适合拼豆的像素图，再匹配内置豆子色号。",
  },
  {
    icon: Boxes,
    label: "库存比对",
    text: "计算每种颜色需要多少，立即看到缺口。",
  },
];

export function DashboardView() {
  return (
    <div className="grid gap-6">
      <section className="rounded-xl border border-line bg-panel p-6 shadow-sm sm:p-8">
        <Badge>拼豆像素方案工作台</Badge>
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px] lg:items-end">
          <div>
            <h1 className="max-w-3xl text-4xl font-black leading-tight text-balance sm:text-5xl">
              从一张图片到一份能开工的豆子清单。
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-ink-soft">
              拼小豆会把图片转换为像素风拼豆画布，自动选择最接近的内置色号，计算每种豆子的数量，并和你的库存逐项比对。
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                className="inline-flex min-h-11 items-center gap-2 rounded-md bg-leaf px-4 text-sm font-semibold text-white shadow-sm hover:bg-leaf-strong"
                href="/app/projects/new"
              >
                创建项目 <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link
                className="inline-flex min-h-11 items-center rounded-md border border-line bg-background px-4 text-sm font-semibold text-foreground hover:bg-panel-strong"
                href="/app/inventory"
              >
                管理库存
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-10 gap-1 rounded-lg border border-line bg-background p-4">
            {Array.from({ length: 100 }).map((_, index) => (
              <span
                key={index}
                className="bead-shadow aspect-square rounded-full"
                style={{
                  backgroundColor: [
                    "#376b43",
                    "#f2b84b",
                    "#b8464f",
                    "#2778aa",
                    "#f7f1df",
                  ][(index + Math.floor(index / 10)) % 5],
                }}
              />
            ))}
          </div>
        </div>
      </section>
      <section className="grid gap-4 md:grid-cols-3">
        {steps.map((step) => {
          const Icon = step.icon;

          return (
            <Card key={step.label} className="p-5">
              <Icon className="size-6 text-leaf" aria-hidden />
              <h2 className="mt-4 text-lg font-black">{step.label}</h2>
              <p className="mt-2 text-sm leading-6 text-ink-soft">
                {step.text}
              </p>
            </Card>
          );
        })}
      </section>
    </div>
  );
}
