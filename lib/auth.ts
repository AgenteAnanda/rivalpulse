import { cookies } from "next/headers";
import { createAdminClient } from "./supabase";

export async function getUser() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("sb-access-token")?.value;

  if (!accessToken) return null;

  try {
    const admin = createAdminClient();
    const { data, error } = await admin.auth.getUser(accessToken);
    if (error || !data.user) return null;
    return data.user;
  } catch {
    return null;
  }
}
