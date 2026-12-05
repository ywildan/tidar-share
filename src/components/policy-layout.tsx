import Link from "next/link";

export function PolicyLayout({
  title,
  updated,
  intro,
  children,
}: {
  title: string;
  updated: string;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground hover:underline">
          Beranda
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{title}</span>
      </nav>

      <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
        {title}
      </h1>
      <p className="mt-1 text-xs text-muted-foreground">Terakhir diperbarui: {updated}</p>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{intro}</p>

      <div className="prose-tidar mt-6 space-y-4 text-sm leading-relaxed [&_h2]:mt-8 [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-foreground [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5 [&_p]:text-muted-foreground">
        {children}
      </div>

      <p className="mt-10 border-t pt-6 text-xs leading-relaxed text-muted-foreground">
        TidarShare adalah inisiatif komunitas mahasiswa dan tidak berafiliasi
        resmi dengan Universitas Tidar.
      </p>
    </div>
  );
}
