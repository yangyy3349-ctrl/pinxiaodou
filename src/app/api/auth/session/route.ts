import { NextResponse } from "next/server";

import { z } from "zod";

import { beadColors } from "@/lib/beads/palette";
import { createSupabaseAdminClient, requireUser } from "@/lib/supabase/server";

const inventorySchema = z.object({
  inventory: z.record(z.string(), z.coerce.number().int().min(0)).optional(),
});

const avatarColors = ["#376b43", "#b8464f", "#2778aa", "#704a86", "#db672c"];

const createAvatarColor = (email: string) => {
  const score = [...email].reduce((sum, char) => sum + char.charCodeAt(0), 0);

  return avatarColors[score % avatarColors.length] || avatarColors[0];
};

export async function GET() {
  const { error, user } = await requireUser();

  if (error || !user) {
    return NextResponse.json({ error: { message: error } }, { status: 401 });
  }

  return NextResponse.json({ user });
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

  const payload = inventorySchema.parse(await request.json().catch(() => ({})));
  const email = user.email || "";
  const initial = email.slice(0, 1).toUpperCase() || "豆";

  const { error: profileError } = await admin.from("profiles").upsert({
    avatar_color: createAvatarColor(email),
    avatar_initial: initial,
    email,
    id: user.id,
    onboarding_completed: true,
    updated_at: new Date().toISOString(),
  });

  if (profileError) {
    return NextResponse.json(
      { error: { message: profileError.message } },
      { status: 400 },
    );
  }

  const inventoryRows = beadColors.map((color) => ({
    color_id: color.id,
    quantity: payload.inventory?.[color.id] || 0,
    user_id: user.id,
  }));

  const { error: inventoryError } = await admin
    .from("user_bead_inventory")
    .upsert(inventoryRows);

  if (inventoryError) {
    return NextResponse.json(
      { error: { message: inventoryError.message } },
      { status: 400 },
    );
  }

  return NextResponse.json({ ok: true });
}
