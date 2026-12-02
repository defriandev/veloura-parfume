export interface DeviceCapability {
  webglSupported: boolean;
  isLowEnd: boolean;
  dpr: [number, number];
}

/**
 * Mendeteksi ketersediaan WebGL dan perkiraan kemampuan perangkat
 * untuk menentukan apakah viewer 3D dapat berjalan optimal atau perlu fallback 2D.
 */
export function detectDeviceCapability(): DeviceCapability {
  if (typeof window === "undefined") {
    return { webglSupported: true, isLowEnd: false, dpr: [1, 2] };
  }

  let webglSupported = false;
  let rendererName = "";

  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: true });

    if (gl) {
      webglSupported = true;
      const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
      if (debugInfo) {
        rendererName = String(
          gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || ""
        ).toLowerCase();
      }
    }
  } catch {
    webglSupported = false;
  }

  const hardwareConcurrency = navigator.hardwareConcurrency ?? 4;
  const deviceMemory =
    "deviceMemory" in navigator
      ? Number((navigator as Navigator & { deviceMemory?: number }).deviceMemory)
      : 4;

  const isSoftwareRenderer =
    rendererName.includes("swiftshader") ||
    rendererName.includes("llvmpipe") ||
    rendererName.includes("software");

  const isLowEnd = isSoftwareRenderer || hardwareConcurrency <= 2 || deviceMemory <= 2;

  return {
    webglSupported,
    isLowEnd,
    dpr: isLowEnd ? [1, 1.25] : [1, 2],
  };
}
