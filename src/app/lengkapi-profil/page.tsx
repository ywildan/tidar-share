import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { getFaculties } from "@/lib/queries";
import { ProfileForm } from "@/components/auth/profile-form";

// Halaman ini bergantung pada sesi pengguna. Paksa render dinamis agar
// tidak dibekukan sebagai HTML statis saat build berjalan tanpa env.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Lengkapi Profil" };

export default async function LengkapiProfilPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-xl font-semibold">Backend belum terhubung</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Lengkapi konfigurasi Supabase untuk melanjutkan.
        </p>
      </div>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/masuk");

  const { data: existing } = await supabase
    .from("users")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (existing) redirect("/dashboard");

  const faculties = await getFaculties();
  const prodiOptions = faculties.flatMap((f) =>
    f.prodis.map((p) => ({
      id: p.id,
      label: `${p.name} — ${f.shortName}`,
      code: p.code,
    })),
  );

  return (
    <div className="mx-auto w-full max-w-lg px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight">Lengkapi profil</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Email terverifikasi: <strong className="text-foreground">{user.email}</strong>
      </p>

      <div className="mt-6 rounded-xl border bg-card p-6 shadow-sm">
        <ProfileForm prodiOptions={prodiOptions} />
      </div>

      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        NPM tidak pernah ditampilkan ke publik. Dengan menyimpan, kamu menyetujui{" "}
        <Link href="/kebijakan/privasi" className="underline hover:text-foreground">
          kebijakan privasi
        </Link>
        .
      </p>
    </div>
  );
}
