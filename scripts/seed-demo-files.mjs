#!/usr/bin/env node
/**
 * Mengunggah berkas contoh untuk materi demo ke Storage Supabase lokal.
 *
 *   npm run demo:files
 *
 * Tanpa langkah ini, baris materi tetap ada tetapi tombol Unduh akan gagal
 * karena objeknya belum ada di bucket `materials`.
 *
 * Skrip ini juga menyelaraskan `file_size_bytes` di database dengan ukuran
 * berkas yang benar-benar diunggah.
 */
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

/**
 * Membaca `.env.local` tanpa dependensi tambahan.
 *
 * Kunci sengaja TIDAK ditulis di dalam skrip ini supaya tidak ikut ter-commit
 * dan tidak memicu pemindai rahasia GitHub.
 */
function muatEnv() {
  const berkas = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(berkas)) return;
  for (const baris of fs.readFileSync(berkas, "utf8").split("\n")) {
    const m = baris.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
}
muatEnv();

const URL =
  process.env.SUPABASE_INTERNAL_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!URL || !SERVICE_KEY) {
  console.error(
    "Butuh NEXT_PUBLIC_SUPABASE_URL/SUPABASE_INTERNAL_URL dan SUPABASE_SERVICE_ROLE_KEY.\n" +
      "Salin .env.example ke .env.local lalu isi dari keluaran `supabase status`.",
  );
  process.exit(1);
}

/** Membuat PDF satu halaman yang valid (xref dihitung otomatis). */
function buatPdf(judul, baris) {
  const escape = (t) => t.replace(/([\\()])/g, "\\$1");
  const isi = [
    "BT /F1 18 Tf 60 780 Td (" + escape(judul) + ") Tj ET",
    ...baris.map(
      (t, i) =>
        `BT /F1 12 Tf 60 ${720 - i * 22} Td (${escape(t)}) Tj ET`,
    ),
  ].join("\n");

  const objek = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] " +
      "/Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    `<< /Length ${Buffer.byteLength(isi)} >>\nstream\n${isi}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [];
  objek.forEach((body, i) => {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });

  const xrefPos = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objek.length + 1}\n0000000000 65535 f \n`;
  for (const off of offsets) {
    pdf += String(off).padStart(10, "0") + " 00000 n \n";
  }
  pdf +=
    `trailer\n<< /Size ${objek.length + 1} /Root 1 0 R >>\n` +
    `startxref\n${xrefPos}\n%%EOF\n`;

  return Buffer.from(pdf, "latin1");
}

const berkas = [
  {
    path: "demo/rangkuman-struktur-data.pdf",
    judul: "Rangkuman Struktur Data untuk UTS",
    baris: [
      "Array, linked list, stack, queue, tree, graph.",
      "Kompleksitas Big-O tiap struktur dibahas di bagian akhir.",
      "",
      "Catatan: berkas ini hanya contoh untuk demo TidarShare.",
    ],
  },
  {
    path: "demo/slide-react-dasar.pdf",
    judul: "Slide Pemrograman Web - React Dasar",
    baris: [
      "Pertemuan 1-7: komponen, props, state, hooks.",
      "Studi kasus: membuat daftar materi sederhana.",
      "",
      "Catatan: berkas ini hanya contoh untuk demo TidarShare.",
    ],
  },
  {
    path: "demo/soal-uas-basis-data.pdf",
    judul: "Soal UAS Basis Data 2023/2024",
    baris: [
      "1. Normalisasi tabel hingga 3NF.",
      "2. Tulis query JOIN untuk laporan bulanan.",
      "3. Jelaskan peran indeks pada performa query.",
      "",
      "Catatan: berkas ini hanya contoh untuk demo TidarShare.",
    ],
  },
  {
    path: "demo/catatan-manajemen-keuangan.pdf",
    judul: "Catatan Manajemen Keuangan Bab 1-5",
    baris: [
      "Nilai waktu uang, anuitas, dan analisis rasio.",
      "Contoh perhitungan lengkap di tiap bab.",
      "",
      "Catatan: berkas ini hanya contoh untuk demo TidarShare.",
    ],
  },
  {
    path: "demo/laporan-basis-data-modul3.pdf",
    judul: "Laporan Praktikum Basis Data Modul 3",
    baris: [
      "Normalisasi hingga 3NF dan query SQL lanjutan.",
      "Langkah praktikum beserta tangkapan layar.",
      "",
      "Catatan: berkas ini hanya contoh untuk demo TidarShare.",
    ],
  },
  {
    path: "demo/soal-struktur-data.pdf",
    judul: "Kumpulan Soal Struktur Data",
    baris: [
      "Berkas contoh untuk materi yang berstatus ditolak.",
      "",
      "Catatan: berkas ini hanya contoh untuk demo TidarShare.",
    ],
  },
  {
    path: "demo/ringkasan-manajemen-keuangan.pdf",
    judul: "Ringkasan Manajemen Keuangan untuk Kuis",
    baris: [
      "Rumus nilai waktu uang dan analisis rasio.",
      "",
      "Catatan: berkas ini hanya contoh untuk demo TidarShare.",
    ],
  },
];

const supabase = createClient(URL, SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

let gagal = 0;

for (const b of berkas) {
  const pdf = buatPdf(b.judul, b.baris);

  const { error } = await supabase.storage
    .from("materials")
    .upload(b.path, pdf, { contentType: "application/pdf", upsert: true });

  if (error) {
    console.error(`✗ ${b.path}: ${error.message}`);
    gagal++;
    continue;
  }

  // Selaraskan ukuran di database dengan berkas sungguhan.
  const { error: upErr } = await supabase
    .from("materials")
    .update({ file_size_bytes: pdf.length })
    .eq("file_path", b.path);

  if (upErr) {
    console.error(`✗ metadata ${b.path}: ${upErr.message}`);
    gagal++;
    continue;
  }

  console.log(`✓ ${b.path} (${pdf.length} bytes)`);
}

if (gagal) {
  console.error(`\n${gagal} berkas gagal diunggah.`);
  process.exit(1);
}
console.log(`\n✓ ${berkas.length} berkas demo terunggah ke bucket "materials".`);
