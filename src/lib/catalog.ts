/**
 * Katalog akademik: tipe, label, dan akses data.
 *
 * Sumber kebenaran struktur (fakultas/prodi) ada di database.
 * File `src/data/catalog.json` adalah salinan statis yang dipakai
 * sebagai fallback ketika Supabase belum dikonfigurasi, sehingga
 * halaman browse tetap bisa dirender saat development awal.
 */
import catalogJson from "@/data/catalog.json";

export type Jenjang = "S1" | "S2" | "S3" | "D3" | "D4" | "PROFESI";

export type Prodi = {
  code: string;
  name: string;
  jenjang: Jenjang;
};

export type Faculty = {
  code: string;
  name: string;
  shortName: string;
  description: string;
  prodis: Prodi[];
};

export type FacultyWithId = Omit<Faculty, "prodis"> & {
  id: string;
  prodis: (Prodi & { id: string })[];
};

export const catalog = catalogJson as { faculties: Faculty[] };

export const JENJANG_LABEL: Record<Jenjang, string> = {
  S1: "S1",
  S2: "S2",
  S3: "S3",
  D3: "D3",
  D4: "D4",
  PROFESI: "Profesi",
};

export const MATERIAL_TYPES = [
  { value: "slide_kuliah", label: "Slide Kuliah" },
  { value: "rangkuman", label: "Rangkuman" },
  { value: "soal_ujian", label: "Soal Ujian" },
  { value: "jawaban_ujian", label: "Jawaban Ujian" },
  { value: "laporan_praktikum", label: "Laporan Praktikum" },
  { value: "modul_praktikum", label: "Modul Praktikum" },
  { value: "catatan", label: "Catatan" },
  { value: "presentasi_mahasiswa", label: "Presentasi Mahasiswa" },
  { value: "e_book_legal", label: "E-Book Legal" },
  { value: "lainnya", label: "Lainnya" },
] as const;

export type MaterialType = (typeof MATERIAL_TYPES)[number]["value"];

export const MATERIAL_TYPE_LABEL: Record<MaterialType, string> =
  Object.fromEntries(MATERIAL_TYPES.map((t) => [t.value, t.label])) as Record<
    MaterialType,
    string
  >;

export const REJECTION_REASONS = [
  { value: "hak_cipta", label: "Melanggar hak cipta" },
  { value: "bukan_materi_kuliah", label: "Bukan materi kuliah" },
  { value: "kualitas_buruk", label: "Kualitas buruk / tidak relevan" },
  { value: "spam", label: "Spam" },
  { value: "duplikat", label: "Duplikat" },
  { value: "lainnya", label: "Lainnya" },
] as const;

export const REPORT_REASONS = REJECTION_REASONS;

export const FACULTY_ACCENT: Record<string, string> = {
  FE: "bg-amber-100 text-amber-900 ring-amber-200",
  FKIP: "bg-sky-100 text-sky-900 ring-sky-200",
  FISIP: "bg-violet-100 text-violet-900 ring-violet-200",
  FAPERTA: "bg-emerald-100 text-emerald-900 ring-emerald-200",
  FT: "bg-rose-100 text-rose-900 ring-rose-200",
};

export function getFacultyByCode(code: string): Faculty | undefined {
  return catalog.faculties.find(
    (f) => f.code.toLowerCase() === code.toLowerCase(),
  );
}

export function totalProdi(): number {
  return catalog.faculties.reduce((acc, f) => acc + f.prodis.length, 0);
}
