import { NextResponse } from "next/server";

import { randomUUID } from "crypto";

import { serializeCells, serializeUsage } from "@/lib/beads/plan-data";
import { calculateColorUsage } from "@/lib/beads/usage";
import {
  maybeEnhanceImageWithAi,
  generatePixelPlan,
} from "@/lib/image-processing/pixelate";
import { readObject, uploadObject } from "@/lib/storage/client";
import { createSupabaseAdminClient, requireUser } from "@/lib/supabase/server";

// Image processing (Sharp + optional AI) can exceed the default serverless
// limit, so give the Vercel function more headroom.
export const maxDuration = 60;

export async function POST(
  request: Request,
  context: RouteContext<"/api/projects/[projectId]/process">,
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

  let aiApiKey: string | undefined;

  try {
    const body = await request.json();
    aiApiKey = body.aiApiKey;
  } catch {
    // no JSON body — proceed without AI
  }

  const { data: project, error: projectError } = await admin
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .eq("user_id", user.id)
    .single();

  if (projectError || !project?.original_r2_key) {
    return NextResponse.json(
      {
        error: { message: projectError?.message || "Project image is missing" },
      },
      { status: 400 },
    );
  }

  try {
    await admin
      .from("projects")
      .update({ status: "processing", updated_at: new Date().toISOString() })
      .eq("id", projectId);

    const originalImage = await readObject(project.original_r2_key);
    const enhancedImage = await maybeEnhanceImageWithAi(
      originalImage,
      aiApiKey,
    );

    let imageKey = project.original_r2_key;

    if (aiApiKey && enhancedImage !== originalImage) {
      imageKey = `users/${user.id}/enhanced/${randomUUID()}.png`;
      await uploadObject(imageKey, enhancedImage, "image/png");
      await admin
        .from("projects")
        .update({ original_r2_key: imageKey })
        .eq("id", projectId);
    }

    const processingParams = project.processing_params as {
      maxCanvasSide?: number;
    } | null;
    const plan = await generatePixelPlan({
      image: enhancedImage,
      maxCanvasSide: processingParams?.maxCanvasSide || 96,
    });
    const { cells } = plan;

    const { data: inventory } = await admin
      .from("user_bead_inventory")
      .select("color_id, quantity")
      .eq("user_id", user.id);

    const inventoryMap = Object.fromEntries(
      (inventory || []).map((row) => [row.color_id, row.quantity || 0]),
    );
    const usage = calculateColorUsage(cells, inventoryMap);

    await admin
      .from("projects")
      .update({
        canvas_height: plan.height,
        canvas_width: plan.width,
        cell_data: serializeCells(cells, plan.width, plan.height),
        status: "ready",
        usage_data: serializeUsage(usage),
        updated_at: new Date().toISOString(),
      })
      .eq("id", projectId);

    return NextResponse.json({
      height: plan.height,
      usage,
      width: plan.width,
    });
  } catch (processError) {
    await admin
      .from("projects")
      .update({ status: "failed" })
      .eq("id", projectId);

    return NextResponse.json(
      { error: { message: (processError as Error).message } },
      { status: 500 },
    );
  }
}
