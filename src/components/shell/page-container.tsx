/**
 * Area konten standar: lebar maksimum + padding responsif. Komponen server
 * murni supaya tidak menambah bundel JS halaman.
 */
export function PageContainer({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`mx-auto w-full max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pt-9 ${className}`}
    >
      {children}
    </div>
  );
}
