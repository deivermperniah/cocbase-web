import { supabase } from "@/lib/supabase";
import { getPublicUrl, getStoragePath, removeImage } from "@/lib/storage";
import { BASE_TYPES, type BaseStatus, type BaseType } from "@/lib/constants";

async function countBases(filters: { status: BaseStatus; type?: BaseType }) {
  let query = supabase.from("bases").select("id", { count: "exact", head: true }).eq("status", filters.status);
  if (filters.type) query = query.eq("type", filters.type);
  const { count, error } = await query;
  if (error) throw error;
  return count ?? 0;
}

export async function fetchDashboardStats() {
  const [approved, pending, ...byType] = await Promise.all([
    countBases({ status: "approved" }),
    countBases({ status: "pending" }),
    ...BASE_TYPES.map((type) => countBases({ status: "approved", type })),
  ]);
  return {
    approved,
    pending,
    byType: Object.fromEntries(BASE_TYPES.map((type, i) => [type, byType[i] ?? 0])) as Record<BaseType, number>,
  };
}

export async function reviewBase(id: string, status: "approved" | "rejected", note: string | null = null) {
  const { data, error } = await supabase
    .from("bases")
    .update({ status, reviewed_at: new Date().toISOString(), review_note: note })
    .eq("id", id)
    .select("id");
  if (error || !data?.length) throw error ?? new Error("Base no actualizada");
}

export async function fetchUsedImageUrls() {
  const { data, error } = await supabase.from("bases").select("url_foto").not("url_foto", "is", null).limit(10000);
  if (error) throw error;
  return new Set((data ?? []).map((row) => row.url_foto as string));
}

export async function deleteStoredImage(path: string, inUse: boolean) {
  if (inUse) {
    const { error } = await supabase.from("bases").update({ url_foto: null }).eq("url_foto", getPublicUrl(path));
    if (error) throw error;
  }
  await removeImage(path);
}

export async function deleteBase(base: { id: string; url_foto: string | null }) {
  const { data, error } = await supabase.from("bases").delete().eq("id", base.id).select("id");
  if (error || !data?.length) throw error ?? new Error("Base no eliminada");

  const path = getStoragePath(base.url_foto);
  if (path) await removeImage(path).catch((err) => console.error("Error eliminando imagen:", err));
}
