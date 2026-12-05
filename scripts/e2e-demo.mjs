#!/usr/bin/env node
/**
 * Uji asap lewat BROWSER SUNGGUHAN (Chromium headless).
 *
 *   node scripts/e2e-demo.mjs https://<domain-publik>
 *
 * Masuk sebagai setiap akun demo, lalu memeriksa isi halaman yang relevan
 * untuk peran itu — termasuk memastikan moderator prodi lain TIDAK melihat
 * antrean prodi yang bukan wilayahnya.
 *
 * Butuh Chromium. Atur lokasinya lewat CHROME_PATH bila bukan salah satu
 * lokasi bawaan.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import puppeteer from "puppeteer-core";

const APP = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");

const KANDIDAT_CHROME = [
  process.env.CHROME_PATH,
  "/usr/lib/chromium/chromium",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/usr/bin/google-chrome",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean);

const executablePath = KANDIDAT_CHROME.find((p) => fs.existsSync(p));
if (!executablePath) {
  console.error("Chromium tidak ditemukan. Set CHROME_PATH ke binary Chrome/Chromium.");
  process.exit(1);
}

const AKUN = [
  {
    email: "mahasiswa@students.untidar.ac.id",
    nama: "Mahasiswa",
    halaman: ["/dashboard"],
    harusAda: ["Disimpan", "Catatan Manajemen Keuangan"],
    harusTidakAda: ["Panel admin", "Moderasi"],
  },
  {
    email: "kontributor@students.untidar.ac.id",
    nama: "Kontributor",
    halaman: ["/dashboard"],
    harusAda: ["Materi saya", "Rangkuman Struktur Data untuk UTS"],
    harusTidakAda: ["Panel admin"],
  },
  {
    email: "mod.ti@students.untidar.ac.id",
    nama: "Moderator TI",
    halaman: ["/moderasi"],
    harusAda: ["Moderasi", "Laporan Praktikum Basis Data Modul 3"],
    harusTidakAda: ["Ringkasan Manajemen Keuangan untuk Kuis", "Panel admin"],
  },
  {
    email: "mod.mnj@students.untidar.ac.id",
    nama: "Moderator MNJ",
    halaman: ["/moderasi"],
    harusAda: ["Moderasi", "Ringkasan Manajemen Keuangan untuk Kuis"],
    harusTidakAda: ["Laporan Praktikum Basis Data Modul 3", "Panel Admin"],
  },
  {
    email: "admin@students.untidar.ac.id",
    nama: "Admin",
    halaman: ["/admin", "/moderasi"],
    harusAda: ["Panel admin", "Struktur akademik", "Moderasi", "Laporan Praktikum Basis Data Modul 3"],
    harusTidakAda: [],
  },
  {
    email: "belumverifikasi@students.untidar.ac.id",
    nama: "Belum verifikasi",
    halaman: ["/unggah"],
    harusAda: ["Akun belum aktif"],
    harusTidakAda: [],
  },
];

const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "tidar-e2e-"));

const browser = await puppeteer.launch({
  executablePath,
  headless: true,
  userDataDir,
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"],
});

let gagal = 0;

for (const akun of AKUN) {
  // Konteks terisolasi per akun: cookie sesi akun sebelumnya tidak boleh
  // tercampur, supaya hasil tiap akun benar-benar independen.
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  page.setDefaultTimeout(60000);

  try {
    // Tunggu hydration selesai sebelum mengisi form. Kalau tidak, React
    // bisa me-render ulang form SETELAH kita mengetik dan mengosongkan
    // isian, sehingga yang terkirim adalah form kosong.
    await page.goto(`${APP}/masuk?mode=sandi`, { waitUntil: "networkidle2" });
    await page.waitForSelector("#password");
    await new Promise((r) => setTimeout(r, 700));

    await page.type("#email", akun.email);
    await page.type("#password", "demo1234");

    const terisi = await page.evaluate(() => ({
      e: document.querySelector("#email")?.value ?? "",
      p: document.querySelector("#password")?.value ?? "",
    }));
    if (terisi.e !== akun.email || terisi.p !== "demo1234") {
      throw new Error(`form tidak terisi (email="${terisi.e}", sandi ${terisi.p ? "ada" : "kosong"})`);
    }

    // Klik tombol submit DI DALAM form login. Selektor generik
    // 'button[type="submit"]' bisa mengenai tombol "Keluar" di header.
    const pwField = await page.$("#password");
    const formHandle = await pwField.evaluateHandle((el) => el.closest("form"));
    const tombol = await formHandle.$('button[type="submit"]');
    await tombol.click();

    // Server action melakukan redirect dari sisi klien, jadi jangan
    // bergantung pada waitForNavigation — tunggu sampai URL benar-benar
    // meninggalkan /masuk.
    await page
      .waitForFunction(() => !location.pathname.startsWith("/masuk"), { timeout: 45000 })
      .catch(() => null);

    if (page.url().includes("/masuk")) {
      const pesan = await page.evaluate(() => document.body.innerText);
      const baris = pesan.split("\n").map((s) => s.trim()).filter(Boolean);
      const galat = baris.filter((b) => /salah|gagal|minimal|valid|dibatasi|terverifikasi/i.test(b));
      throw new Error("gagal masuk — " + (galat[0] ?? baris.slice(-2).join(" | ")).slice(0, 140));
    }

    let teks = "";
    for (const h of akun.halaman) {
      await page.goto(`${APP}${h}`, { waitUntil: "networkidle2" });
      teks += "\n" + (await page.evaluate(() => document.body.innerText));
    }

    const hilang = akun.harusAda.filter((t) => !teks.includes(t));
    const bocor = akun.harusTidakAda.filter((t) => teks.includes(t));
    const lulus = !hilang.length && !bocor.length;
    if (!lulus) gagal++;

    console.log(`${lulus ? "✓" : "✗"} ${akun.nama} (${akun.email})`);
    if (hilang.length) console.log("    - tidak ditemukan:", hilang.join(", "));
    if (bocor.length) console.log("    - BOCOR (tidak seharusnya terlihat):", bocor.join(", "));
  } catch (e) {
    gagal++;
    console.log(`✗ ${akun.nama} — ${e.message.slice(0, 180)}`);
  } finally {
    await page.close();
    await context.close();
  }
}

// ---------------------------------------------------------------------
// Unduhan: memastikan tautan bertanda tangan mengarah ke domain PUBLIK
// (lewat proxy /sb) dan benar-benar menghasilkan berkas PDF.
// ---------------------------------------------------------------------
{
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  try {
    await page.goto(`${APP}/masuk?mode=sandi`, { waitUntil: "networkidle2" });
    await page.waitForSelector("#password");
    await new Promise((r) => setTimeout(r, 700));
    await page.type("#email", "mahasiswa@students.untidar.ac.id");
    await page.type("#password", "demo1234");
    const pw = await page.$("#password");
    const f = await pw.evaluateHandle((el) => el.closest("form"));
    await (await f.$('button[type="submit"]')).click();
    await page
      .waitForFunction(() => !location.pathname.startsWith("/masuk"), { timeout: 45000 })
      .catch(() => null);

    const hasil = await page.evaluate(async () => {
      const r = await fetch("/api/materials/aaaaaaaa-0000-0000-0000-000000000001/download", {
        redirect: "follow",
      });
      const buf = await r.arrayBuffer();
      const awal = new TextDecoder().decode(new Uint8Array(buf).slice(0, 5));
      return { status: r.status, tipe: r.headers.get("content-type"), ukuran: buf.byteLength, awal, url: r.url };
    });

    const publik = hasil.url.startsWith(APP);
    const lulus = hasil.status === 200 && (hasil.tipe ?? "").includes("pdf") && publik && hasil.awal === "%PDF-";
    if (!lulus) gagal++;

    console.log(`${lulus ? "✓" : "✗"} Unduhan (${hasil.status}, ${hasil.tipe}, ${hasil.ukuran} B, ${publik ? "domain publik" : "BUKAN domain publik"})`);
    if (!publik) console.log("    - tautan mengarah ke:", hasil.url.slice(0, 90));
  } catch (e) {
    gagal++;
    console.log(`✗ Unduhan — ${e.message.slice(0, 160)}`);
  } finally {
    await page.close();
    await context.close();
  }
}

await browser.close();
fs.rmSync(userDataDir, { recursive: true, force: true });

if (gagal) {
  console.error(`\n${gagal} dari ${AKUN.length} akun gagal diuji.`);
  process.exit(1);
}
console.log(`\n✓ ${AKUN.length} akun lolos uji browser.`);
