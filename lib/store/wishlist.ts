"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WishlistState {
  slugs: string[];
  toggleSlug: (slug: string) => void;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      slugs: [],
      toggleSlug: (slug) => {
        const exists = get().slugs.includes(slug);
        set({
          slugs: exists ? get().slugs.filter((s) => s !== slug) : [...get().slugs, slug],
        });
      },
      clearWishlist: () => set({ slugs: [] }),
    }),
    {
      name: "veloura-wishlist",
    }
  )
);
