import { useRef } from "react";
import {
  parks,
  routes,
  stations,
  viewRect,
  type View,
  type Extent,
  type Layer,
} from "./map-data";

const river =
  "M 845 -250 C 650 -40 622 63 630 155 S 704 253 625 325 S 514 413 565 492 S 670 592 591 713 S 469 839 494 1000";
const districts = [
  [130, 105, "SERRA OESTE"],
  [355, 155, "BAIRRO NORTE"],
  [820, 311, "MARGEM LESTE"],
  [345, 413, "CENTRO ANTIGO"],
  [176, 655, "BOSQUE SUL"],
  [748, 570, "ZONA PORTUÁRIA"],
] as const;
// Deterministic street blocks and building footprints keep the basemap usable offline.
const grids = Array.from({ length: 7 }, (_, i) => ({
  angle: [-18, 9, -31, 21, -8, 30, 5][i],
  cols: [0, 1, 2, 3, 4, 5, 6].map((n) => n * 8),
  land: ["#e8e5d9", "#e4dfd1", "#e9e6dc", "#e8e3d6"][i % 4],
}));
const regions = [
  "-500,-400 330,-400 315,212 210,298 -500,465",
  "330,-400 615,-400 625,240 461,285 315,212",
  "615,-400 1500,-400 1500,260 817,322 625,240",
  "-500,465 210,298 315,212 461,285 478,477 210,538 -500,650",
  "461,285 625,240 817,322 950,470 680,595 478,477",
  "-500,650 210,538 478,477 680,595 580,1200 -500,1200",
  "817,322 1500,260 1500,1200 580,1200 680,595 950,470",
];
type Props = {
  view: View;
  size: Extent;
  opacity: Record<Layer, number>;
  visible: Record<Layer, boolean>;
  labels: boolean;
  selected: string | null;
  onSelect: (name: string) => void;
  onPan: (x: number, y: number) => void;
  onZoom: (delta: number) => void;
};
export default function MapCanvas({
  view,
  size,
  opacity,
  visible,
  labels,
  selected,
  onSelect,
  onPan,
  onZoom,
}: Props) {
  const drag = useRef<{ x: number; y: number; cx: number; cy: number } | null>(
    null,
  );
  const v = viewRect(view, size);
  return (
    <svg
      className="map-art"
      aria-label="Mapa da rede de transporte da Baía de Alder"
      viewBox={[v.x, v.y, v.w, v.h].join(" ")}
      onPointerDown={(e) => {
        if (e.button !== 0 || (e.target as Element).closest("[data-stop]"))
          return;
        drag.current = { x: e.clientX, y: e.clientY, cx: view.x, cy: view.y };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (d)
          onPan(
            d.cx - (e.clientX - d.x) * v.unit,
            d.cy - (e.clientY - d.y) * v.unit,
          );
      }}
      onPointerUp={() => {
        drag.current = null;
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
      onDoubleClick={() => onZoom(1)}
    >
      <defs>
        {grids.map((g, i) => (
          <pattern
            key={i}
            id={"grid" + i}
            width="63"
            height="43"
            patternUnits="userSpaceOnUse"
            patternTransform={"rotate(" + g.angle + ")"}
          >
            <rect width="63" height="43" fill="#faf8ef" />
            <rect
              x="2"
              y="2"
              width="58"
              height="38"
              rx="2"
              fill={g.land}
              stroke="#d7d3c5"
              strokeWidth=".7"
            />
            {g.cols.map((x, j) => (
              <g
                key={x}
                fill={j % 3 === 1 ? "#dbd6c9" : "#d3cfc2"}
                opacity=".87"
              >
                <rect
                  x={4 + x}
                  y={5 + (j % 3)}
                  width={5 + (j % 2)}
                  height={10 + (j % 4)}
                />
                <rect
                  x={4 + x}
                  y={23 - (j % 3)}
                  width={6}
                  height={12 - (j % 3)}
                />
              </g>
            ))}
          </pattern>
        ))}
        <pattern
          id="trees"
          width="13"
          height="11"
          patternUnits="userSpaceOnUse"
        >
          <rect width="13" height="11" fill="#cdd9af" />
          <circle cx="3" cy="4" r="1.4" fill="#a9be90" />
          <circle cx="10" cy="9" r=".9" fill="#acc296" />
        </pattern>
      </defs>
      <rect x="-4000" y="-4000" width="8000" height="8000" fill="url(#grid0)" />
      {regions.map((p, i) => (
        <polygon
          key={i}
          points={p}
          fill={"url(#grid" + i + ")"}
          stroke="#f7f4e9"
          strokeWidth="7"
        />
      ))}
      {visible.Parks && (
        <g opacity={opacity.Parks / 100}>
          {parks.map((p) => (
            <g
              key={p.name}
              transform={"translate(" + p.x + " " + p.y + ") rotate(-17)"}
            >
              <path
                d={`M ${-p.rx} 5 Q ${-p.rx} ${-p.ry} -18 ${-p.ry} L ${p.rx * 0.8} ${-p.ry * 0.7} Q ${p.rx * 1.3} 3 ${p.rx * 0.7} ${p.ry * 0.68} L 0 ${p.ry} Q ${-p.rx * 0.75} ${p.ry} ${-p.rx} 5Z`}
                fill="url(#trees)"
                stroke="#acbc9c"
                strokeWidth="1.5"
              />
              <path
                d={`M ${-p.rx * 0.85} 10 Q 0 -22 ${p.rx * 0.85} 8`}
                fill="none"
                stroke="#edf0d8"
                strokeWidth="4"
              />
            </g>
          ))}
        </g>
      )}
      <path d={river} stroke="#95b7b0" strokeWidth="69" fill="none" />
      <path d={river} stroke="#b5d2cd" strokeWidth="62" fill="none" />
      {[
        "M -100 463 Q 170 390 313 301 T 672 269 L 981 199",
        "M 126 -90 L 259 211 Q 354 365 489 430 T 921 610",
        "M 412 -100 Q 403 152 370 281 T 299 719",
        "M -50 543 Q 244 490 402 531 T 862 514",
      ].map((d) => (
        <g key={d} fill="none">
          <path d={d} stroke="#c5bba8" strokeWidth="10" />
          <path d={d} stroke="#fcf4d8" strokeWidth="7" />
        </g>
      ))}
      {districts.map(([x, y, label]) => (
        <text key={label} x={x} y={y} className="district" textAnchor="middle">
          {label}
        </text>
      ))}
      <text x="641" y="93" transform="rotate(70 641 93)" className="river-name">
        Rio Alder
      </text>
      {visible["Transit lines"] && (
        <g opacity={opacity["Transit lines"] / 100}>
          {routes.map((r) => (
            <g
              key={r.name}
              fill="none"
              strokeLinejoin="round"
              strokeLinecap="round"
            >
              <polyline
                points={r.stops.map((s) => stations[s].join(",")).join(" ")}
                stroke="#fffaf0"
                strokeWidth="8"
              />
              <polyline
                points={r.stops.map((s) => stations[s].join(",")).join(" ")}
                stroke={r.color}
                strokeWidth="4.6"
              />
            </g>
          ))}
        </g>
      )}
      {visible.Stations && (
        <g opacity={opacity.Stations / 100}>
          {Object.entries(stations).map(([name, [x, y]]) => {
            const lines = routes.filter((r) => r.stops.includes(name));
            return (
              <g
                key={name}
                data-stop={name}
                role="button"
                aria-label={"Ver detalhes da estação " + name}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelect(name);
                  }
                }}
                onClick={() => onSelect(name)}
                className="station"
              >
                <title>{name}</title>
                {selected === name && (
                  <circle
                    cx={x}
                    cy={y}
                    r="13"
                    fill="#dfe989"
                    stroke="#252d24"
                  />
                )}
                <circle cx={x} cy={y} r="12" fill="transparent" />
                <circle
                  cx={x}
                  cy={y}
                  r={lines.length > 1 ? 5.8 : 4.2}
                  fill="#fffcf4"
                  stroke={lines.length > 1 ? "#353d34" : lines[0].color}
                  strokeWidth="2.5"
                />
                {labels && (
                  <text x={x + 9} y={y - 8} className="stop-name">
                    {name}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      )}
    </svg>
  );
}
