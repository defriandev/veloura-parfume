"use client";

import { useProgress } from "@react-three/drei";
import { Maximize2, Minimize2 } from "lucide-react";

interface LoadingOverlayProps {
  posterUrl: string;
  alt: string;
  visible: boolean;
}

export function LoadingOverlay({ posterUrl, alt, visible }: LoadingOverlayProps) {
  const { progress, active } = useProgress();
  const displayProgress = Math.min(100, Math.max(0, Math.round(progress)));

  if (!visible) return null;

  return (
    <div
      className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/90 transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
      aria-live="polite"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={posterUrl} alt={alt} className="h-full w-full object-contain p-8 opacity-85" />
      <div className="absolute inset-x-6 bottom-5 flex flex-col gap-2">
        <div className="flex items-center justify-between font-mono text-[11px] text-muted">
          <span>{active ? "Memuat model 3D" : "Menyiapkan studio"}</span>
          <span className="text-accent">{displayProgress}%</span>
        </div>
        <div className="h-[2px] w-full overflow-hidden bg-surface-elevated">
          <div
            className="h-full bg-accent transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ width: `${Math.max(displayProgress, 8)}%` }}
          />
        </div>
      </div>
    </div>
  );
}

interface FullscreenButtonProps {
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export function FullscreenButton({ isFullscreen, onToggleFullscreen }: FullscreenButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggleFullscreen}
      className="absolute right-4 bottom-4 z-20 inline-flex items-center gap-2 border border-border-subtle bg-background/80 px-3 py-2 font-mono text-[11px] text-foreground backdrop-blur-md transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      aria-label={isFullscreen ? "Keluar dari layar penuh" : "Tampilkan layar penuh"}
    >
      {isFullscreen ? (
        <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      <span>{isFullscreen ? "Tutup" : "Layar Penuh"}</span>
    </button>
  );
}
