import { NextResponse } from "next/server";
import {
  createAdminClient,
  createClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * GET /api/materials/:id/download
 *
 * Aturan (PRD M6):
 * - hanya user terverifikasi yang boleh mengunduh
 * - counter download bertambah
 * - berkas disajikan lewat signed URL berumur 5 menit (anti hotlink)
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Backend belum dikonfigurasi." },
      { status: 503 },
    );
  }
  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return NextResponse.json({ error: "ID tidak valid." }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(
      new URL(`/masuk?next=/materi/${id}`, process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
      303,
    );
  }

  const { data: profile } = await supabase
    .from("users")
    .select("is_verified, status")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.is_verified || profile.status !== "active") {
    return NextResponse.json(
      { error: "Akun belum terverifikasi. Verifikasi email kampus diperlukan untuk mengunduh." },
      { status: 403 },
    );
  }

  const { data: material } = await supabase
    .from("materials")
    .select("id, file_path, file_name_original, status")
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();

  if (!material) {
    return NextResponse.json({ error: "Materi tidak ditemukan." }, { status: 404 });
  }

  const admin = createAdminClient();

  const { data: signed, error: signError } = await admin.storage
    .from("materials")
    .createSignedUrl(material.file_path, 300, {
      download: material.file_name_original,
    });

  if (signError || !signed?.signedUrl) {
    return NextResponse.json(
      { error: "Gagal membuat tautan unduhan." },
      { status: 500 },
    );
  }

  // Counter via service role: user biasa tidak punya izin UPDATE di materials.
  await admin.rpc("increment_download", { material_id: id });

  return NextResponse.redirect(signed.signedUrl, 303);
}
