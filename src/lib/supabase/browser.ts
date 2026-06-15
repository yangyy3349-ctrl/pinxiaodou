"use client";

import { createBrowserClient } from "@supabase/ssr";

import { getSupabaseBrowserEnv } from "@/lib/supabase/env";

export const createSupabaseBrowserClient = () => {
  const { anonKey, url } = getSupabaseBrowserEnv();

  return createBrowserClient(url, anonKey);
};
