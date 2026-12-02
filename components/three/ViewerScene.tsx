"use client";

import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { PerfumeModel } from "./PerfumeModel";
import type { GlassMaterialConfig } from "./types";

interface ViewerSceneProps {
  modelUrl: string;
  glassMaterial?: GlassMaterialConfig;
  liquidColor?: string;
  scaleMultiplier?: number;
  reducedMotion: boolean;
  onModelLoaded: () => void;
}

export function ViewerScene({
  modelUrl,
  glassMaterial,
  liquidColor,
  scaleMultiplier,
  reducedMotion,
  onModelLoaded,
}: ViewerSceneProps) {
  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight
        position={[3, 5, 4.5]}
        intensity={1.35}
        color="#ffffff"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-2.5, 1.5, 4]} intensity={0.75} color="#fdf1f5" />
      <pointLight position={[0, 0.2, -2]} intensity={2.2} distance={6} color="#ffe8f0" />

      {/* HDRI studio terang: memadukan softbox putih, aksen gelap untuk tepi kaca, dan tint blush */}
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#f7f5f8"]} />
        {/* Softbox putih kiri */}
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#ffffff"
          position={[-4.2, 0.5, 1.6]}
          rotation-y={Math.PI / 2.2}
          scale={[0.45, 7.5, 1]}
        />
        {/* Strip kontras gelap tipis di samping kiri-depan agar tepi kaca tegas di latar putih */}
        <Lightformer
          form="rect"
          intensity={0.12}
          color="#2f3447"
          position={[-3.2, 0.2, 3.0]}
          rotation-y={Math.PI / 3}
          scale={[0.22, 6, 1]}
        />
        {/* Softbox kanan dengan tint lembut */}
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#fdf1f5"
          position={[4.2, 0.5, 1.4]}
          rotation-y={-Math.PI / 2.2}
          scale={[0.4, 7, 1]}
        />
        {/* Softbox atas */}
        <Lightformer
          form="rect"
          intensity={2.0}
          color="#ffffff"
          position={[0, 4.5, -1.0]}
          rotation-x={Math.PI / 2.4}
          scale={[6, 0.45, 1]}
        />
      </Environment>

      <PerfumeModel
        modelUrl={modelUrl}
        glassMaterial={glassMaterial}
        liquidColor={liquidColor}
        scaleMultiplier={scaleMultiplier}
        reducedMotion={reducedMotion}
        onLoaded={onModelLoaded}
      />

      <ContactShadows
        position={[0, -1.08, 0]}
        opacity={0.28}
        scale={5.5}
        blur={2.6}
        far={2.8}
        color="#2f3447"
      />

      <OrbitControls
        makeDefault
        enablePan={false}
        enableDamping
        dampingFactor={0.05}
        minPolarAngle={Math.PI * 0.18}
        maxPolarAngle={Math.PI * 0.62}
        minDistance={2.2}
        maxDistance={6.5}
        rotateSpeed={0.75}
        zoomSpeed={0.8}
        touches={{
          ONE: THREE.TOUCH.ROTATE,
          TWO: THREE.TOUCH.DOLLY_PAN,
        }}
      />
    </>
  );
}
