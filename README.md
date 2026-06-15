# 拼小豆

Next.js 16 + Supabase（Postgres + Storage）的拼豆像素方案工作台，部署在 Vercel。
项目基于 `starter-kit/frontend-team-kit` 初始化，保留了项目级 `AGENTS.md`、
`.codex/skills`、ESLint flat config、统一请求层和 `useFetch`。

## 功能

- 邮箱密码注册和登录，密码要求包含大写、小写和符号。
- 注册时按内置色号初始化豆子库存。
- 登录后进入管理台，包含 Dashboard、项目、库存和设置。
- 创建项目后上传图片到 Supabase Storage，服务端用 Sharp 先降采样为拼豆画布，再转成像素网格。
- 每个网格颜色会匹配到内置豆子色号，并计算颜色用量和库存缺口。
- 编辑器支持单格改色、画笔、清空、烫后预览和保存后重算库存。

## 本地启动

```bash
npm install
cp .env.example .env.local
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000)。如果 3000 被占用，Next.js 会自动使用
下一个可用端口。

## 技术栈

- Next.js 16 App Router + TypeScript + Tailwind CSS
- Supabase Auth + Supabase Postgres
- Supabase Storage 存储原图（公开 bucket）
- Vercel 部署
- Sharp 服务端图片缩放和像素采样
- 内置豆子色库 + Lab 色彩空间色差匹配
- Sonner toast、Lucide icons、starter-kit 请求封装

## 环境变量

`.env.example` 包含需要配置的变量：

- Supabase：`NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_ANON_KEY`、`SUPABASE_SERVICE_ROLE_KEY`
- Supabase Storage：`SUPABASE_STORAGE_BUCKET`（默认 `project-uploads`）
- 可选 AI 增强：`AI_PROVIDER_API_KEY`

## 数据库

当前没有使用 Prisma。

数据库直接使用 Supabase Postgres，并通过 SQL 文件管理：

- `supabase/schema.sql`：建表、外键、RLS policy。
- `supabase/seed.sql`：写入内置豆子色库。
- `supabase/project-json-storage-migration.sql`：把拼豆方案改为存在项目 JSON 字段。

这样做的原因是 Supabase Auth、RLS、storage/R2 相关业务更贴近 Postgres 原生能力；
第一版不需要额外 ORM 层。后续如果项目需要复杂迁移、类型生成或跨数据库支持，可以再接
Prisma 或 Supabase migration workflow。

在 Supabase SQL editor 里依次执行：

```sql
-- supabase/schema.sql
-- supabase/seed.sql
```

`schema.sql` 创建 `profiles`、`bead_colors`、`user_bead_inventory`、`projects`、
`project_cells` 和 `project_color_usage`；`seed.sql` 写入 40 个内置豆子颜色。

如果你已经执行过早期带 8-160 画布限制的 schema，请再执行：

```sql
-- supabase/auto-canvas-migration.sql
```

它会移除旧的画布尺寸限制，让项目按上传图片原始尺寸生成。

存储已从 Cloudflare R2 迁移到 Supabase Storage，请执行：

```sql
-- supabase/storage-bucket-migration.sql
```

它会创建公开的 `project-uploads` bucket 用于保存原图和 AI 增强图。

如果你已经执行过旧版每个豆子一行的 schema，请再执行：

```sql
-- supabase/project-json-storage-migration.sql
```

新版不会把每个豆子作为数据库行保存，而是把整张方案保存在
`projects.cell_data`，把用量统计保存在 `projects.usage_data`。这样避免 Supabase 默认
1000 行分页限制，也避免项目生成时写入几万行。

## 图片处理流程

1. 前端向 `/api/storage/upload-url` 请求 Supabase Storage 签名上传令牌。
2. 前端用 `uploadToSignedUrl` 直传图片到 Supabase Storage。
3. `/api/projects` 创建项目记录。
4. `/api/projects/[projectId]/process` 读取 Storage 原图。
5. Sharp 按用户选择的最长边精度降采样，保持比例且不裁切主体。
6. RGB 转 Lab 后匹配最近的内置豆子色号。
7. 把降采样后的画布宽高写回 `projects.canvas_width/canvas_height`。
8. 写入 `project_cells`，并计算 `project_color_usage`。

AI 增强入口已经预留在 `src/lib/image-processing/pixelate.ts` 的
`maybeEnhanceImageWithAi`。当前默认 fallback 到确定性算法，保证库存计算稳定。

## 部署（Vercel）

1. 在 Vercel 导入仓库，框架预设会自动识别为 Next.js，无需额外配置。
2. 在 Project Settings → Environment Variables 配置 `.env.example` 中的变量。
3. 图片处理接口 `/api/projects/[projectId]/process` 已设置 `maxDuration = 60`，
   保证 Sharp 和可选 AI 增强有足够执行时间。
4. 推送到主分支即触发部署。

## 验证

```bash
npm run lint
npm run build
```
