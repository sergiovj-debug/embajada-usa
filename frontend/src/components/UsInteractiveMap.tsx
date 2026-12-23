import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Globe,
  HeartHandshake,
  MapPin,
  MousePointerClick,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { US_MAP_STATES, US_MAP_VIEWBOX } from '../lib/usMapPaths';
import { cn } from '../lib/utils';

export interface MapStateMetric {
  code: string;
  name: string;
  region: string;
  count: number;
  pct: number;
  verified_count: number;
  passport_alert: number;
  minors_count: number;
  ivss_count: number;
  cities_count: number;
  counties_count: number;
  top_city: string | null;
}

interface UsInteractiveMapProps {
  states: MapStateMetric[];
  selectedState: string;
  onSelectState: (stateName: string) => void;
}

export const UsInteractiveMap: React.FC<UsInteractiveMapProps> = ({
  states,
  selectedState,
  onSelectState,
}) => {
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const byCode = useMemo(() => {
    const map: Record<string, MapStateMetric> = {};
    states.forEach((s) => {
      map[s.code.toUpperCase()] = s;
    });
    return map;
  }, [states]);

  const maxCount = useMemo(
    () => Math.max(1, ...states.map((s) => s.count)),
    [states],
  );

  // Logarithmic heat scale so both FL (3,000) and mid-tier states (200-500) pop visually
  const getFill = (count: number, isSelected: boolean, isHovered: boolean): string => {
    if (isSelected) return '#E5C65C';
    if (isHovered) return '#F3DC8A';
    if (count <= 0) return '#0F2143';

    const ratio = Math.log1p(count) / Math.log1p(maxCount);
    if (ratio >= 0.88) return '#D4AF37'; // Gold — top concentration
    if (ratio >= 0.72) return '#0EA5E9'; // Vivid Sky — high concentration
    if (ratio >= 0.54) return '#0284C7'; // Deep Cyan — medium-high
    if (ratio >= 0.36) return '#1D4ED8'; // Royal Blue — moderate
    return '#1E3A8A'; // Diplomatic Navy — emerging presence
  };

  const hoveredMetric = hoveredCode ? byCode[hoveredCode] : null;
  const dcMetric = byCode['DC'];
  const prMetric = byCode['PR'];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    setMousePos({ x: e.clientX, y: e.clientY });
  };

  const handleStateClick = (name: string) => {
    if (selectedState === name) {
      onSelectState('');
    } else {
      onSelectState(name);
    }
  };

  // Smart positioning so floating summary card never clips off viewport edges
  const tooltipLeft =
    typeof window !== 'undefined' && mousePos.x > window.innerWidth - 360
      ? Math.max(12, mousePos.x - 340)
      : mousePos.x + 18;
  const tooltipTop =
    typeof window !== 'undefined' && mousePos.y > window.innerHeight - 290
      ? Math.max(12, mousePos.y - 260)
      : mousePos.y + 18;

  return (
    <div
      onMouseMove={handleMouseMove}
      className="relative rounded-3xl bg-gradient-to-br from-[#050D1E] via-[#091836] to-[#050D1E] text-white p-5 sm:p-7 border border-white/10 shadow-2xl overflow-hidden"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#E5C65C]">
            <Globe className="h-3.5 w-3.5" />
            Mapa Interactivo de Despliegue Consular (50 Estados · DC · PR)
          </div>
          <p className="text-xs text-slate-300 flex items-center gap-1.5">
            <MousePointerClick className="h-3.5 w-3.5 text-sky-400 shrink-0" />
            Pase el cursor sobre cualquier estado para ver el resumen ejecutivo; haga clic para filtrar todo el panel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectedState && (
            <button
              type="button"
              onClick={() => onSelectState('')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#C9A227] text-[#061024] text-xs font-bold hover:brightness-105 cursor-pointer shadow-lg"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Filtro activo: {selectedState} (Ver todo EE. UU.)
            </button>
          )}
        </div>
      </div>

      {/* Main Map Canvas */}
      <div className="relative w-full max-w-4xl mx-auto">
        <svg
          viewBox={US_MAP_VIEWBOX}
          className="w-full h-auto select-none drop-shadow-[0_14px_30px_rgba(0,0,0,0.45)]"
          role="img"
          aria-label="Mapa interactivo de venezolanos registrados en Estados Unidos"
        >
          {US_MAP_STATES.map((st) => {
            const metric = byCode[st.code];
            const count = metric?.count ?? 0;
            const stateName = metric?.name || st.name;
            const isSelected = selectedState === stateName;
            const isHovered = hoveredCode === st.code;

            return (
              <path
                key={st.code}
                d={st.path}
                fill={getFill(count, isSelected, isHovered)}
                stroke={isSelected || isHovered ? '#FFFFFF' : '#061024'}
                strokeWidth={isSelected ? 2.6 : isHovered ? 2 : 1.1}
                strokeLinejoin="round"
                onMouseEnter={() => setHoveredCode(st.code)}
                onMouseLeave={() => setHoveredCode((prev) => (prev === st.code ? null : prev))}
                onClick={() => handleStateClick(stateName)}
                className="cursor-pointer transition-colors duration-150"
              />
            );
          })}
        </svg>
      </div>

      {/* Bottom Legend + DC & Puerto Rico Interactive Pills */}
      <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
        {/* Heat Legend */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-300">
          <span className="font-semibold text-slate-400">Concentración:</span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-4 rounded-sm bg-[#0F2143] border border-white/15" /> 0
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-4 rounded-sm bg-[#1E3A8A]" /> Baja
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-4 rounded-sm bg-[#1D4ED8]" /> Media
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-4 rounded-sm bg-[#0284C7]" /> Alta
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-4 rounded-sm bg-[#0EA5E9]" /> Muy alta
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-4 rounded-sm bg-[#D4AF37]" /> Foco prioritario
          </span>
        </div>

        {/* Special Jurisdictions Pills (DC HQ + PR) */}
        <div className="flex flex-wrap items-center gap-2">
          {dcMetric && (
            <button
              type="button"
              onMouseEnter={() => setHoveredCode('DC')}
              onMouseLeave={() => setHoveredCode((prev) => (prev === 'DC' ? null : prev))}
              onClick={() => handleStateClick(dcMetric.name)}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer',
                selectedState === dcMetric.name
                  ? 'bg-[#E5C65C] text-[#061024] border-[#E5C65C]'
                  : 'bg-white/10 text-white border-white/15 hover:border-[#E5C65C]',
              )}
            >
              <MapPin className="h-3.5 w-3.5 text-[#E5C65C]" />
              Washington, D.C. (Sede): <strong className="font-mono-code">{dcMetric.count}</strong>
            </button>
          )}
          {prMetric && (
            <button
              type="button"
              onMouseEnter={() => setHoveredCode('PR')}
              onMouseLeave={() => setHoveredCode((prev) => (prev === 'PR' ? null : prev))}
              onClick={() => handleStateClick(prMetric.name)}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer',
                selectedState === prMetric.name
                  ? 'bg-[#E5C65C] text-[#061024] border-[#E5C65C]'
                  : 'bg-white/10 text-white border-white/15 hover:border-[#E5C65C]',
              )}
            >
              Puerto Rico (PR): <strong className="font-mono-code">{prMetric.count}</strong>
            </button>
          )}
        </div>
      </div>

      {/* Floating Executive Hover Summary Modal */}
      {hoveredMetric && (
        <div
          className="fixed z-50 pointer-events-none w-80 rounded-2xl bg-[#07132B]/95 backdrop-blur-xl border border-[#C9A227]/60 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.75)] p-4 text-white space-y-3"
          style={{ left: `${tooltipLeft}px`, top: `${tooltipTop}px` }}
        >
          <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-2.5">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="px-1.5 py-0.5 rounded bg-[#C9A227] text-[#061024] font-mono-code text-[10px] font-extrabold">
                  {hoveredMetric.code}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                  {hoveredMetric.region}
                </span>
              </div>
              <h4 className="text-lg font-bold text-white leading-tight mt-1">
                {hoveredMetric.name}
              </h4>
            </div>
            <div className="text-right">
              <p className="font-mono-code text-2xl font-extrabold text-[#E5C65C] leading-none">
                {hoveredMetric.count.toLocaleString('es-VE')}
              </p>
              <p className="text-[10px] text-slate-300 mt-0.5">
                {hoveredMetric.pct}% del total
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl bg-white/5 border border-white/10 p-2">
              <p className="text-[10px] text-slate-400 flex items-center gap-1">
                <ShieldAlert className="h-3 w-3 text-rose-400" />
                Alerta Pasaportes
              </p>
              <p className="font-mono-code font-bold text-rose-300 mt-0.5">
                {hoveredMetric.passport_alert.toLocaleString('es-VE')}
              </p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-2">
              <p className="text-[10px] text-slate-400 flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                Verificados
              </p>
              <p className="font-mono-code font-bold text-emerald-300 mt-0.5">
                {hoveredMetric.verified_count.toLocaleString('es-VE')} (
                {hoveredMetric.count > 0
                  ? Math.round((hoveredMetric.verified_count / hoveredMetric.count) * 100)
                  : 0}
                %)
              </p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-2">
              <p className="text-[10px] text-slate-400 flex items-center gap-1">
                <HeartHandshake className="h-3 w-3 text-amber-300" />
                Menores / IVSS
              </p>
              <p className="font-mono-code font-bold text-amber-200 mt-0.5">
                {hoveredMetric.minors_count} / {hoveredMetric.ivss_count}
              </p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-2">
              <p className="text-[10px] text-slate-400 flex items-center gap-1">
                <MapPin className="h-3 w-3 text-sky-400" />
                Cobertura local
              </p>
              <p className="font-semibold text-sky-200 mt-0.5 truncate">
                {hoveredMetric.counties_count} cond. · {hoveredMetric.cities_count} ciud.
              </p>
            </div>
          </div>

          {hoveredMetric.top_city && (
            <p className="text-[11px] text-slate-300">
              Ciudad principal:{' '}
              <strong className="text-white">{hoveredMetric.top_city}</strong>
            </p>
          )}

          <div className="pt-2 border-t border-white/10 text-[10px] font-semibold text-[#E5C65C] flex items-center justify-between">
            <span>
              {selectedState === hoveredMetric.name
                ? 'Clic para quitar filtro y ver todo EE. UU.'
                : `Clic para filtrar todo el panel por ${hoveredMetric.name}`}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
