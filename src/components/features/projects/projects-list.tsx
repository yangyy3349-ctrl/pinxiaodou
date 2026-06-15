"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { get, remove } from "@/lib/request";

interface ProjectRow {
  canvas_height: number;
  canvas_width: number;
  created_at: string;
  id: string;
  name: string;
  original_r2_key: string;
  status: string;
  thumbnail_url: string | null;
}

interface ProjectsResponse {
  projects: ProjectRow[];
}

function formatDate(dateString: string) {
  const date = new Date(dateString);

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function ProjectsList() {
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await get<ProjectsResponse>("/api/projects");
      setProjects(data.projects || []);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const deleteProject = async (project: ProjectRow) => {
    const confirmed = window.confirm(`确定删除「${project.name}」吗？`);

    if (!confirmed) {
      return;
    }

    setDeletingId(project.id);

    try {
      await remove(`/api/projects/${project.id}`);
      toast.success("项目已删除");
      await loadProjects();
    } catch (deleteError) {
      toast.error((deleteError as Error).message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="grid gap-6">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-black">项目</h1>
        <Link
          className="inline-flex min-h-9 items-center gap-1.5 rounded-md bg-leaf px-3 text-sm font-semibold text-white hover:bg-leaf-strong"
          href="/app/projects/new"
        >
          <Plus className="size-4" aria-hidden />
          新建
        </Link>
      </header>
      {loading ? (
        <Card className="p-4 text-sm text-ink-soft">正在加载项目…</Card>
      ) : null}
      {error ? <Card className="p-4 text-sm text-berry">{error}</Card> : null}
      {!loading && projects.length === 0 ? (
        <Card className="grid gap-3 p-6 text-center">
          <p className="text-sm text-ink-soft">还没有项目</p>
          <div>
            <Link
              className="inline-flex min-h-9 items-center rounded-md bg-leaf px-3 text-sm font-semibold text-white hover:bg-leaf-strong"
              href="/app/projects/new"
            >
              创建第一个项目
            </Link>
          </div>
        </Card>
      ) : null}
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {projects.map((project) => {
          const imageUrl = project.thumbnail_url;

          return (
            <Card
              key={project.id}
              className="flex items-start gap-3 px-3 py-2.5"
            >
              <Link className="shrink-0" href={`/app/projects/${project.id}`}>
                {imageUrl ? (
                  <Image
                    alt={project.name}
                    className="rounded object-cover"
                    height={40}
                    src={imageUrl}
                    style={{ width: "auto" }}
                    width={40}
                  />
                ) : (
                  <span className="block size-10 rounded bg-panel-strong" />
                )}
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Link
                    className="truncate text-sm font-semibold hover:text-leaf"
                    href={`/app/projects/${project.id}`}
                  >
                    {project.name}
                  </Link>
                  <span className="shrink-0 rounded bg-panel-strong px-1.5 py-0.5 text-xs font-semibold">
                    {project.status}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-ink-soft">
                  {formatDate(project.created_at)} · {project.canvas_width}x
                  {project.canvas_height}
                </p>
              </div>
              <Button
                className="self-center min-h-7 size-7 shrink-0 p-0"
                isLoading={deletingId === project.id}
                onClick={() => deleteProject(project)}
                variant="danger"
              >
                <Trash2 className="size-3" aria-hidden />
              </Button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
