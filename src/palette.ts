import { layerNames, type Layer } from "./map-data";
export type Kind = "Info" | "Settings" | "Actions";
export type Entry = { id: string; title: string; aliases: string[] } & (
  | { kind: "Info"; control: "read"; value: number }
  | { kind: "Settings"; control: "range"; value: number }
  | {
      kind: "Settings";
      control: "switch";
      value: boolean;
      change: (value: boolean) => void;
    }
  | { kind: "Actions"; control: "button"; run: () => void }
);
type Context = {
  layer: Layer;
  count: number;
  opacity: number;
  visible: boolean;
  labels: boolean;
  setVisible: (v: boolean) => void;
  setLabels: (v: boolean) => void;
  fit: () => void;
};
export function entriesFor(c: Context): Entry[] {
  const base = (id: string, title: string, aliases: string[]) => ({
    id: c.layer + "/" + id,
    title,
    aliases: [layerNames[c.layer], ...aliases],
  });
  const rows: Entry[] = [
    {
      ...base(
        "count",
        c.layer === "Stations"
          ? "Estações visíveis"
          : c.layer === "Parks"
            ? "Parques visíveis"
            : "Linhas visíveis",
        ["contagem", "total", "quantidade"],
      ),
      kind: "Info",
      control: "read",
      value: c.count,
    },
    {
      ...base("opacity", "Opacidade da camada", [
        "transparência",
        "intensidade",
      ]),
      kind: "Settings",
      control: "range",
      value: c.opacity,
    },
    {
      ...base("visible", "Visibilidade da camada", [
        "mostrar",
        "ocultar",
        "exibir",
        "esconder",
      ]),
      kind: "Settings",
      control: "switch",
      value: c.visible,
      change: c.setVisible,
    },
  ];
  if (c.layer === "Stations")
    rows.push({
      ...base("labels", "Nomes das estações", ["rótulos", "texto"]),
      kind: "Settings",
      control: "switch",
      value: c.labels,
      change: c.setLabels,
    });
  rows.push({
    ...base("fit", "Enquadrar camada", [
      "zoom",
      "centralizar",
      "ajustar ao mapa",
    ]),
    kind: "Actions",
    control: "button",
    run: c.fit,
  });
  return rows;
}
function normalizeSearch(value: string) {
  return value
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}
function score(row: Entry, query: string) {
  const terms = [row.title, ...row.aliases].map(normalizeSearch);
  const text = terms.join(" ");
  let total = 0;
  for (const token of normalizeSearch(query).trim().split(/\s+/)) {
    if (!token) continue;
    if (terms[0] === token) continue;
    if (text.split(/\s+/).some((t) => t.startsWith(token))) {
      total += 1;
      continue;
    }
    let i = 0;
    for (const ch of text) if (ch === token[i]) i++;
    if (i !== token.length) return Infinity;
    total += 3;
  }
  return total;
}
export function searchRows(rows: Entry[], query: string, kind: Kind | "All") {
  return rows
    .filter((r) => kind === "All" || r.kind === kind)
    .map((row) => ({ row, score: score(row, query) }))
    .filter((x) => Number.isFinite(x.score))
    .sort((a, b) => a.score - b.score)
    .map((x) => x.row);
}
