import { PageHeader } from "@/components/ui/page-header";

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
      <PageHeader
        breadcrumbs={[
          { label: "Beranda", href: "/" },
          { label: title },
        ]}
        title={title}
        description={`Terakhir diperbarui: ${updated}`}
      />
      <p className="mt-4 text-base leading-relaxed text-muted-foreground">{intro}</p>

      <div className="mt-6 border-t pt-6 text-sm leading-relaxed [&_a]:font-medium [&_a]:text-primary-strong [&_a]:underline [&_h2]:mt-8 [&_h2]:font-serif [&_h2]:text-h2 [&_h2]:font-semibold [&_h2]:text-foreground [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-5 [&_p]:text-muted-foreground [&_strong]:text-foreground [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
        {children}
      </div>

      <p className="mt-10 border-t pt-6 text-xs leading-relaxed text-muted-foreground">
        TidarShare adalah inisiatif komunitas mahasiswa dan tidak berafiliasi
        resmi dengan Universitas Tidar.
      </p>
    </div>
  );
}
