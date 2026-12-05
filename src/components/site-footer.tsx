import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t bg-muted/40">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <p className="text-sm font-semibold">TidarShare</p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              Perpustakaan materi kuliah yang dibangun oleh mahasiswa, untuk
              mahasiswa. Terstruktur per fakultas, program studi, dan mata
              kuliah.
            </p>
          </div>

          <nav aria-label="Tautan kebijakan" className="text-sm">
            <p className="font-medium">Kebijakan</p>
            <ul className="mt-2 space-y-1.5 text-muted-foreground">
              <li>
                <Link className="hover:text-foreground hover:underline" href="/kebijakan/hak-cipta">
                  Hak Cipta &amp; Takedown
                </Link>
              </li>
              <li>
                <Link className="hover:text-foreground hover:underline" href="/kebijakan/privasi">
                  Kebijakan Privasi
                </Link>
              </li>
              <li>
                <Link className="hover:text-foreground hover:underline" href="/kebijakan/pedoman">
                  Pedoman Komunitas
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Tautan situs" className="text-sm">
            <p className="font-medium">Situs</p>
            <ul className="mt-2 space-y-1.5 text-muted-foreground">
              <li>
                <Link className="hover:text-foreground hover:underline" href="/fakultas">
                  Jelajahi Fakultas
                </Link>
              </li>
              <li>
                <Link className="hover:text-foreground hover:underline" href="/tentang">
                  Tentang Proyek
                </Link>
              </li>
              <li>
                <Link className="hover:text-foreground hover:underline" href="/kebijakan/pelaporan">
                  Lapor Konten
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-8 space-y-2 border-t pt-6 text-xs leading-relaxed text-muted-foreground">
          <p className="font-medium text-foreground">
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
