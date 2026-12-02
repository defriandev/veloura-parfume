import type { Metadata } from "next";
import { Demo3DClient } from "@/components/three/Demo3DClient";

export const metadata: Metadata = {
  title: "Demo Viewer 3D",
  description:
    "Eksplorasi komponen ProductViewer3D dengan botol parfum kaca realistis, cairan, tutup logam PBR, dan fallback 2D.",
};

export default function Demo3DPage() {
  return (
    <main className="flex-1">
      <Demo3DClient />
    </main>
  );
}
