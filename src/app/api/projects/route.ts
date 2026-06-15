import { NextResponse } from "next/server";

import { z } from "zod";

import { getPublicUrl } from "@/lib/storage/client";
import { createSupabaseAdminClient, requireUser } from "@/lib/supabase/server";

const createProjectSchema = z.object({
  maxCanvasSide: z.coerce.number().int().min(24).max(192).default(96),
  name: z.string().trim().min(1).max(80),
  originalR2Key: z.string().min(1).optional(),
});

export async function GET() {
  const { error, user } = await requireUser();
  const admin = createSupabaseAdminClient();

  if (error || !user) {
    return NextResponse.json({ error: { message: error } }, { status: 401 });
  }

  if (!admin) {
    return NextResponse.json(
      { error: { message: "Supabase service role is not configured" } },
      { status: 503 },
    );
  }

  const { data, error: queryError } = await admin
    .from("projects")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (queryError) {
    return NextResponse.json(
      { error: { message: queryError.message } },
      { status: 400 },
    );
  }

  const projects = (data || []).map((project) => ({
    ...project,
    thumbnail_url: project.original_r2_key
      ? getPublicUrl(project.original_r2_key)
      : null,
  }));

  return NextResponse.json({ projects });
}

export async function POST(request: Request) {
  const { error, user } = await requireUser();
  const admin = createSupabaseAdminClient();

  if (error || !user) {
    return NextResponse.json({ error: { message: error } }, { status: 401 });
  }

  if (!admin) {
    return NextResponse.json(
      { error: { message: "Supabase service role is not configured" } },
      { status: 503 },
    );
  }

  const payload = createProjectSchema.parse(await request.json());
  const { data, error: insertError } = await admin
    .from("projects")
    .insert({
      canvas_height: 0,
      canvas_width: 0,
      name: payload.name,
      original_r2_key: payload.originalR2Key,
      processing_params: {
        aiEnhancement: Boolean(process.env.AI_PROVIDER_API_KEY),
        maxCanvasSide: payload.maxCanvasSide,
      },
      status: payload.originalR2Key ? "uploaded" : "draft",
      user_id: user.id,
    })
    .select("id")
    .single();

  if (insertError) {
    return NextResponse.json(
      { error: { message: insertError.message } },
      { status: 400 },
    );
  }

  return NextResponse.json({ projectId: data.id });
}
