// src/components/CameraController.tsx
"use client";

import React from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export type CameraView = {
    mode: "overview" | "prateleira";
    prateleiraId?: number;
    position: [number, number, number];
    target: [number, number, number];
};

interface Props {
    view: CameraView;
    isOverview: boolean;
    lockAutoReturn: boolean;
    orbitRef: React.MutableRefObject<any>; // pode refinar o tipo se quiser
}

/**
 * CameraController
 * - Movimenta a câmera suavemente (lerp) entre posições/tarefas.
 * - Quando em "prateleira" centraliza a câmera e suaviza o lookAt.
 * - Quando em "overview" aplica retorno automático (controlável por lockAutoReturn).
 * - Sincroniza target do OrbitControls via orbitRef.current.target.
 */
function CameraController({ view, isOverview, lockAutoReturn, orbitRef }: Props) {
    const { camera } = useThree();
    const targetVec = new THREE.Vector3(...view.target);
    const desiredPos = new THREE.Vector3(...view.position);

    useFrame(() => {
        if (view.mode === "prateleira") {
            // mover posição suavemente para a posição desejada
            camera.position.lerp(desiredPos, 0.07);

            // suavizar o lookAt: pega direção atual, gera um "currentTarget" e interpola para targetVec
            const currentTarget = new THREE.Vector3();
            camera.getWorldDirection(currentTarget);
            currentTarget.add(camera.position);
            const newTarget = new THREE.Vector3().lerpVectors(currentTarget, targetVec, 0.07);
            camera.lookAt(newTarget);
        } else if (view.mode === "overview") {
            if (!lockAutoReturn) {
                camera.position.lerp(desiredPos, 0.05);
                camera.lookAt(targetVec);
            }
        }

        // sincroniza target do OrbitControls (se existir)
        if (orbitRef?.current) {
            // lerpa o target do orbit para evitar "pulos" quando a câmera é movida programaticamente
            orbitRef.current.target.lerp(targetVec, 0.12);
            if (typeof orbitRef.current.update === "function") orbitRef.current.update();
        }
    });

    return null;
}

export default React.memo(CameraController);
