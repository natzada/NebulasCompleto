// src/components/PrateleiraRealista.tsx
"use client";

import React from "react";
import * as THREE from "three";
import { Text } from "@react-three/drei";
import type { Prateleira as PrateleiraType } from "../lib/calcularPosicoesPrateleiras";

interface Props {
    prateleira: PrateleiraType;
    onSelect: () => void;
    isSelected: boolean;
}

function PrateleiraRealistaComponent({ prateleira, onSelect, isSelected }: Props) {
    const { size, color, label, tipo, rotacao = 0 } = prateleira;
    const comprimento = Math.max(0.1, size[0]);
    const altura = Math.max(0.1, size[1]);
    const profundidade = Math.max(0.05, size[2]);

    return (
        <group position={[prateleira.pos[0], 0, prateleira.pos[2]]} rotation={[0, (rotacao * Math.PI) / 180, 0]}>
            {/* corpo principal - sólido */}
            <mesh
                position={[0, altura / 2, 0]}
                castShadow
                receiveShadow
                onClick={(e) => {
                    e.stopPropagation();
                    onSelect();
                }}
                onPointerOver={() => (document.body.style.cursor = "pointer")}
                onPointerOut={() => (document.body.style.cursor = "auto")}
            >
                <boxGeometry args={[comprimento, altura, profundidade]} />
                <meshStandardMaterial color={isSelected ? "#ffd54f" : color} metalness={0.1} roughness={0.6} />
            </mesh>

            {/* prateleiras internas (visuais) */}
            {tipo !== "caixa" && (
                <>
                    {[0.22, 0.45, 0.68].map((factor, i) => (
                        <mesh key={`shelf-${label}-${i}`} position={[0, altura * factor, 0]} castShadow>
                            <boxGeometry args={[comprimento * 0.92, 0.02, profundidade * 0.92]} />
                            <meshStandardMaterial color="#eaeaea" metalness={0.05} roughness={0.8} />
                        </mesh>
                    ))}

                    {tipo === "gondola" &&
                        [0.2, 0.5, 0.8].map((factor, i) => (
                            <mesh key={`div-${label}-${i}`} position={[comprimento * (factor - 0.5), altura * 0.45, 0]} castShadow>
                                <boxGeometry args={[0.02, altura * 0.85, profundidade * 0.92]} />
                                <meshStandardMaterial color="#cfcfcf" />
                            </mesh>
                        ))}
                </>
            )}

            {/* detalhes geladeira */}
            {tipo === "geladeira" && (
                <mesh position={[comprimento / 2 - 0.06, altura / 2, 0]}>
                    <boxGeometry args={[0.12, altura - 0.24, profundidade - 0.12]} />
                    <meshStandardMaterial color="#b0bec5" />
                </mesh>
            )}

            {/* detalhe caixa */}
            {tipo === "caixa" && (
                <mesh position={[0, altura + 0.25, profundidade * 0.05]}>
                    <boxGeometry args={[comprimento * 0.9, 0.1, profundidade * 0.4]} />
                    <meshStandardMaterial color="#e0e0e0" />
                </mesh>
            )}

            {/* Etiqueta visível */}
            <Text position={[0, altura + 0.12, 0]} fontSize={0.12} anchorX="center" anchorY="bottom" color="#0b2545">
                {label}
            </Text>
        </group>
    );
}

export default React.memo(PrateleiraRealistaComponent);
