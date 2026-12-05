import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import "@fontsource-variable/manrope/wght.css";
import "./globals.css";
import { AppShell } from "@/components/shell/app-shell";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: {
    default: "TidarShare — Pustaka Materi Mahasiswa UnTidar",
    template: "%s · TidarShare",
  },
  description:
    "Perpustakaan materi kuliah mahasiswa Universitas Tidar yang terstruktur per fakultas, prodi, dan mata kuliah. Inisiatif komunitas, bukan produk resmi universitas.",
  applicationName: "TidarShare",
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b1220",
};

type ShellSession = {
  displayName: string;
  email: string | null;
  prodiName: string | null;
  isVerified: boolean;
  isModerator: boolean;
  isAdmin: boolean;
};

/**
 * Sesi untuk kerangka aplikasi. Selalu menyentuh cookies agar tata letak
 * tidak dibekukan statis saat build tanpa env.
 */
async function getShellSession(): Promise<{
  session: ShellSession | null;
  badges: { unread: number; pending: number };
}> {
  await cookies();

  if (!isSupabaseConfigured()) {
    return { session: null, badges: { unread: 0, pending: 0 } };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { session: null, badges: { unread: 0, pending: 0 } };

  const { data: profile } = await supabase
    .from("users")
    .select("display_name, role, is_verified, prodi:prodis(name)")
    .eq("id", user.id)
    .maybeSingle();

  const isModerator =
    profile?.role === "moderator" || profile?.role === "admin";
  const isAdmin = profile?.role === "admin";

  const [{ count: unread }, { count: pending }] = await Promise.all([
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("is_read", false),
    isModerator
      ? supabase
          .from("materials")
          .select("id", { count: "exact", head: true })
          .eq("status", "pending")
      : Promise.resolve({ count: 0 }),
  ]);

  return {
    session: {
      displayName:
        profile?.display_name ?? user.email?.split("@")[0] ?? "Akun",
      email: user.email ?? null,
      prodiName:
        (profile?.prodi as unknown as { name: string } | null)?.name ?? null,
      isVerified: Boolean(profile?.is_verified),
      isModerator,
      isAdmin,
    },
    badges: { unread: unread ?? 0, pending: pending ?? 0 },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { session, badges } = await getShellSession();

  return (
    <html lang="id">
      <body className="antialiased">
        <AppShell session={session} badges={badges}>
          {children}
        </AppShell>
      </body>
    </html>
  );
}
