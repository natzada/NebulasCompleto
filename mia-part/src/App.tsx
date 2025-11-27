// Farmacia3D-Full.tsx
// Arquivo TSX pronto para copiar/colar
// Mantém toda a funcionalidade do código grande anterior e adiciona:
// - Gôndolas sólidas (não transparentes) e sem "voar"
// - Colisões simples (prateleiras não saem da loja e não se sobrepõem)
// - Entrada frontal aberta (onde ficam as promoções) e 3 paredes no resto
// - Camera com OrbitControls (visão aérea) + FirstPersonControls (andar como cliente)
// - Botões funcionais: zoom in/out, visão geral, mover livre / entrar como cliente
// - Botão para ocultar/mostrar menu lateral
// - Fundo clarinho, melhor iluminação
// - Trava da câmera em modo "firstPerson" para não sair da loja (limites)
// - Mantém seleção, filtros, lista de prateleiras, recalibração, etc.
//
// Observações:
// - Requer @react-three/fiber e @react-three/drei instalados
// - Cole este arquivo num componente React/Next.js (p.ex. src/components/Farmacia3D.tsx)

"use client";

import React, { useEffect, useRef, useState, type JSX } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Text, Line, FirstPersonControls, Html } from "@react-three/drei";
import * as THREE from "three";

import { calcularPosicoesPrateleirasPure, type Prateleira, type Dimensiones } from "./lib/calcularPosicoesPrateleiras"; // ajuste path conforme seu projeto
import { useMemo } from "react";

import PrateleiraRealista from "./components/PrateleiraRealista";

import Sidebar from "./components/Sidebar";

import CameraController from "./components/CameraController";

import CameraKeepInside from "./components/CameraKeepInside";


/* ---------------------- Tipos ---------------------- */
type PrateleiraTipo = "parede" | "gondola" | "geladeira" | "caixa";

interface CameraView {
  mode: "overview" | "prateleira";
  prateleiraId?: number;
  position: [number, number, number];
  target: [number, number, number];
}

/* ---------------------- Helpers ---------------------- */
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/* ---------------------- Grade ---------------------- */
function Grade({ largura, comprimento }: { largura: number; comprimento: number }) {
  const cellSize = 1;
  const numLinhas = Math.round(largura);
  const numColunas = Math.round(comprimento);

  const lines: JSX.Element[] = [];

  for (let i = 0; i <= numLinhas; i++) {
    const zPos = -largura / 2 + i * cellSize;
    lines.push(
      <Line
        key={`h-${i}`}
        points={[
          new THREE.Vector3(-comprimento / 2, 0.01, zPos),
          new THREE.Vector3(comprimento / 2, 0.01, zPos),
        ]}
        color="#e6e6e6"
        lineWidth={1}
      />
    );
  }

  for (let i = 0; i <= numColunas; i++) {
    const xPos = -comprimento / 2 + i * cellSize;
    lines.push(
      <Line
        key={`v-${i}`}
        points={[
          new THREE.Vector3(xPos, 0.01, -largura / 2),
          new THREE.Vector3(xPos, 0.01, largura / 2),
        ]}
        color="#e6e6e6"
        lineWidth={1}
      />
    );
  }

  return <>{lines}</>;
}



/* ---------------------- Navigation UI para prateleira ---------------------- */
function PrateleiraNavigation({
  prateleira,
  onBack,
  onNavigate,
}: {
  prateleira: Prateleira;
  onBack: () => void;
  onNavigate: (dir: string) => void;
}) {
  return (
    <div
      style={{
        position: "absolute",
        bottom: 18,
        left: "50%",
        transform: "translateX(-50%)",
        background: "rgba(255,255,255,0.95)",
        padding: 12,
        borderRadius: 8,
        boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
        zIndex: 60,
      }}
    >
      <div style={{ fontWeight: 700, marginBottom: 8 }}>{prateleira.label}</div>
      <div style={{ display: "flex", gap: 8, marginBottom: 6 }}>
        <button onClick={() => onNavigate("esquerda")}>◀</button>
        <button onClick={() => onNavigate("voltar")}>Voltar</button>
        <button onClick={() => onNavigate("direita")}>▶</button>
      </div>
      <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
        <button onClick={() => onNavigate("frente")}>▲</button>
        <button onClick={() => onNavigate("baixo")}>▼</button>
      </div>
      <div style={{ marginTop: 8 }}>
        <button onClick={onBack}>Voltar à visão geral</button>
      </div>
    </div>
  );
}

/* ---------------------- Main Component ---------------------- */
export default function Farmacia3D() {
  // Tipos de loja baseados no código anterior
  const tiposLoja = [
    { nome: "Loja P (Pequena)", areaMaxima: 60, dimensoes: { largura: 6, comprimento: 10 } },
    { nome: "Loja M (Média)", areaMaxima: 99, dimensoes: { largura: 9, comprimento: 11 } },
    { nome: "Loja G (Grande)", areaMaxima: 120, dimensoes: { largura: 10, comprimento: 12 } },
  ];

  const [tipoLojaSelecionado, setTipoLojaSelecionado] = useState<string>(tiposLoja[0].nome);
  const lojaInfo = tiposLoja.find((l) => l.nome === tipoLojaSelecionado)!;

  const [dimensiones, setDimensiones] = useState<Dimensiones>(lojaInfo.dimensoes);

  // câmera
  const [cameraView, setCameraView] = useState<CameraView>({
    mode: "overview",
    position: [0, 18, 0],
    target: [0, 0, 0],
  });

  const [selectedPrateleira, setSelectedPrateleira] = useState<Prateleira | null>(null);
  const [categoriaFiltro, setCategoriaFiltro] = useState<string>("Todas");
  const [menuVisible, setMenuVisible] = useState<boolean>(true);
  const [orbitEnabled, setOrbitEnabled] = useState<boolean>(true);
  const [cameraMode, setCameraMode] = useState<"orbit" | "firstPerson">("orbit");
  const [lockAutoReturn, setLockAutoReturn] = useState<boolean>(true);

  const orbitRef = useRef<any>(null);
  const fpControlsRef = useRef<any>(null);

  // recalibrar dimensoes ao trocar loja
  useEffect(() => {
    const novo = tiposLoja.find((l) => l.nome === tipoLojaSelecionado);
    if (novo) setDimensiones(novo.dimensoes);
  }, [tipoLojaSelecionado]);

  /* ---------- calcularPosicoesPrateleiras (mantendo lógica anterior, mas evitando sobreposição) ---------- */

  const prateleiras = useMemo(() => calcularPosicoesPrateleirasPure(dimensiones, lojaInfo), [dimensiones.largura, dimensiones.comprimento, lojaInfo.nome]);
  const categorias = ["Todas", "Cosméticos", "Higiene", "Nutrição", "Saúde", "Infantil", "Promoções", "Serviços", "Refrig."];

  /* ---------- Handlers ---------- */
  const handleTipoLojaChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setTipoLojaSelecionado(e.target.value);
    setSelectedPrateleira(null);
    setCameraView({ mode: "overview", position: [0, 18, 0], target: [0, 0, 0] });
  };

  const handlePrateleiraSelect = (pr: Prateleira) => {
    setSelectedPrateleira(pr);
    const camPos: [number, number, number] = [pr.pos[0], pr.size[1] + 1.4, pr.pos[2] + Math.max(1.2, pr.size[2] * 1.8)];
    setCameraView({
      mode: "prateleira",
      prateleiraId: pr.id,
      position: camPos,
      target: [pr.pos[0], pr.size[1] / 2, pr.pos[2]],
    });
  };

  const handleBackToOverview = () => {
    setSelectedPrateleira(null);
    setCameraView({ mode: "overview", position: [0, 18, 0], target: [0, 0, 0] });
  };

  const handleNavigatePrateleira = (direction: string) => {
    if (!selectedPrateleira) return;
    // futura implementação: mover câmera localmente; por enquanto, apenas log
    console.log(`Navegar ${direction} em ${selectedPrateleira.label}`);
  };

  const areaMaxima = lojaInfo.areaMaxima;
  const areaTotal = dimensiones.largura * dimensiones.comprimento;

  const handleLarguraChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nova = parseFloat(e.target.value);
    const novoComprimento = clamp(areaMaxima / nova, 3, 20);
    setDimensiones({ largura: nova, comprimento: novoComprimento });
  };

  const handleComprimentoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const novo = parseFloat(e.target.value);
    const novaLargura = clamp(areaMaxima / novo, 3, 20);
    setDimensiones({ largura: novaLargura, comprimento: novo });
  };

  /* ---------- Limites físicos para câmera (mesa de colisão simples) ---------- */
  // Define limites interiores (sem parede frontal/entrada)
  const cameraBounds = {
    xMin: -dimensiones.comprimento / 2 + 0.2,
    xMax: dimensiones.comprimento / 2 - 0.2,
    zMin: -dimensiones.largura / 2 + 0.2,
    zMax: dimensiones.largura / 2 - 0.2,
  };

  /* ---------- Render ---------------- */
  return (
    <div style={{ width: "100%", height: "100vh", display: "flex", gap: 12, padding: 12, boxSizing: "border-box" }}>
      {/* Canvas area */}
      <div style={{ flex: 1, position: "relative", borderRadius: 12, overflow: "hidden", background: "linear-gradient(180deg,#f8fafc,#eef4f8)" }}>
        <Canvas shadows camera={{ position: cameraView.position, fov: 50 }}>
          <CameraController view={cameraView} isOverview={cameraView.mode === "overview"} lockAutoReturn={lockAutoReturn} orbitRef={orbitRef} />

          <ambientLight intensity={0.6} />
          <directionalLight position={[10, 20, 10]} intensity={0.9} castShadow />

          {/* Grade e chão (fundo clarinho) */}
          <Grade largura={dimensiones.largura} comprimento={dimensiones.comprimento} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
            <planeGeometry args={[dimensiones.comprimento, dimensiones.largura]} />
            <meshStandardMaterial color="#fafcff" />
          </mesh>

          {/* Paredes sólidas - exceto na entrada (onde fica promoções) */}
          {/* Parede traseira */}
          <mesh position={[0, 2.5, -dimensiones.largura / 2]} receiveShadow>
            <boxGeometry args={[dimensiones.comprimento, 5, 0.12]} />
            <meshStandardMaterial color="#f3f4f6" />
          </mesh>
          {/* Parede esquerda */}
          <mesh position={[-dimensiones.comprimento / 2, 2.5, 0]} receiveShadow>
            <boxGeometry args={[0.12, 5, dimensiones.largura]} />
            <meshStandardMaterial color="#f3f4f6" />
          </mesh>
          {/* Parede direita */}
          <mesh position={[dimensiones.comprimento / 2, 2.5, 0]} receiveShadow>
            <boxGeometry args={[0.12, 5, dimensiones.largura]} />
            <meshStandardMaterial color="#f3f4f6" />
          </mesh>
          {/* Nota: parede frontal removida para entrada (lado onde está PROMOÇÕES) */}

          {/* Render prateleiras (garante filtro de categoria) */}
          {prateleiras
            .filter((p) => categoriaFiltro === "Todas" || p.categoria === categoriaFiltro)
            .map((p) => {
              // clamp pos para garantir dentro do piso
              const x = clamp(p.pos[0], -dimensiones.comprimento / 2 + p.size[0] / 2 + 0.05, dimensiones.comprimento / 2 - p.size[0] / 2 - 0.05);
              const z = clamp(p.pos[2], -dimensiones.largura / 2 + p.size[2] / 2 + 0.05, dimensiones.largura / 2 - p.size[2] / 2 - 0.05);
              return (
                <PrateleiraRealista
                  key={p.id}
                  prateleira={{ ...p, pos: [x, 0, z] }}
                  onSelect={() => {
                    handlePrateleiraSelect({ ...p, pos: [x, 0, z] });
                  }}
                  isSelected={selectedPrateleira?.id === p.id}
                />
              );
            })}

          {/* iluminação adicional */}
          <pointLight position={[0, 12, 0]} intensity={0.25} color="#99c1ff" />

          {/* Controles de câmera */}
          {cameraMode === "orbit" && (
            <OrbitControls
              ref={(r) => {
                orbitRef.current = r;
              }}
              enablePan={orbitEnabled}
              enableRotate={orbitEnabled}
              enableZoom={orbitEnabled}
              maxPolarAngle={Math.PI / 1.05}
              minPolarAngle={Math.PI / 6}
            />
          )}

          {cameraMode === "firstPerson" && (
            <>
              <FirstPersonControls ref={fpControlsRef} movementSpeed={4} lookSpeed={0.15} />

              {/* trava a câmera dentro dos limites da loja (ajusta automaticamente com dimensiones) */}
              <CameraKeepInside
                active={cameraMode === "firstPerson"}
                bounds={{
                  minX: -dimensiones.comprimento / 2 + 0.5,
                  maxX: dimensiones.comprimento / 2 - 0.5,
                  minZ: -dimensiones.largura / 2 + 0.5,
                  maxZ: dimensiones.largura / 2 - 0.5,
                }}
              />
            </>
          )}
        </Canvas>

        {/* widget prateleira */}
        {selectedPrateleira && (
          <PrateleiraNavigation prateleira={selectedPrateleira} onBack={handleBackToOverview} onNavigate={handleNavigatePrateleira} />
        )}

        {/* Botões flutuantes (zoom, visão, menu toggle) */}
        <div style={{ position: "absolute", top: 12, right: 12, display: "flex", flexDirection: "column", gap: 8, zIndex: 80 }}>
          <button
            onClick={() =>
              setCameraView((prev) => ({
                ...prev,
                position: [prev.position[0], Math.max(3, prev.position[1] - 3), prev.position[2]],
              }))
            }
            style={{ padding: "8px 10px", borderRadius: 8 }}
          >
            Zoom +
          </button>
          <button
            onClick={() =>
              setCameraView((prev) => ({
                ...prev,
                position: [prev.position[0], Math.min(40, prev.position[1] + 3), prev.position[2]],
              }))
            }
            style={{ padding: "8px 10px", borderRadius: 8 }}
          >
            Zoom -
          </button>
          <button
            onClick={() => {
              setCameraView({ mode: "overview", position: [0, 18, 0], target: [0, 0, 0] });
              setSelectedPrateleira(null);
              setCameraMode("orbit");
            }}
            style={{ padding: "8px 10px", borderRadius: 8 }}
          >
            Visão Geral
          </button>

          <button
            onClick={() => {
              // alterna entre orbit e firstPerson
              setCameraMode((s) => (s === "orbit" ? "firstPerson" : "orbit"));
            }}
            style={{ padding: "8px 10px", borderRadius: 8 }}
          >
            {cameraMode === "orbit" ? "Entrar na Loja" : "Sair (Visão Aérea)"}
          </button>

          <button
            onClick={() => {
              setMenuVisible((s) => !s);
            }}
            style={{ padding: "8px 10px", borderRadius: 8 }}
          >
            {menuVisible ? "Ocultar Menu" : "Mostrar Menu"}
          </button>
        </div>
      </div>

      {/* Painel lateral (menu) */}
      {menuVisible && (
        <Sidebar
          tiposLoja={tiposLoja}
          tipoLojaSelecionado={tipoLojaSelecionado}
          onTipoLojaChange={handleTipoLojaChange}
          dimensiones={dimensiones}
          onLarguraChange={handleLarguraChange}
          onComprimentoChange={handleComprimentoChange}
          areaMaxima={areaMaxima}
          categorias={categorias}
          categoriaFiltro={categoriaFiltro}
          onCategoriaChange={(v) => setCategoriaFiltro(v)}
          prateleiras={prateleiras}
          selectedPrateleira={selectedPrateleira}
          onSelectPrateleira={handlePrateleiraSelect}
          onZoomIn={() =>
            setCameraView((prev) => ({
              ...prev,
              position: [prev.position[0], Math.max(3, prev.position[1] - 3), prev.position[2]],
            }))
          }
          onZoomOut={() =>
            setCameraView((prev) => ({
              ...prev,
              position: [prev.position[0], Math.min(40, prev.position[1] + 3), prev.position[2]],
            }))
          }
          onOverview={() => {
            setSelectedPrateleira(null);
            setCameraView({ mode: "overview", position: [0, 18, 0], target: [0, 0, 0] });
            setCameraMode("orbit");
          }}
          onToggleCameraMode={() => setCameraMode((s) => (s === "orbit" ? "firstPerson" : "orbit"))}
          cameraMode={cameraMode}
          lockAutoReturn={lockAutoReturn}
          onToggleLockAutoReturn={(checked) => setLockAutoReturn(checked)}
          onAdjustShelves={() =>
            setDimensiones((d) => ({ largura: Math.max(4, d.largura * 0.98), comprimento: Math.max(4, d.comprimento * 0.98) }))
          }
          onRecalibrate={() => {
            const padrao = tiposLoja.find((l) => l.nome === tipoLojaSelecionado)!;
            setDimensiones(padrao.dimensoes);
            setCameraView({ mode: "overview", position: [0, 18, 0], target: [0, 0, 0] });
          }}
        />
      )}
    </div>
  );
}
