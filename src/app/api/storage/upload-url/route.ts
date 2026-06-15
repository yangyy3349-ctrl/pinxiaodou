import { NextResponse } from "next/server";

import { randomUUID } from "crypto";
import { z } from "zod";

import { createSignedUpload } from "@/lib/storage/client";
import { requireUser } from "@/lib/supabase/server";

const uploadSchema = z.object({
  contentType: z.string().min(3),
  fileName: z.string().min(1),
});

export async function POST(request: Request) {
  const { error, user } = await requireUser();

  if (error || !user) {
    return NextResponse.json({ error: { message: error } }, { status: 401 });
  }

  const payload = uploadSchema.parse(await request.json());
  const extension = payload.fileName.split(".").pop()?.toLowerCase() || "bin";
  const path = `users/${user.id}/originals/${randomUUID()}.${extension}`;

  try {
    const upload = await createSignedUpload(path);

    return NextResponse.json(upload);
  } catch (uploadError) {
    return NextResponse.json(
      { error: { message: (uploadError as Error).message } },
      { status: 503 },
    );
  }
}
