export type Point = readonly [number, number];
export type Layer = "Stations" | "Transit lines" | "Parks";
export const layers: Layer[] = ["Stations", "Transit lines", "Parks"];
export const layerNames: Record<Layer, string> = {
  Stations: "Estações",
  "Transit lines": "Linhas",
  Parks: "Parques",
};
export const routes = [
  {
    name: "Linha Brasa",
    color: "#ce5838",
    stops: [
      "Portal Oeste",
      "Museu",
      "Mercado",
      "Central",
      "Canal",
      "Margem Leste",
      "Observatório",
    ],
  },
  {
    name: "Linha Porto",
    color: "#266e78",
    stops: [
      "Cais Norte",
      "Fundição",
      "Biblioteca",
      "Central",
      "Margem Sul",
      "Píer Nove",
      "Terminal do Porto",
    ],
  },
  {
    name: "Linha Bosque",
    color: "#9773a2",
    stops: [
      "Alto da Colina",
      "Pomar",
      "Museu",
      "Jardim",
      "Portal Botânico",
      "Campina",
    ],
  },
];
export const stations: Record<string, Point> = {
  "Portal Oeste": [120, 365],
  Museu: [289, 354],
  Mercado: [384, 314],
  Central: [484, 365],
  Canal: [566, 400],
  "Margem Leste": [681, 383],
  Observatório: [785, 294],
  "Cais Norte": [535, 117],
  Fundição: [478, 183],
  Biblioteca: [457, 252],
  "Margem Sul": [512, 447],
  "Píer Nove": [589, 524],
  "Terminal do Porto": [666, 583],
  "Alto da Colina": [157, 156],
  Pomar: [230, 236],
  Jardim: [262, 437],
  "Portal Botânico": [309, 516],
  Campina: [374, 587],
};
export const parks = [
  { name: "Parque da Colina", x: 135, y: 213, rx: 94, ry: 58 },
  { name: "Jardim Botânico", x: 304, y: 548, rx: 107, ry: 63 },
  { name: "Reserva de Alder", x: 806, y: 199, rx: 90, ry: 64 },
];
export type View = { x: number; y: number; zoom: number };
export type Extent = { width: number; height: number };
export const home: View = { x: 458, y: 352, zoom: 1 };
export function viewRect(view: View, size: Extent) {
  const unit = Math.max(810 / size.width, 630 / size.height) / view.zoom;
  const w = size.width * unit,
    h = size.height * unit;
  return { x: view.x - w / 2, y: view.y - h / 2, w, h, unit };
}
export function frameLayer(layer: Layer, size: Extent): View {
  const points: Point[] =
    layer === "Parks"
      ? parks.flatMap(
          (p) =>
            [
              [p.x - p.rx, p.y - p.ry],
              [p.x + p.rx, p.y + p.ry],
            ] as Point[],
        )
      : Object.values(stations);
  const xs = points.map((p) => p[0]),
    ys = points.map((p) => p[1]);
  const x0 = Math.min(...xs),
    x1 = Math.max(...xs),
    y0 = Math.min(...ys),
    y1 = Math.max(...ys);
  const base = viewRect(home, size);
  return {
    x: (x0 + x1) / 2,
    y: (y0 + y1) / 2,
    zoom: Math.min(base.w / (x1 - x0 + 135), base.h / (y1 - y0 + 165)),
  };
}
