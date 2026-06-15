import { hasSupabaseAdminEnv } from "@/lib/supabase/env";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export const STORAGE_BUCKET =
  process.env.SUPABASE_STORAGE_BUCKET || "project-uploads";

export const isStorageConfigured = () => hasSupabaseAdminEnv();

const getBucket = () => {
  const admin = createSupabaseAdminClient();

  if (!admin) {
    throw new Error("Supabase storage is not configured");
  }

  return admin.storage.from(STORAGE_BUCKET);
};

// Creates a one-time signed token so the browser can upload directly to
// Supabase Storage without the file passing through the API route.
export const createSignedUpload = async (path: string) => {
  const { data, error } = await getBucket().createSignedUploadUrl(path);

  if (error || !data) {
    throw new Error(error?.message || "Failed to create upload URL");
  }

  return { bucket: STORAGE_BUCKET, path: data.path, token: data.token };
};

// Server-side upload using the service role (used for AI-enhanced images).
export const uploadObject = async (
  path: string,
  body: Buffer | Uint8Array,
  contentType: string,
) => {
  const { error } = await getBucket().upload(path, body, {
    contentType,
    upsert: true,
  });

  if (error) {
    throw new Error(error.message);
  }

  return path;
};

export const readObject = async (path: string) => {
  const { data, error } = await getBucket().download(path);

  if (error || !data) {
    throw new Error(error?.message || "Failed to read object");
  }

  return Buffer.from(await data.arrayBuffer());
};

export const getPublicUrl = (path: string) => {
  return getBucket().getPublicUrl(path).data.publicUrl;
};
