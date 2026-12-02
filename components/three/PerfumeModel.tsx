"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Center, MeshTransmissionMaterial, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { DEFAULT_GLASS_CONFIG, type GlassMaterialConfig } from "./types";

const DRACO_DECODER_PATH =
  process.env.NEXT_PUBLIC_DRACO_DECODER_PATH ||
  "https://www.gstatic.com/draco/versioned/decoders/1.5.7/";

interface PerfumeModelProps {
  modelUrl: string;
  glassMaterial?: GlassMaterialConfig;
  liquidColor?: string;
  scaleMultiplier?: number;
  reducedMotion: boolean;
  onLoaded?: () => void;
}

type MaterialRole = "glass" | "liquid" | "metal" | "default";

function classifyMeshRole(meshName: string, materialName: string): MaterialRole {
  const combined = `${meshName} ${materialName}`.toLowerCase();
  if (
    combined.includes("glass") ||
    combined.includes("bottle") ||
    combined.includes("kaca") ||
    combined.includes("botol")
  ) {
    return "glass";
  }
  if (combined.includes("liquid") || combined.includes("cairan") || combined.includes("juice")) {
    return "liquid";
  }
  if (
    combined.includes("cap") ||
    combined.includes("metal") ||
    combined.includes("collar") ||
    combined.includes("nozzle") ||
    combined.includes("tutup")
  ) {
    return "metal";
  }
  return "default";
}

interface MeshEntry {
  key: string;
  geometry: THREE.BufferGeometry;
  material: THREE.Material | THREE.Material[];
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  role: MaterialRole;
}

export function PerfumeModel({
  modelUrl,
  glassMaterial,
  liquidColor,
  scaleMultiplier = 1,
  reducedMotion,
  onLoaded,
}: PerfumeModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const gltf = useGLTF(modelUrl, DRACO_DECODER_PATH);

  const glass = useMemo(() => ({ ...DEFAULT_GLASS_CONFIG, ...glassMaterial }), [glassMaterial]);

  useEffect(() => {
    onLoaded?.();
  }, [onLoaded]);

  const meshEntries = useMemo<MeshEntry[]>(() => {
    const entries: MeshEntry[] = [];
    gltf.scene.updateMatrixWorld(true);

    gltf.scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        const matName = Array.isArray(child.material)
          ? child.material.map((m) => m.name).join(" ")
          : child.material?.name || "";
        const role = classifyMeshRole(child.name, matName);

        const pos = new THREE.Vector3();
        const quat = new THREE.Quaternion();
        const scl = new THREE.Vector3();
        child.matrixWorld.decompose(pos, quat, scl);
        const euler = new THREE.Euler().setFromQuaternion(quat);

        entries.push({
          key: child.uuid,
          geometry: child.geometry,
          material: child.material,
          position: [pos.x, pos.y, pos.z],
          rotation: [euler.x, euler.y, euler.z],
          scale: [scl.x, scl.y, scl.z],
          role,
        });
      }
    });

    return entries;
  }, [gltf.scene]);

  const physicalGlassMat = useMemo(() => {
    if (glass.mode !== "physical") return null;
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(glass.color),
      transmission: glass.transmission,
      thickness: glass.thickness,
      ior: glass.ior,
      roughness: glass.roughness,
      metalness: 0,
      clearcoat: glass.clearcoat,
      clearcoatRoughness: 0.02,
      attenuationColor: new THREE.Color(glass.attenuationColor),
      attenuationDistance: glass.attenuationDistance,
      envMapIntensity: glass.envMapIntensity,
      transparent: true,
    });
  }, [glass]);

  const liquidMat = useMemo(() => {
    const color = liquidColor || "#C87D32";
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(color),
      emissive: new THREE.Color("#6e3809"),
      emissiveIntensity: 0.28,
      transmission: 0.84,
      thickness: 0.55,
      ior: 1.36,
      roughness: 0.05,
      metalness: 0,
      attenuationColor: new THREE.Color(color),
      attenuationDistance: 1.2,
      envMapIntensity: 1.15,
      transparent: true,
    });
  }, [liquidColor]);

  useEffect(() => {
    return () => {
      physicalGlassMat?.dispose();
      liquidMat.dispose();
    };
  }, [physicalGlassMat, liquidMat]);

  // Botol diam saat idle; hanya bereaksi halus mengikuti kursor dengan damping
  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const targetScale = scaleMultiplier;
    group.scale.x = THREE.MathUtils.damp(group.scale.x, targetScale, 6, delta);
    group.scale.y = THREE.MathUtils.damp(group.scale.y, targetScale, 6, delta);
    group.scale.z = THREE.MathUtils.damp(group.scale.z, targetScale, 6, delta);

    if (reducedMotion) {
      group.rotation.x = 0;
      group.rotation.y = 0;
      return;
    }

    const targetY = state.pointer.x * 0.08;
    const targetX = -state.pointer.y * 0.04;
    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetY, 4, delta);
    group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetX, 4, delta);
  });

  return (
    <Center>
      <group ref={groupRef}>
        {meshEntries.map((entry) => {
          if (entry.role === "glass" && glass.mode === "transmission") {
            return (
              <mesh
                key={entry.key}
                geometry={entry.geometry}
                position={entry.position}
                rotation={entry.rotation}
                scale={entry.scale}
                castShadow
                receiveShadow
              >
                <MeshTransmissionMaterial
                  transmission={glass.transmission}
                  thickness={glass.thickness}
                  ior={glass.ior}
                  roughness={glass.roughness}
                  color={glass.color}
                  attenuationColor={glass.attenuationColor}
                  attenuationDistance={glass.attenuationDistance}
                  clearcoat={glass.clearcoat}
                  clearcoatRoughness={0.02}
                  envMapIntensity={glass.envMapIntensity}
                  backside
                  samples={8}
                  resolution={512}
                />
              </mesh>
            );
          }

          if (entry.role === "glass" && physicalGlassMat) {
            return (
              <mesh
                key={entry.key}
                geometry={entry.geometry}
                material={physicalGlassMat}
                position={entry.position}
                rotation={entry.rotation}
                scale={entry.scale}
                castShadow
                receiveShadow
              />
            );
          }

          if (entry.role === "liquid") {
            return (
              <mesh
                key={entry.key}
                geometry={entry.geometry}
                material={liquidMat}
                position={entry.position}
                rotation={entry.rotation}
                scale={entry.scale}
              />
            );
          }

          return (
            <mesh
              key={entry.key}
              geometry={entry.geometry}
              material={entry.material}
              position={entry.position}
              rotation={entry.rotation}
              scale={entry.scale}
              castShadow
              receiveShadow
            />
          );
        })}
      </group>
    </Center>
  );
}
