"use client";

import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { detectDeviceCapability, type DeviceCapability } from "@/lib/webgl";
import type { ProductViewer3DProps } from "./types";
import { ViewerScene } from "./ViewerScene";
import { FullscreenButton, LoadingOverlay } from "./ViewerOverlay";

interface ErrorBoundaryState {
  hasError: boolean;
}

class ViewerErrorBoundary extends Component<
  { children: ReactNode; onError: () => void },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

const subscribeNoop = () => () => {};

function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

let cachedCapability: DeviceCapability | null = null;
function getCapabilitySnapshot(): DeviceCapability | null {
  if (!cachedCapability) {
    cachedCapability = detectDeviceCapability();
  }
  return cachedCapability;
}

export function ProductViewer3D({
  modelUrl,
  posterUrl,
  alt,
  glassMaterial,
  liquidColor,
  scaleMultiplier = 1,
  frameless = false,
  className = "",
  forceFallback2D = false,
}: ProductViewer3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const capability = useSyncExternalStore(subscribeNoop, getCapabilitySnapshot, () => null);
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  const [loadedUrl, setLoadedUrl] = useState<string | null>(null);
  const [erroredUrl, setErroredUrl] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [cssFullscreen, setCssFullscreen] = useState(false);

  const modelReady = loadedUrl === modelUrl;
  const modelError = erroredUrl === modelUrl;

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
    };
  }, []);

  const handleModelLoaded = useCallback(() => {
    setLoadedUrl(modelUrl);
  }, [modelUrl]);

  const handleModelError = useCallback(() => {
    setErroredUrl(modelUrl);
  }, [modelUrl]);

  const handleToggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;

    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => undefined);
      setCssFullscreen(false);
      return;
    }

    if (typeof el.requestFullscreen === "function") {
      try {
        await el.requestFullscreen();
        return;
      } catch {
        // Fallback ke CSS fullscreen (mis. iOS Safari)
      }
    }
    setCssFullscreen((prev) => !prev);
  }, []);

  const showFallback2D =
    forceFallback2D ||
    modelError ||
    (capability !== null && (!capability.webglSupported || capability.isLowEnd));

  const activeFullscreen = isFullscreen || cssFullscreen;

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden ${
        frameless
          ? "bg-transparent"
          : "border border-border-subtle bg-radial from-[#ffffff] via-[#faf7f9] to-[#f4eef2]"
      } ${
        activeFullscreen
          ? "fixed inset-0 z-50 h-screen w-screen border-none bg-background"
          : "aspect-[4/5] w-full sm:aspect-square"
      } ${className}`}
      role="region"
      aria-label={`Penampil 3D interaktif: ${alt}`}
    >
      {showFallback2D ? (
        <div className="relative flex h-full w-full flex-col items-center justify-center p-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={posterUrl} alt={alt} className="h-full w-full object-contain" />
          <span className="absolute top-4 left-4 font-mono text-[11px] text-muted">
            {modelError ? "Pratinjau 2D" : "Pratinjau 2D — Mode Hemat"}
          </span>
        </div>
      ) : (
        <>
          <LoadingOverlay posterUrl={posterUrl} alt={alt} visible={!modelReady} />

          {capability && (
            <ViewerErrorBoundary key={modelUrl} onError={handleModelError}>
              <Canvas
                shadows
                dpr={capability.dpr}
                camera={{ position: [0, 0.45, 3.8], fov: 35, near: 0.1, far: 50 }}
                gl={{
                  alpha: true,
                  antialias: true,
                  powerPreference: "high-performance",
                  toneMapping: THREE.ACESFilmicToneMapping,
                  toneMappingExposure: 1.0,
                }}
                className="h-full w-full touch-none"
              >
                <Suspense fallback={null}>
                  <ViewerScene
                    modelUrl={modelUrl}
                    glassMaterial={glassMaterial}
                    liquidColor={liquidColor}
                    scaleMultiplier={scaleMultiplier}
                    reducedMotion={reducedMotion}
                    onModelLoaded={handleModelLoaded}
                  />
                </Suspense>
              </Canvas>
            </ViewerErrorBoundary>
          )}

          <FullscreenButton
            isFullscreen={activeFullscreen}
            onToggleFullscreen={handleToggleFullscreen}
          />
        </>
      )}
    </div>
  );
}
