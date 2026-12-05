"use client";

import { createContext, useContext } from "react";

export type ShellSession = {
  displayName: string;
  email: string | null;
  prodiName: string | null;
  isVerified: boolean;
  isModerator: boolean;
  isAdmin: boolean;
} | null;

export type ShellBadges = {
  /** Notifikasi belum dibaca milik pengguna. */
  unread: number;
  /** Materi yang menunggu review (hanya untuk moderator/admin). */
  pending: number;
};

export type ShellContextValue = {
  session: ShellSession;
  badges: ShellBadges;
  /** Buka/tutup sidebar di layar kecil. */
  navOpen: boolean;
  setNavOpen: (open: boolean) => void;
  /** Buka/tutup dialog pencarian (⌘K). */
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
};

export const ShellContext = createContext<ShellContextValue>({
  session: null,
  badges: { unread: 0, pending: 0 },
  navOpen: false,
  setNavOpen: () => {},
  searchOpen: false,
  setSearchOpen: () => {},
});

export function useShell() {
  return useContext(ShellContext);
}
