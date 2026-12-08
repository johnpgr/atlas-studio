import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Map as MapIcon,
  Command,
  X,
  ScanLine,
  Minus,
  Plus,
  Check,
  LocateFixed,
  Navigation,
  RotateCcw,
} from "lucide-react";
import { Dialog } from "radix-ui";
import MapCanvas from "./MapCanvas";
import EverythingPalette from "./EverythingPalette";
import { entriesFor } from "./palette";
import {
  layers,
  layerNames,
  routes,
  stations,
  parks,
  home,
  frameLayer,
  viewRect,
  type Layer,
  type Extent,
} from "./map-data";

const STORAGE = "atlas.alder-bay.v1";
function defaults() {
  return {
    opacity: { Stations: 100, "Transit lines": 100, Parks: 100 },
    visible: { Stations: true, "Transit lines": true, Parks: true },
    labels: true,
  };
}
function loadSettings() {
  const out = defaults();
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE) || "null");
    for (const layer of layers) {
      if (Number.isFinite(raw?.opacity?.[layer]))
        out.opacity[layer] = Math.min(100, Math.max(0, raw.opacity[layer]));
      if (typeof raw?.visible?.[layer] === "boolean")
        out.visible[layer] = raw.visible[layer];
    }
    if (typeof raw?.labels === "boolean") out.labels = raw.labels;
  } catch {
    /* Start from the project defaults when storage is unavailable. */
  }
  return out;
}
export default function App() {
  const [settings, setSettings] = useState(loadSettings);
  const [layer, setLayer] = useState<Layer>("Stations");
  const [draft, setDraft] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(home);
  const [size, setSize] = useState<Extent>({ width: 900, height: 650 });
  const [selected, setSelected] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const map = useRef<HTMLDivElement>(null);
  function changeOpen(next: boolean) {
    if (!next) setDraft(null);
    setOpen(next);
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (!e.repeat) changeOpen(!open);
      } else if (e.key === "Escape" && !open) {
        setSelected(null);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);
  useEffect(() => {
    if (!map.current) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) setSize({ width, height });
    });
    observer.observe(map.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(""), 4200);
    return () => clearTimeout(timer);
  }, [message]);
  function save(next: typeof settings) {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(next));
      setSettings(next);
      return true;
    } catch {
      setMessage(
        "Não foi possível salvar. Verifique o armazenamento do navegador e tente de novo.",
      );
      return false;
    }
  }
  function changeLayer(next: Layer) {
    setLayer(next);
    setDraft(null);
    setSelected(null);
  }
  function zoom(direction: number) {
    setView((v) => ({
      ...v,
      zoom: Math.min(
        3,
        Math.max(0.65, v.zoom * (direction > 0 ? 1.22 : 1 / 1.22)),
      ),
    }));
  }
  const opacity = {
    ...settings.opacity,
    [layer]: draft ?? settings.opacity[layer],
  };
  const rect = viewRect(view, size);
  function inside(x: number, y: number) {
    return (
      x >= rect.x && y >= rect.y && x <= rect.x + rect.w && y <= rect.y + rect.h
    );
  }
  const count =
    !settings.visible[layer] || opacity[layer] === 0
      ? 0
      : layer === "Stations"
        ? Object.values(stations).filter(([x, y]) => inside(x, y)).length
        : layer === "Parks"
          ? parks.filter((p) => inside(p.x, p.y)).length
          : routes.filter((r) => r.stops.some((s) => inside(...stations[s])))
              .length;
  const items = entriesFor({
    layer,
    count,
    opacity: opacity[layer],
    visible: settings.visible[layer],
    labels: settings.labels,
    setVisible: (v) => {
      save({ ...settings, visible: { ...settings.visible, [layer]: v } });
    },
    setLabels: (v) => {
      save({ ...settings, labels: v });
    },
    fit: () => {
      setView(frameLayer(layer, size));
      setMessage("Camada enquadrada: " + layerNames[layer]);
    },
  });
  const fit = items.find((i) => i.control === "button");
  return (
    <Dialog.Root open={open} onOpenChange={changeOpen}>
      <div className="studio">
        <header className="mast">
          <div className="brand">
            <img src="./mark.svg" alt="" />
            <span>Atlas Studio</span>
          </div>
          <nav aria-label="Área de trabalho">
            <a className="active" href="./">
              <MapIcon />
              Editor de mapas
            </a>
            <a href="./design.html">
              <BookOpen />
              Documento de design
            </a>
          </nav>
          <Dialog.Trigger asChild>
            <button
              className="palette-launch"
              aria-label="Abrir busca de ferramentas"
            >
              <Command size={15} /> <span>Buscar ferramentas</span>
              <kbd>Ctrl / ⌘ K</kbd>
            </button>
          </Dialog.Trigger>
        </header>
        <main className="workspace">
          {open && (
            <EverythingPalette
              items={items}
              scopes={layers}
              scopeLabels={layerNames}
              layer={layer}
              changeLayer={changeLayer}
              draft={draft}
              setDraft={setDraft}
              closePalette={() => changeOpen(false)}
              applyDraft={() => {
                if (save({ ...settings, opacity })) {
                  setDraft(null);
                  setMessage("Opacidade salva");
                }
              }}
            />
          )}
          <div className="canvas-wrap" ref={map}>
            <MapCanvas
              view={view}
              size={size}
              opacity={opacity}
              visible={settings.visible}
              labels={settings.labels}
              selected={selected}
              onSelect={setSelected}
              onZoom={zoom}
              onPan={(x, y) =>
                setView((v) => ({
                  ...v,
                  x: Math.min(900, Math.max(0, x)),
                  y: Math.min(700, Math.max(0, y)),
                }))
              }
            />
            <div className="map-card">
              <div className="eyebrow">
                <span className="sheet-mark" /> ATLAS DE TRANSPORTE
              </div>
              <h2>Baía de Alder</h2>
              <p>Rede regional de transporte</p>
            </div>
            <div className="north" aria-label="Norte">
              <b>N</b>
              <Navigation size={19} fill="currentColor" />
            </div>
            {selected && settings.visible.Stations && (
              <div className="station-detail">
                <div>
                  <small>ESTAÇÃO</small>
                  <strong>{selected}</strong>
                  <span>
                    {routes
                      .filter((r) => r.stops.includes(selected))
                      .map((r) => r.name)
                      .join(" · ")}
                  </span>
                </div>
                <button
                  className="icon"
                  aria-label="Fechar detalhes da estação"
                  onClick={() => setSelected(null)}
                >
                  <X size={16} />
                </button>
              </div>
            )}
            <div className="legend" aria-label="Linhas de transporte">
              {routes.map((r) => (
                <span key={r.name}>
                  <i style={{ background: r.color }} />
                  {r.name}
                </span>
              ))}
            </div>
            <div className="map-buttons">
              <button
                aria-label="Aumentar zoom"
                onClick={() => zoom(1)}
                disabled={view.zoom >= 3}
              >
                <Plus />
              </button>
              <button
                aria-label="Diminuir zoom"
                onClick={() => zoom(-1)}
                disabled={view.zoom <= 0.65}
              >
                <Minus />
              </button>
              <button
                aria-label="Enquadrar camada selecionada"
                onClick={() => {
                  if (fit?.control === "button") fit.run();
                }}
              >
                <ScanLine />
              </button>
              <button
                aria-label="Restaurar vista inicial"
                onClick={() => setView(home)}
              >
                <RotateCcw />
              </button>
            </div>
            <div className="notice" role="status">
              {message}
            </div>
          </div>
        </main>
        <footer className="statusbar">
          <span>
            <LocateFixed size={13} /> Projeto Baía de Alder
          </span>
          <span>{Math.round(view.zoom * 100)}% de zoom</span>
          <span>
            <Check size={13} />
            {draft !== null ? "Prévia das alterações" : "Projeto local"}
          </span>
        </footer>
      </div>
    </Dialog.Root>
  );
}
