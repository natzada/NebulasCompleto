// src/lib/calcularPosicoesPrateleiras.ts
// import { clamp as _clamp } from "./clamp"; // opcional: ver nota mais abaixo

export type PrateleiraTipo = "parede" | "gondola" | "geladeira" | "caixa";

export interface Prateleira {
  id: number;
  pos: [number, number, number];
  size: [number, number, number];
  color: string;
  label: string;
  categoria: string;
  tipo: PrateleiraTipo;
  rotacao?: number;
}

export interface Dimensiones {
  largura: number;
  comprimento: number;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function calcularPosicoesPrateleirasPure(
  dimensiones: Dimensiones,
  lojaInfo: { nome: string; areaMaxima: number; dimensoes: Dimensiones }
): Prateleira[] {
  const { largura, comprimento } = dimensiones;
  const area = largura * comprimento;
  const escala = Math.sqrt(area / 60);
  const isLarga = largura > comprimento;

  const ajusteSize = (
    sx: number,
    sy: number,
    sz: number
  ): [number, number, number] => {
    const maxX = Math.max(0.5, comprimento * 0.9);
    const maxZ = Math.max(0.3, largura * 0.5);
    const newX = clamp(sx * escala, 0.4, maxX);
    const newY = clamp(sy * escala, 0.4, 2.5);
    const newZ = clamp(sz * escala, 0.25, maxZ);
    return [newX, newY, newZ];
  };

  const baseP: Prateleira[] = [
    {
      id: 1,
      pos: [-(comprimento / 2), 0, -(largura / 2) + 0.2],
      size: ajusteSize(1.65, 1.2, 0.1),
      color: "#8904c7",
      label: "DERMOCOSMÉTICOS",
      categoria: "Cosméticos",
      tipo: "parede",
    },
    {
      id: 2,
      pos: [-(comprimento / 2) + 2.58, 0, -(largura / 2) + 0.2],
      size: ajusteSize(1.65, 1.2, 0.1),
      color: "#9502d9",
      label: "COSMÉTICOS",
      categoria: "Cosméticos",
      tipo: "parede",
    },
    {
      id: 3,
      pos: [-(comprimento / 2) + 4.235, 0, -(largura / 2) + 0.2],
      size: ajusteSize(1.65, 1.2, 0.1),
      color: "#9e02e6",
      label: "PROTEÇÃO SOLAR",
      categoria: "Cosméticos",
      tipo: "parede",
    },

    {
      id: 4,
      pos: [-(comprimento / 2) + 5.89, 0, -(largura / 2) + 0.2],
      size: ajusteSize(1.65, 1.2, 0.1),
      color: "#a602f2",
      label: "CABELOS",
      categoria: "Cosméticos",
      tipo: "parede",
    },
    {
      id: 5,
      pos: [-(comprimento / 2) + 7.55, 0, -(largura / 2) + 0.2],
      size: ajusteSize(1.65, 1.2, 0.1),
      color: "#c253f5",
      label: "COLORAÇÃO",
      categoria: "Cosméticos",
      tipo: "parede",
    },
    {
      id: 6,
      pos: [-(comprimento / 2) + 15, 0, -(largura / 2) + 0.2],
      size: ajusteSize(1.52, 1.2, 0.1),
      color: "#ad48db",
      label: "MAQUIAGENS",
      categoria: "Cosméticos",
      tipo: "parede",
    },
    {
      id: 7,
      pos: [comprimento / 4 - 1, 0, largura / 4 - 1],
      size: ajusteSize(2.5, 1.2, 0.1),
      color: "#f5ecb3",
      label: "HIGIENE ORAL",
      categoria: "Higiene",
      tipo: "gondola",
      // rotacao: isLarga ? 0 : 90,
    },
    {
      id: 8,
      pos: [comprimento / 4 - 1.625, 0, largura / 4 - 0.75],
      size: ajusteSize(1.25, 1.2, 0.1),
      color: "#fa98f2",
      label: "BANHO E TROCA",
      categoria: "Higiene",
      tipo: "gondola",
      // rotacao: isLarga ? 0 : 90,
    },
    {
      id: 9,
      pos: [comprimento / 4 - 0.375, 0, largura / 4 - 0.75],
      size: ajusteSize(1.25, 1.2, 0.1),
      color: "#e381db",
      label: "PUECULTURA",
      categoria: "Higiene",
      tipo: "gondola",
      // rotacao: isLarga ? 0 : 90,
    },
    {
      id: 10,
      pos: [comprimento / 4 - 1.625, 0, largura / 4 - 2],
      size: ajusteSize(1.25, 1.2, 0.1),
      color: "#f5ecb3",
      label: "DESODORANTE MASC",
      categoria: "Higiene",
      tipo: "gondola",
      // rotacao: isLarga ? 0 : 90,
    },
    {
      id: 11,
      pos: [comprimento / 4 - 0.375, 0, largura / 4 - 2],
      size: ajusteSize(1.25, 1.2, 0.1),
      color: "#faec8e",
      label: "BARBA",
      categoria: "Higiene",
      tipo: "gondola",
      // rotacao: isLarga ? 0 : 90,
    },
    {
      id: 12,
      pos: [comprimento / 4 - 1.625, 0, largura / 4 - 2.25],
      size: ajusteSize(1.25, 1.2, 0.1),
      color: "#ffdd03",
      label: "SABONETES",
      categoria: "Higiene",
      tipo: "gondola",
      // rotacao: isLarga ? 0 : 90,
    },
    {
      id: 13,
      pos: [comprimento / 4 - 0.375, 0, largura / 4 - 2.25],
      size: ajusteSize(1.25, 1.2, 0.1),
      color: "#f203ff",
      label: "CUTELARIA",
      categoria: "Higiene",
      tipo: "gondola",
      // rotacao: isLarga ? 0 : 90,
    },

    {
      id: 14,
      pos: [comprimento / 4 - 4.14, 0, largura / 4 - 0.75],
      size: ajusteSize(1.55, 1.2, 0.1),
      color: "#f75e7f",
      label: "PRIMEIROS SOCORROS",
      categoria: "Higiene",
      tipo: "gondola",
      // rotacao: isLarga ? 0 : 90,
    },
    {
      id: 15,
      pos: [comprimento / 4 - 4.14, 0, largura / 4 - 1],
      size: ajusteSize(1.55, 1.2, 0.1),
      color: "#f5ecb3",
      label: "CUIDADOS ADULTOS",
      categoria: "Higiene",
      tipo: "gondola",
      // rotacao: isLarga ? 0 : 90,
    },
    {
      id: 16,
      pos: [comprimento / 3.5 - 4.5, 0, largura / 4 - 2.25],
      size: ajusteSize(1.55, 1.2, 0.1),
      color: "#f5ecb3",
      label: "HIGIENE ÍNTIMA",
      categoria: "Higiene",
      tipo: "gondola",
      // rotacao: isLarga ? 0 : 90,
    },
    {
      id: 17,
      pos: [comprimento / 3.5 - 4.888, 0, largura / 4 - 2],
      size: ajusteSize(0.775, 1.2, 0.1),
      color: "#a3f59d",
      label: "NUTRI SPORT",
      categoria: "Higiene",
      tipo: "gondola",
      // rotacao: isLarga ? 0 : 90,
    },
    {
      id: 18,
      pos: [comprimento / 3.5 - 4.115, 0, largura / 4 - 2],
      size: ajusteSize(0.775, 1.2, 0.1),
      color: "#ffdd03",
      label: "DES. FEM",
      categoria: "Higiene",
      tipo: "gondola",
      // rotacao: isLarga ? 0 : 90,
    },
    {
      id: 19,
      pos: [-(comprimento / 2) + 1, 0, largura / 4 - 2.5],
      size: ajusteSize(1.5, 0.6, 0.6),
      color: "#f0e1e1",
      label: "CAIXA",
      categoria: "",
      tipo: "caixa",
      // rotacao: isLarga ? 0 : 90,
    },
    {
      id: 20,
      pos: [-(comprimento / 2) + 1.5, 0, (largura / 4) - 1.2],
      size: ajusteSize(0.5, 0.6, 2.0),
      color: "#f0e1e1",
      label: "CAIXA",
      categoria: "",
      tipo: "caixa",
      // rotacao: isLarga ? 0 : 90,
    },
    {
      id: 21,
      pos: [-(comprimento / 2) + 1.2, 0, largura / 2 - 0.2],
      size: ajusteSize(1.5, 1.2, 0.1),
      color: "#b00202",
      label: "VITAMINAS",
      categoria: "Saúde",
      tipo: "parede",
    },
    {
      id: 22,
      pos: [-(comprimento / 2) + 3.05, 0, largura / 2 - 0.2],
      size: ajusteSize(2.2, 1.2, 0.1),
      color: "#c41818",
      label: "OTC MIP",
      categoria: "Saúde",
      tipo: "parede",
    },
    {
      id: 23,
      pos: [-(comprimento / 2) + 5.05, 0, largura / 2 - 0.2],
      size: ajusteSize(1.8, 1.2, 0.1),
      color: "#e381db",
      label: "Fralda Infatil",
      categoria: "Saúde",
      tipo: "parede",
    },
    {
      id: 24,
      pos: [-(comprimento / 2) + 6.85, 0, largura / 2 - 0.2],
      size: ajusteSize(1.8, 1.2, 0.1),
      color: "#fa98f2",
      label: "Nutrição Infantil",
      categoria: "Saúde",
      tipo: "parede",
    },

    {
      id: 25,
      pos: [comprimento / 2 - 1.2, 0, largura / 2 - 0.2],
      size: ajusteSize(1, 1.3, 0.1),
      color: "#fadc19",
      label: "GELADEIRA",
      categoria: "Refrig.",
      tipo: "geladeira",
    },
  ];

  const ensureNoOverlap = (items: Prateleira[]) => {
    const out = items.map((i) => ({ ...i }));
    for (let a = 0; a < out.length; a++) {
      for (let b = a + 1; b < out.length; b++) {
        const A = out[a];
        const B = out[b];
        const distX = Math.abs(A.pos[0] - B.pos[0]);
        const distZ = Math.abs(A.pos[2] - B.pos[2]);
        const minX = (A.size[0] + B.size[0]) / 2 + 0.2;
        const minZ = (A.size[2] + B.size[2]) / 2 + 0.2;
        if (distX < minX && distZ < minZ) {
          const pushX = B.pos[0] > 0 ? 0.15 : -0.15;
          const pushZ = B.pos[2] > 0 ? 0.15 : -0.15;
          B.pos = [
            clamp(
              B.pos[0] + pushX,
              -comprimento / 2 + B.size[0] / 2 + 0.1,
              comprimento / 2 - B.size[0] / 2 - 0.1
            ),
            0,
            clamp(
              B.pos[2] + pushZ,
              -largura / 2 + B.size[2] / 2 + 0.1,
              largura / 2 - B.size[2] / 2 - 0.1
            ),
          ];
        }
      }
    }
    return out;
  };

  let final = baseP;

  // let final = ensureNoOverlap(baseP);

  if (lojaInfo.nome.includes("M")) {
    final = final.map((p) => ({
      ...p,
      id: p.id + 100,
      pos: [p.pos[0] * 1.15, 0, p.pos[2] * 1.15],
      size: [p.size[0] * 1.05, p.size[1] * 1.02, p.size[2] * 1.05],
    }));
  } else if (lojaInfo.nome.includes("G")) {
    final = final.map((p) => ({
      ...p,
      id: p.id + 200,
      pos: [p.pos[0] * 1.3, 0, p.pos[2] * 1.25],
      size: [p.size[0] * 1.1, p.size[1] * 1.05, p.size[2] * 1.08],
    }));
  }

  final = final.map((p) => ({
    ...p,
    pos: [
      clamp(
        p.pos[0],
        -comprimento / 2 + p.size[0] / 2 + 0.1,
        comprimento / 2 - p.size[0] / 2 - 0.1
      ),
      0,
      clamp(
        p.pos[2],
        -largura / 2 + p.size[2] / 2 + 0.1,
        largura / 2 - p.size[2] / 2 - 0.1
      ),
    ],
  }));

  return final;
}
