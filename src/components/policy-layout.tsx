import Link from "next/link";
import { PageHeader } from "@/components/ui/page-header";
import { PageContainer } from "@/components/shell/page-container";

const POLICY_LINKS = [
  { href: "/kebijakan/hak-cipta", label: "Hak cipta" },
  { href: "/kebijakan/privasi", label: "Privasi" },
  { href: "/kebijakan/pedoman", label: "Pedoman" },
  { href: "/kebijakan/pelaporan", label: "Pelaporan" },
];

export function PolicyLayout({
  title,
  activeLabel,
  updated,
  intro,
  children,
}: {
  title: string;
  activeLabel: string;
  updated: string;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <PageContainer className="max-w-4xl">
      <PageHeader
        breadcrumbs={[{ label: "Beranda", href: "/" }, { label: title }]}
        eyebrow="Kebijakan"
        title={title}
        description={`Terakhir diperbarui: ${updated}`}
      />

      <div className="mt-6 grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <nav aria-label="Kebijakan lain" className="rounded-2xl bg-card p-2 shadow-sm">
            <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-wider text-faint">
              Kebijakan
            </p>
            <ul>
              {POLICY_LINKS.map((link) => {
                const active = link.label === activeLabel;
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={
                        active
                          ? "flex min-h-11 items-center rounded-lg bg-background px-3 text-small font-semibold text-accent-foreground shadow-inset-sm sm:min-h-10"
                          : "flex min-h-11 items-center rounded-lg px-3 text-small font-medium text-muted-foreground transition-[background-color,box-shadow] hover:bg-white/50 hover:text-foreground hover:shadow-raised sm:min-h-10"
                      }
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        <div className="rounded-2xl bg-card p-5 shadow-sm sm:p-7">
          <p className="text-body leading-relaxed text-muted-foreground">{intro}</p>
          <div className="soft-divider mt-5" aria-hidden />
          <div className="mt-5 text-small leading-relaxed [&_a]:font-semibold [&_a]:text-indigo-700 [&_a]:underline [&_h2]:mt-7 [&_h2]:text-h3 [&_h2]:font-bold [&_h2]:text-foreground [&_h2:first-child]:mt-0 [&_li]:text-muted-foreground [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-5 [&_p]:text-muted-foreground [&_strong]:font-semibold [&_strong]:text-foreground [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
            {children}
          </div>
        </div>
      </div>

      <p className="mt-6 text-xs leading-relaxed text-subtle">
        TidarShare adalah inisiatif komunitas mahasiswa dan tidak berafiliasi
        resmi dengan Universitas Tidar.
      </p>
    </PageContainer>
  );
}
