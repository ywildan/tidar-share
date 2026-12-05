import Link from "next/link";

const linkClass =
  "inline-flex min-h-11 items-center rounded-md text-slate-300 hover:text-white hover:underline sm:min-h-0";

export function SiteFooter() {
  return (
    <footer className="border-t-[3px] border-gold-500 bg-navy-900 text-slate-300">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <p className="text-base font-extrabold tracking-tight text-white">
              TidarShare
            </p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-300">
              Perpustakaan materi kuliah yang dibangun oleh mahasiswa, untuk
              mahasiswa. Terstruktur per fakultas, program studi, dan mata
              kuliah.
            </p>
          </div>

          <nav aria-label="Tautan kebijakan" className="text-sm">
            <p className="text-sm font-bold uppercase tracking-wider text-white">
              Kebijakan
            </p>
            <ul className="mt-2 space-y-1 text-slate-300">
              <li>
                <Link className={linkClass} href="/kebijakan/hak-cipta">
                  Hak Cipta &amp; Takedown
                </Link>
              </li>
              <li>
                <Link className={linkClass} href="/kebijakan/privasi">
                  Kebijakan Privasi
                </Link>
              </li>
              <li>
                <Link className={linkClass} href="/kebijakan/pedoman">
                  Pedoman Komunitas
                </Link>
              </li>
              <li>
                <Link className={linkClass} href="/kebijakan/pelaporan">
                  Lapor Konten
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Tautan situs" className="text-sm">
            <p className="text-sm font-bold uppercase tracking-wider text-white">
              Situs
            </p>
            <ul className="mt-2 space-y-1 text-slate-300">
              <li>
                <Link className={linkClass} href="/materi">
                  Cari Materi
                </Link>
              </li>
              <li>
                <Link className={linkClass} href="/fakultas">
                  Jelajahi Fakultas
                </Link>
              </li>
              <li>
                <Link className={linkClass} href="/tentang">
                  Tentang Proyek
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-8 space-y-2 border-t border-white/15 pt-6 text-xs leading-relaxed text-slate-400">
          <p className="text-sm font-semibold text-white">
            TidarShare adalah inisiatif komunitas mahasiswa dan tidak
            berafiliasi resmi dengan Universitas Tidar.
          </p>
          <p>
            Kami tidak menggunakan logo, lambang, atau atribut resmi universitas.
            Seluruh materi diunggah oleh mahasiswa dan menjadi tanggung jawab
            pengunggahnya. Pemilik hak cipta dapat mengajukan takedown.
          </p>
          <p>© {new Date().getFullYear()} TidarShare. Dibuat oleh mahasiswa.</p>
        </div>
      </div>
    </footer>
  );
}
