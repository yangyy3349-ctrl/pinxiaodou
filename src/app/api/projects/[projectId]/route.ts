import { NextResponse } from "next/server";

import { createSupabaseAdminClient, requireUser } from "@/lib/supabase/server";

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/projects/[projectId]">,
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

  const { error: deleteError } = await admin
    .from("projects")
    .delete()
    .eq("id", projectId)
    .eq("user_id", user.id);

  if (deleteError) {
    return NextResponse.json(
      { error: { message: deleteError.message } },
      { status: 400 },
    );
  }

  return NextResponse.json({ ok: true });
}
