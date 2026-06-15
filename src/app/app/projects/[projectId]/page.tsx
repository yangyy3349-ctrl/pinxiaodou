import { notFound, redirect } from "next/navigation";

import { ProjectEditor } from "@/components/features/project-editor/project-editor";
import {
  deserializeCells,
  type SerializedCellData,
} from "@/lib/beads/plan-data";
import type { ProjectCell } from "@/lib/beads/usage";
import { createSupabaseAdminClient, requireUser } from "@/lib/supabase/server";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const { error, user } = await requireUser();
  const admin = createSupabaseAdminClient();

  if (error || !user) {
    redirect("/login");
  }

  if (!admin) {
    return (
      <ProjectEditor
        canvasHeight={32}
        canvasWidth={32}
        initialCells={[]}
        initialInventory={{}}
        projectId={projectId}
        projectName="拼豆编辑器"
      />
    );
  }

  const { data: project } = await admin
    .from("projects")
    .select("id, name, canvas_width, canvas_height, cell_data")
    .eq("id", projectId)
    .eq("user_id", user.id)
    .single();

  if (!project) {
    notFound();
  }

  const { data: inventoryRows } = await admin
    .from("user_bead_inventory")
    .select("color_id, quantity")
    .eq("user_id", user.id);

  const initialCells: ProjectCell[] = deserializeCells(
    project.cell_data as SerializedCellData | null,
  );
  const initialInventory = Object.fromEntries(
    (inventoryRows || []).map((row) => [row.color_id, row.quantity || 0]),
  );

  return (
    <ProjectEditor
      canvasHeight={project.canvas_height}
      canvasWidth={project.canvas_width}
      initialCells={initialCells}
      initialInventory={initialInventory}
      projectId={projectId}
      projectName={project.name}
    />
  );
}
