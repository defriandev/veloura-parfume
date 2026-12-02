"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Locale = "id" | "en";

interface LocaleState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
}

export const useLocaleStore = create<LocaleState>()(
  persist(
    (set, get) => ({
      locale: "id",
      setLocale: (locale) => set({ locale }),
      toggleLocale: () => set({ locale: get().locale === "id" ? "en" : "id" }),
    }),
    {
      name: "veloura-locale",
    }
  )
);

export const DICTIONARY = {
  id: {
    navHome: "Beranda",
    navCatalog: "Katalog",
    navQuiz: "Kuis Aroma",
    navDemo: "Demo 3D",
    navAccount: "Akun",
    addToCart: "Tambah ke Keranjang",
    addedToCart: "Ditambahkan ke Keranjang",
    exploreCatalog: "Jelajahi Katalog",
  },
  en: {
    navHome: "Home",
    navCatalog: "Catalog",
    navQuiz: "Scent Quiz",
    navDemo: "3D Demo",
    navAccount: "Account",
    addToCart: "Add to Cart",
    addedToCart: "Added to Cart",
    exploreCatalog: "Explore Catalog",
  },
} as const;
