import { NextResponse } from "next/server";

import { createSupabaseAdminClient, requireUser } from "@/lib/supabase/server";

export async function GET(
  _request: Request,
  context: RouteContext<"/api/projects/[projectId]/usage">,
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

  const { data, error: queryError } = await admin
    .from("projects")
    .select("usage_data")
    .eq("id", projectId)
    .eq("user_id", user.id)
    .single();

  if (queryError) {
    return NextResponse.json(
      { error: { message: queryError.message } },
      { status: 400 },
    );
  }

  return NextResponse.json({ usage: data?.usage_data || [] });
}
