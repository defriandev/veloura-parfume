export type GlassMaterialMode = "transmission" | "physical";

export interface GlassMaterialConfig {
  mode?: GlassMaterialMode;
  transmission?: number;
  thickness?: number;
  ior?: number;
  roughness?: number;
  color?: string;
  attenuationColor?: string;
  attenuationDistance?: number;
  clearcoat?: number;
  envMapIntensity?: number;
}

export interface ProductViewer3DProps {
  /** URL file .glb (relatif dari /public atau URL CDN) */
  modelUrl: string;
  /** URL gambar poster 2D yang tampil lebih dulu & sebagai fallback */
  posterUrl: string;
  /** Teks alternatif untuk gambar poster (aksesibilitas & SEO) */
  alt: string;
  /** Konfigurasi material kaca realistis */
  glassMaterial?: GlassMaterialConfig;
  /** Warna cairan parfum opsional (override material cairan) */
  liquidColor?: string;
  /** Skala visual botol (misalnya untuk perbedaan ukuran 30/50/100 ml) */
  scaleMultiplier?: number;
  /** Mode tanpa bingkai agar botol melayang langsung di atas latar hero */
  frameless?: boolean;
  /** Class CSS tambahan untuk kontainer */
  className?: string;
  /** Paksa mode fallback 2D */
  forceFallback2D?: boolean;
}

export const DEFAULT_GLASS_CONFIG: Required<GlassMaterialConfig> = {
  mode: "transmission",
  transmission: 0.98,
  thickness: 0.35,
  ior: 1.52,
  roughness: 0.02,
  color: "#ffffff",
  attenuationColor: "#f6f1ea",
  attenuationDistance: 3.5,
  clearcoat: 1,
  envMapIntensity: 1.2,
};
