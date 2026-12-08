import { useRef, useState } from "react";
import {
  ChevronDown,
  CircleDot,
  Eye,
  Focus,
  Layers,
  Search,
  SlidersHorizontal,
  Type,
  X,
} from "lucide-react";
import { Dialog } from "radix-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { searchRows, type Entry, type Kind } from "./palette";

const kindLabels = {
  All: "Tudo",
  Info: "Dados",
  Settings: "Ajustes",
  Actions: "Ações",
};

type Props<Scope extends string> = {
  items: Entry[];
  scopes: Scope[];
  scopeLabels: Record<Scope, string>;
  layer: Scope;
  changeLayer: (scope: Scope) => void;
  draft: number | null;
  setDraft: (value: number | null) => void;
  applyDraft: () => void;
  closePalette: () => void;
};

export default function EverythingPalette<Scope extends string>({
  items,
  scopes,
  scopeLabels,
  layer,
  changeLayer,
  draft,
  setDraft,
  applyDraft,
  closePalette,
}: Props<Scope>) {
  const search = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<Kind | "All">("All");
  const results = searchRows(items, query, kind);
  function setFilter(next: Kind | "All") {
    setDraft(null);
    setKind(next);
  }
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="palette-scrim" />
      <Dialog.Content
        className="palette"
        aria-describedby={undefined}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          search.current?.focus();
        }}
        onEscapeKeyDown={(event) => {
          if (draft !== null) {
            event.preventDefault();
            setDraft(null);
          }
        }}
      >
        <div className="ph">
          <div>
            <Dialog.Title>Ferramentas do mapa</Dialog.Title>
          </div>
          <button
            className="icon close"
            aria-label="Fechar menu"
            onClick={closePalette}
          >
            <X />
          </button>
        </div>
        <div className="querybox">
          <Search size={17} />
          <Input
            ref={search}
            aria-label="Buscar ferramentas, valores e ações"
            placeholder="Buscar ferramentas, valores e ações…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setDraft(null);
            }}
          />
          {query && (
            <button
              className="icon"
              aria-label="Limpar busca"
              onClick={() => {
                setQuery("");
                search.current?.focus();
              }}
            >
              <X size={14} />
            </button>
          )}
        </div>
        <div className="palette-toolbar">
          <div className="scope">
            <Layers size={15} />
            <label htmlFor="layer">Camada</label>
            <div>
              <select
                id="layer"
                value={layer}
                onChange={(e) => changeLayer(e.target.value as Scope)}
              >
                {scopes.map((l) => (
                  <option key={l} value={l}>
                    {scopeLabels[l]}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} />
            </div>
          </div>
          <div className="filters" aria-label="Tipo de resultado">
            {(["All", "Info", "Settings", "Actions"] as const).map((f) => (
              <button
                key={f}
                aria-pressed={kind === f}
                onClick={() => setFilter(f)}
              >
                {kindLabels[f]}
              </button>
            ))}
          </div>
        </div>
        <div className="rows">
          {(["Info", "Settings", "Actions"] as const).map((group) => {
            const rows = results.filter((r) => r.kind === group);
            if (!rows.length) return null;
            return (
              <section className="result-group" key={group}>
                <h2>{kindLabels[group]}</h2>
                <ul>
                  {rows.map((r) => (
                    <li key={r.id} className={"row " + r.control}>
                      <div className="rowhead">
                        {r.control === "read" ? (
                          <CircleDot />
                        ) : r.control === "range" ? (
                          <SlidersHorizontal />
                        ) : r.control === "button" ? (
                          <Focus />
                        ) : r.id.endsWith("labels") ? (
                          <Type />
                        ) : (
                          <Eye />
                        )}
                        <span>{r.title}</span>
                        {r.control === "read" && (
                          <output className="count">{r.value}</output>
                        )}
                        {r.control === "button" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              r.run();
                              closePalette();
                            }}
                          >
                            Executar
                          </Button>
                        )}
                        {r.control === "switch" && (
                          <Switch
                            aria-label={r.title}
                            checked={r.value}
                            onCheckedChange={r.change}
                          />
                        )}
                        {r.control === "range" && (
                          <label className="percent">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              step="1"
                              aria-label="Opacidade da camada em porcentagem"
                              value={r.value}
                              onChange={(e) => {
                                if (e.target.value !== "")
                                  setDraft(
                                    Math.min(
                                      100,
                                      Math.max(
                                        0,
                                        Math.round(Number(e.target.value)),
                                      ),
                                    ),
                                  );
                              }}
                            />
                            %
                          </label>
                        )}
                      </div>
                      {r.control === "range" && (
                        <>
                          <input
                            className="rangebar"
                            aria-label="Ajustar opacidade da camada"
                            type="range"
                            min="0"
                            max="100"
                            value={r.value}
                            onChange={(e) => setDraft(Number(e.target.value))}
                          />
                          {draft !== null && (
                            <div className="edit">
                              <span>Prévia</span>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setDraft(null)}
                              >
                                Cancelar
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => {
                                  applyDraft();
                                }}
                              >
                                Aplicar
                              </Button>
                            </div>
                          )}
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
          {results.length === 0 && (
            <div className="empty">
              <Search />
              <h2>Nenhum resultado</h2>
              <p>Tente outro termo na camada {scopeLabels[layer]}.</p>
              <Button
                variant="outline"
                onClick={() => {
                  setQuery("");
                  setFilter("All");
                  search.current?.focus();
                }}
              >
                Limpar filtros
              </Button>
            </div>
          )}
        </div>
        <footer className="panel-foot">
          <span>
            {results.length} {results.length === 1 ? "resultado" : "resultados"}
          </span>
          <span>
            <kbd>esc</kbd> {draft !== null ? "Cancelar edição" : "Fechar"}
          </span>
        </footer>
      </Dialog.Content>
    </Dialog.Portal>
  );
}
