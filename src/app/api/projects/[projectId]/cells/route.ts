import { NextResponse } from "next/server";

import { z } from "zod";

import { serializeCells, serializeUsage } from "@/lib/beads/plan-data";
import { calculateColorUsage } from "@/lib/beads/usage";
import { createSupabaseAdminClient, requireUser } from "@/lib/supabase/server";

const cellsSchema = z.object({
  cells: z.array(
    z.object({
      colorId: z.string().nullable(),
      x: z.number().int().min(0),
      y: z.number().int().min(0),
    }),
  ),
});

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/projects/[projectId]/cells">,
) {
  const { error, user } = await requireUser();
  const admin = createSupabaseAdminClient();
  const { projectId } = await context.params;

  if (error || !user) {
    return NextResponse.json({ error: { message: error } }, { status: 401 });
  }

  if (!admin) {
    return NextResponse.json(
      { error: { message: "Supabase service role is not configured" } },
      { status: 503 },
    );
  }

  const payload = cellsSchema.parse(await request.json());
  const { data: project } = await admin
    .from("projects")
    .select("id, canvas_width, canvas_height")
    .eq("id", projectId)
    .eq("user_id", user.id)
    .single();

  if (!project) {
    return NextResponse.json(
      { error: { message: "Project not found" } },
      { status: 404 },
    );
  }

  const { data: inventory } = await admin
    .from("user_bead_inventory")
    .select("color_id, quantity")
    .eq("user_id", user.id);

  const inventoryMap = Object.fromEntries(
    (inventory || []).map((row) => [row.color_id, row.quantity || 0]),
  );
  const usage = calculateColorUsage(payload.cells, inventoryMap);

  const { error: updateError } = await admin
    .from("projects")
    .update({
      cell_data: serializeCells(
        payload.cells,
        project.canvas_width,
        project.canvas_height,
      ),
      usage_data: serializeUsage(usage),
      updated_at: new Date().toISOString(),
    })
    .eq("id", projectId)
    .eq("user_id", user.id);

  if (updateError) {
    return NextResponse.json(
      { error: { message: updateError.message } },
      { status: 400 },
    );
  }

  return NextResponse.json({ usage });
}
