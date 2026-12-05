"use client";

import { useEffect } from "react";

/**
 * Menaikkan view_count sekali per sesi tab per materi.
 *
 * Memakai fetch ke route internal (bukan supabase-js) agar halaman detail
 * tidak ikut membawa bundle klien Supabase. Kegagalan dicatat diam-diam:
 * statistik tampilan tidak boleh merusak pengalaman baca.
 */
export function ViewPing({ materialId }: { materialId: string }) {
  useEffect(() => {
    const key = `tidar:view:${materialId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      return;
    }

    fetch(`/api/materials/${materialId}/view`, {
      method: "POST",
      keepalive: true,
    }).catch(() => {});
  }, [materialId]);

  return null;
}
