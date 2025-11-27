// src/components/Sidebar.tsx
"use client";

import React from "react";
import type {
  Prateleira as PrateleiraType,
  Dimensiones,
} from "../lib/calcularPosicoesPrateleiras";

interface TipoLoja {
  nome: string;
  areaMaxima: number;
  dimensoes: Dimensiones;
}

interface Props {
  tiposLoja: TipoLoja[];
  tipoLojaSelecionado: string;
  onTipoLojaChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;

  dimensiones: Dimensiones;
  onLarguraChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onComprimentoChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  areaMaxima: number;

  categorias: string[];
  categoriaFiltro: string;
  onCategoriaChange: (v: string) => void;

  prateleiras: PrateleiraType[];
  selectedPrateleira: PrateleiraType | null;
  onSelectPrateleira: (p: PrateleiraType) => void;

  onZoomIn: () => void;
  onZoomOut: () => void;
  onOverview: () => void;
  onToggleCameraMode: () => void;
  cameraMode: "orbit" | "firstPerson";

  lockAutoReturn: boolean;
  onToggleLockAutoReturn: (checked: boolean) => void;

  onAdjustShelves: () => void;
  onRecalibrate: () => void;
}

export default function Sidebar({
  tiposLoja,
  tipoLojaSelecionado,
  onTipoLojaChange,
  dimensiones,
  onLarguraChange,
  onComprimentoChange,
  areaMaxima,
  categorias,
  categoriaFiltro,
  onCategoriaChange,
  prateleiras,
  selectedPrateleira,
  onSelectPrateleira,
  onZoomIn,
  onZoomOut,
  onOverview,
  onToggleCameraMode,
  cameraMode,
  lockAutoReturn,
  onToggleLockAutoReturn,
  onAdjustShelves,
  onRecalibrate,
}: Props) {
  return (
    <div className="w-84 rounded-2xl no-scrollbar overflow-scroll p-4 shadow-[0_8px_28px_rgba(0,0,0,0.06)]">
      <h2 className="m-0 text-[#1f3a66]">Farmácia 3D</h2>
      <p className="mt-1.5 mb-3 text-[#6b7a90]">
        Escolha a loja e ajuste o layout
      </p>

      <div className="mb-3">
        <label className="mb-1.5 block">Tipo de Loja</label>
        <select
          value={tipoLojaSelecionado}
          onChange={onTipoLojaChange}
          className="w-full p-2"
        >
          {tiposLoja.map((t) => (
            <option key={t.nome} value={t.nome}>
              {t.nome} (até {t.areaMaxima} m²)
            </option>
          ))}
        </select>
      </div>

      <div className="mb-3">
        <label className="block">
          Largura: {dimensiones.largura.toFixed(2)} m
        </label>
        <input
          type="range"
          min={3}
          max={12}
          step={0.1}
          value={dimensiones.largura}
          onChange={onLarguraChange}
          className="w-full"
        />
      </div>

      <div className="mb-3">
        <label>Comprimento: {dimensiones.comprimento.toFixed(2)} m</label>
        <input
          type="range"
          min={4}
          max={15}
          step={0.1}
          value={dimensiones.comprimento}
          onChange={onComprimentoChange}
          className="w-full"
        />
      </div>

      <div className="mb-3 rounded-lg bg-[#f2fbff] p-3">
        <div className="font-bold">
          {(dimensiones.largura * dimensiones.comprimento).toFixed(1)} m²
        </div>
        <div className="text-sm text-[#567aa6]">Máximo: {areaMaxima} m²</div>
      </div>

      <div className="mb-3">
        <label className="mb-1.5 block">Filtrar por categoria</label>
        <select
          value={categoriaFiltro}
          onChange={(e) => onCategoriaChange(e.target.value)}
          className="w-full p-2"
        >
          {categorias.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="mb-3">
        <label className="mb-1.5 block">Prateleiras</label>
        <div className="max-h-64 overflow-y-auto pr-1.5">
          {prateleiras
            .filter(
              (p) =>
                categoriaFiltro === "Todas" || p.categoria === categoriaFiltro
            )
            .map((p) => (
              <div
                key={p.id}
                onClick={() => onSelectPrateleira(p)}
                className={`flex cursor-pointer items-center justify-between rounded-lg border p-2 ${
                  selectedPrateleira?.id === p.id
                    ? "border-blue-300 bg-blue-50"
                    : "border-gray-200 bg-gray-50"
                }`}
              >
                <div className="font-semibold">{p.label}</div>
                <div className="text-xs text-[#6b7a90]">{p.tipo}</div>
              </div>
            ))}
        </div>
      </div>

      <div className="mb-3">
        <label className="mb-1.5 block">Controles de visão</label>
        <div className="mb-2 flex gap-2">
          <button onClick={onZoomIn} className="flex-1 p-2">
            Zoom +
          </button>
          <button onClick={onZoomOut} className="flex-1 p-2">
            Zoom -
          </button>
        </div>

        <div className="mb-2 flex gap-2">
          <button onClick={onOverview} className="flex-1 p-2">
            Visão Geral
          </button>
          <button onClick={onToggleCameraMode} className="flex-1 p-2">
            {cameraMode === "orbit" ? "Entrar (Cliente)" : "Sair (Aérea)"}
          </button>
        </div>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={lockAutoReturn}
            onChange={(e) => onToggleLockAutoReturn(e.target.checked)}
          />
          Bloquear retorno automático
        </label>
      </div>

      <div className="flex gap-2">
        <button onClick={onAdjustShelves} className="flex-1 p-2.5">
          Ajustar prateleiras
        </button>
        <button onClick={onRecalibrate} className="flex-1 p-2.5">
          Recalibrar Loja
        </button>
      </div>

      <div className="mt-3 text-sm text-[#6b7a90]">
        Dica: clique nas prateleiras na cena 3D ou na lista para focar. Use
        "Entrar (Cliente)" para navegar como um cliente pela loja.
      </div>
    </div>
  );
}
