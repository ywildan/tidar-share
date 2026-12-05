import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { catalog, type FacultyWithId, type Jenjang } from "@/lib/catalog";

export type CourseRow = {
  id: string;
  name: string;
  semester: number;
  sks: number | null;
  is_general: boolean;
  material_count: number;
};

export type MaterialRow = {
  id: string;
  title: string;
  description: string | null;
  type: string;
  academic_year: string;
  semester: number;
  lecturer_name: string | null;
  download_count: number;
  like_count: number;
  created_at: string;
  course: { id: string; name: string; prodi_id: string | null } | null;
  uploader: { display_name: string; angkatan: number } | null;
};

/**
 * Katalog fakultas + prodi.
 * Utamakan database; bila Supabase belum dikonfigurasi, pakai seed statis
 * agar UI tetap bisa dikembangkan tanpa backend.
 */
export async function getFaculties(): Promise<FacultyWithId[]> {
  if (!isSupabaseConfigured()) return staticFaculties();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("faculties")
    .select("id, code, name, short_name, description, prodis(id, code, name, jenjang)")
    .order("code");

  if (error || !data?.length) return staticFaculties();

  return data.map((f) => ({
    id: f.id,
    code: f.code,
    name: f.name,
    shortName: f.short_name,
    description: f.description ?? "",
    prodis: (f.prodis ?? [])
      .map((p) => ({
        id: p.id,
        code: p.code,
        name: p.name,
        jenjang: p.jenjang as Jenjang,
      }))
      .sort((a, b) => a.name.localeCompare(b.name, "id")),
  }));
}

export async function getFaculty(code: string): Promise<FacultyWithId | null> {
  const faculties = await getFaculties();
  return (
    faculties.find((f) => f.code.toLowerCase() === code.toLowerCase()) ?? null
  );
}

function staticFaculties(): FacultyWithId[] {
  return catalog.faculties.map((f) => ({
    ...f,
    id: f.code.toLowerCase(),
    prodis: f.prodis.map((p) => ({ ...p, id: `${f.code}-${p.code}`.toLowerCase() })),
  }));
}

/** Mata kuliah per prodi, dikelompokkan per semester. */
export async function getCoursesByProdi(
  prodiId: string,
): Promise<Record<number, CourseRow[]>> {
  const grouped: Record<number, CourseRow[]> = {};
  if (!isSupabaseConfigured()) return grouped;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("courses")
    .select("id, name, semester, sks, is_general, materials(count)")
    .eq("prodi_id", prodiId)
    .eq("status", "approved")
    .order("semester")
    .order("name");

  if (error || !data) return grouped;

  for (const row of data) {
    const course: CourseRow = {
      id: row.id,
      name: row.name,
      semester: row.semester,
      sks: row.sks,
      is_general: row.is_general,
      material_count:
        Array.isArray(row.materials) && row.materials[0]
          ? Number((row.materials[0] as { count: number }).count)
          : 0,
    };
    (grouped[course.semester] ??= []).push(course);
  }
  return grouped;
}

/** Matkul umum lintas prodi. */
export async function getGeneralCourses(): Promise<CourseRow[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("courses")
    .select("id, name, semester, sks, is_general, materials(count)")
    .eq("is_general", true)
    .eq("status", "approved")
    .order("semester");

  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    semester: row.semester,
    sks: row.sks,
    is_general: row.is_general,
    material_count:
      Array.isArray(row.materials) && row.materials[0]
        ? Number((row.materials[0] as { count: number }).count)
        : 0,
  }));
}

export type SearchParams = {
  q?: string;
  type?: string;
  semester?: string;
  sort?: string;
  page?: number;
};

/** Pencarian materi published dengan full-text Postgres. */
export async function searchMaterials(params: SearchParams): Promise<{
  rows: MaterialRow[];
  total: number;
  configured: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { rows: [], total: 0, configured: false };
  }

  const supabase = await createClient();
  const page = Math.max(1, params.page ?? 1);
  const perPage = 20;
  const from = (page - 1) * perPage;

  let query = supabase
    .from("materials")
    .select(
      // `public_profiles`, bukan `users`: RLS pada `users` hanya mengizinkan
      // membaca baris sendiri, sehingga pengunjung akan melihat uploader: null.
      // Petunjuk `!materials_uploader_id_fkey` wajib karena `materials` punya
      // DUA foreign key ke users (uploader_id dan reviewed_by) — tanpa itu
      // PostgREST menolak dengan PGRST201 dan daftar materi tampil kosong.
      "id, title, description, type, academic_year, semester, lecturer_name, download_count, like_count, created_at, course:courses(id, name, prodi_id), uploader:public_profiles!materials_uploader_id_fkey(display_name, angkatan)",
      { count: "exact" },
    )
    .eq("status", "published");

  const q = params.q?.trim();
  if (q) {
    // to_tsquery aman: bersihkan operator khusus tsquery.
    const sanitized = q.replace(/[^\p{L}\p{N}\s]/gu, " ").trim();
    if (sanitized) {
      query = query.textSearch("search_vector", sanitized, {
        type: "websearch",
        config: "indonesian",
      });
    }
  }
  if (params.type) query = query.eq("type", params.type);
  if (params.semester) query = query.eq("semester", Number(params.semester));

  switch (params.sort) {
    case "downloads":
      query = query.order("download_count", { ascending: false });
      break;
    case "likes":
      query = query.order("like_count", { ascending: false });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }

  const { data, error, count } = await query.range(from, from + perPage - 1);
  if (error) return { rows: [], total: 0, configured: true };

  return {
    rows: (data ?? []) as unknown as MaterialRow[],
    total: count ?? 0,
    configured: true,
  };
}

/** Statistik ringkas untuk landing page. */
export async function getPublicStats(): Promise<{
  materials: number;
  contributors: number;
  downloads: number;
}> {
  if (!isSupabaseConfigured()) {
    return { materials: 0, contributors: 0, downloads: 0 };
  }
  const supabase = await createClient();
  const [{ count: materials }, { count: contributors }, { data: totals }] =
    await Promise.all([
      supabase
        .from("materials")
        .select("id", { count: "exact", head: true })
        .eq("status", "published"),
      supabase
        .from("public_profiles")
        .select("id", { count: "exact", head: true })
        .gt("published_count", 0),
      supabase.from("materials").select("download_count").eq("status", "published"),
    ]);

  return {
    materials: materials ?? 0,
    contributors: contributors ?? 0,
    downloads: (totals ?? []).reduce(
      (acc, row) => acc + Number(row.download_count ?? 0),
      0,
    ),
  };
}
