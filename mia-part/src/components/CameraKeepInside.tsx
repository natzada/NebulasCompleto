// src/components/CameraKeepInside.tsx
"use client";

import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import React from "react";

/**
 * Mantém a câmera dentro de uma área delimitada.
 * Ideal para o modo first-person, evitando sair da farmácia.
 */

interface Props {
    bounds?: {
        minX?: number;
        maxX?: number;
        minZ?: number;
        maxZ?: number;
    };
    active?: boolean;
}

function CameraKeepInside({ bounds, active = true }: Props) {
    const { camera } = useThree();

    useFrame(() => {
        if (!active || !bounds) return;

        // Mantém X e Z dentro dos limites definidos
        camera.position.x = THREE.MathUtils.clamp(camera.position.x, bounds.minX ?? -5, bounds.maxX ?? 5);
        camera.position.z = THREE.MathUtils.clamp(camera.position.z, bounds.minZ ?? -5, bounds.maxZ ?? 5);
    });

    return null;
}

export default React.memo(CameraKeepInside);
