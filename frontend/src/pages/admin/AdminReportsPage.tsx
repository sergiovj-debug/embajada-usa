import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  Briefcase,
  Download,
  Filter,
  Globe,
  HeartHandshake,
  Loader2,
  MapPin,
  Printer,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react';
import { apiRequest, downloadAuthenticatedBlob } from '../../lib/api';
import { cn } from '../../lib/utils';
import { UsInteractiveMap, type MapStateMetric } from '../../components/UsInteractiveMap';

interface ChartItem {
  label: string;
  count: number;
  pct?: number;
  passport_alert?: number;
  cities_count?: number;
  city?: string;
  state?: string;
  region?: string;
  key?: string;
}

interface StorytellingCard {
  category: string;
  severity: 'info' | 'warning' | 'opportunity';
  headline: string;
  narrative: string;
  recommendation: string;
}

interface IntelligencePayload {
  generated_at: string;
  filter_options: {
    us_regions: string[];
    us_states: string[];
    us_counties: string[];
    us_cities: string[];
    ve_states: string[];
    ve_cities: string[];
  };
  kpis: {
    total: number;
    verified_count: number;
    pending_count: number;
    needs_correction_count: number;
    avg_age: number;
    minors_count: number;
    seniors_count: number;
    ivss_pensioners_count: number;
    with_children_count: number;
    total_children_declared: number;
    passports_expired: number;
    passports_expiring_6m: number;
    passports_valid: number;
    states_covered: number;
    cities_covered: number;
    dual_citizens_count: number;
    naturalized_count: number;
    university_plus_count: number;
    avg_years_in_us: number;
  };
  storytelling: StorytellingCard[];
  map_states?: MapStateMetric[];
  charts: {
    by_us_state: ChartItem[];
    by_us_county: ChartItem[];
    by_us_city: ChartItem[];
    by_us_region: ChartItem[];
    by_migratory_status: ChartItem[];
    by_age_group: ChartItem[];
    by_passport_health: ChartItem[];
    by_academic_level: ChartItem[];
    by_profession: ChartItem[];
    by_ve_state: ChartItem[];
    by_entry_year: ChartItem[];
  };
  records_preview: Array<{
    id: number;
    registration_code: string;
    full_name: string;
    age: number;
    us_city: string;
    us_state: string;
    us_region: string | null;
    ve_state: string;
    migratory_status: string;
    profession: string;
    passport_expiry_date: string | null;
    is_ivss_pensioner: boolean;
    status: string;
    registered_at: string;
  }>;
}

const INITIAL_FILTERS = {
  us_region: '',
  us_state: '',
  us_county: '',
  us_city: '',
  ve_state: '',
  ve_city: '',
  migratory_status: '',
  passport_health: '',
  status: '',
  date_from: '',
  date_to: '',
};

const HorizontalBarList: React.FC<{
  items: ChartItem[];
  barColor?: string;
  onSelect?: (item: ChartItem) => void;
  showAlertBadge?: boolean;
}> = ({ items, barColor = 'bg-[#0B1B3B]', onSelect, showAlertBadge = false }) => {
  const maxVal = Math.max(1, ...items.map((i) => i.count));
  if (items.length === 0) {
    return <p className="text-xs text-slate-400 py-4 text-center">Sin datos para este filtro.</p>;
  }
  return (
    <div className="space-y-3">
      {items.map((item) => {
        const widthPct = Math.max(4, Math.round((item.count / maxVal) * 100));
        return (
          <div
            key={item.label}
            onClick={() => onSelect?.(item)}
            className={cn(
              'space-y-1',
              onSelect && 'cursor-pointer group hover:bg-slate-50 -mx-2 px-2 py-1 rounded-xl transition',
            )}
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-800 truncate group-hover:text-[#0B1B3B]">
                {item.label}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                {showAlertBadge && (item.passport_alert ?? 0) > 0 && (
                  <span className="px-1.5 py-0.5 rounded-md bg-rose-100 text-rose-700 text-[10px] font-bold">
                    {item.passport_alert} pasaporte alerta
                  </span>
                )}
                <span className="font-mono-code font-bold text-slate-900">
                  {item.count}
                  {item.pct !== undefined && (
                    <span className="text-slate-400 font-normal ml-1">({item.pct}%)</span>
                  )}
                </span>
              </div>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className={cn('h-full rounded-full transition-all duration-500', barColor)}
                style={{ width: `${widthPct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const AdminReportsPage: React.FC = () => {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [data, setData] = useState<IntelligencePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v.trim()) params.set(k, v.trim());
    });
    const qs = params.toString();
    return qs ? `?${qs}` : '';
  }, [filters]);

  useEffect(() => {
    setLoading(true);
    apiRequest<IntelligencePayload>(`/admin/reports/consular-intelligence${queryString}`, {
      auth: true,
    })
      .then((res) => setData(res))
      .finally(() => setLoading(false));
  }, [queryString]);

  const setFilter = (key: keyof typeof INITIAL_FILTERS, value: string) => {
    setFilters((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'us_region') {
        next.us_state = '';
        next.us_county = '';
        next.us_city = '';
      } else if (key === 'us_state') {
        next.us_county = '';
        next.us_city = '';
      } else if (key === 'us_county') {
        next.us_city = '';
      } else if (key === 've_state') {
        next.ve_city = '';
      }
      return next;
    });
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      await downloadAuthenticatedBlob(
        `/admin/reports/consular-export${queryString}`,
        `reporte-consular-rcu-${new Date().toISOString().slice(0, 10)}.csv`,
      );
    } finally {
      setExporting(false);
    }
  };

  const hasActiveFilters = Object.values(filters).some((v) => v !== '');
  const k = data?.kpis;
  const passportAlerts = (k?.passports_expired ?? 0) + (k?.passports_expiring_6m ?? 0);

  return (
    <div className="space-y-6">
      {/* Executive Header */}
      <div className="rounded-3xl bg-[#061024] text-white p-6 sm:p-8 shadow-xl border border-white/10">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#E5C65C] text-xs font-semibold">
              <Sparkles className="h-3.5 w-3.5" />
              Inteligencia Consular · Data Storytelling para Cancillería (MPPREI)
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold">
              Panel Estratégico del Registro Consular Único (EE. UU.)
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              Análisis territorial por región, estado y ciudad de EE. UU., demanda proyectada de pasaportes SAIME, población vulnerable y perfil del capital humano venezolano en el exterior.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 no-print">
            <button
              type="button"
              disabled={exporting}
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#C9A227] text-[#061024] text-xs font-bold hover:brightness-105 cursor-pointer disabled:opacity-60"
            >
              {exporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
              Exportar CSV (Excel)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 border border-white/15 text-white text-xs font-semibold hover:bg-white/20 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5 text-[#E5C65C]" />
              Imprimir Informe
            </button>
          </div>
        </div>
      </div>

      {/* Cascading Geographic & Consular Filters */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4 no-print">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Filter className="h-4 w-4 text-[#C9A227]" />
            Filtros Territoriales (EE. UU. y Venezuela) y Segmentación Consular
          </h2>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => setFilters(INITIAL_FILTERS)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Limpiar filtros
            </button>
          )}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Región EE. UU.</label>
            <select
              value={filters.us_region}
              onChange={(e) => setFilter('us_region', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium bg-white"
            >
              <option value="">Todas las regiones</option>
              {data?.filter_options.us_regions.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Estado de EE. UU.</label>
            <select
              value={filters.us_state}
              onChange={(e) => setFilter('us_state', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium bg-white"
            >
              <option value="">Todos los estados</option>
              {data?.filter_options.us_states.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Condado (County) EE. UU. {filters.us_state ? `(${filters.us_state})` : ''}
            </label>
            <select
              value={filters.us_county}
              onChange={(e) => setFilter('us_county', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium bg-white"
            >
              <option value="">Todos los condados</option>
              {data?.filter_options.us_counties.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Ciudad EE. UU. {filters.us_county || filters.us_state ? `(${filters.us_county || filters.us_state})` : ''}
            </label>
            <select
              value={filters.us_city}
              onChange={(e) => setFilter('us_city', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium bg-white"
            >
              <option value="">Todas las ciudades</option>
              {data?.filter_options.us_cities.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
              <option value="__OTHER__">Otra ciudad (no listada en catálogo)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Estado de origen (Venezuela)</label>
            <select
              value={filters.ve_state}
              onChange={(e) => setFilter('ve_state', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium bg-white"
            >
              <option value="">Todos los estados VE</option>
              {data?.filter_options.ve_states.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Ciudad de origen (Venezuela) {filters.ve_state ? `(${filters.ve_state})` : ''}
            </label>
            <select
              value={filters.ve_city}
              onChange={(e) => setFilter('ve_city', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium bg-white"
            >
              <option value="">Todas las ciudades VE</option>
              {data?.filter_options.ve_cities.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
              <option value="__OTHER__">Otra ciudad VE (no listada en catálogo)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Estatus Migratorio</label>
            <select
              value={filters.migratory_status}
              onChange={(e) => setFilter('migratory_status', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium bg-white"
            >
              <option value="">Todos los estatus</option>
              <option value="tourist">Turista / Visitante</option>
              <option value="temporary_resident">Residente Temporal / TPS</option>
              <option value="permanent_resident">Residente Permanente (Green Card)</option>
              <option value="us_citizen_dual">Ciudadano EE. UU. (Doble)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Vigencia de Pasaporte</label>
            <select
              value={filters.passport_health}
              onChange={(e) => setFilter('passport_health', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium bg-white"
            >
              <option value="">Todos</option>
              <option value="expired">Vencido (Alerta SAIME)</option>
              <option value="expiring_soon">Por vencer (≤ 6 meses)</option>
              <option value="valid">Vigente (&gt; 6 meses)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Desde fecha registro</label>
            <input
              type="date"
              value={filters.date_from}
              onChange={(e) => setFilter('date_from', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium bg-white"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Hasta fecha registro</label>
            <input
              type="date"
              value={filters.date_to}
              onChange={(e) => setFilter('date_to', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium bg-white"
            />
          </div>
        </div>
      </div>

      {loading && !data ? (
        <div className="p-20 flex justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#C9A227]" />
        </div>
      ) : data && k ? (
        <>
          {/* INTERACTIVE CHOROPLETH MAP OF THE UNITED STATES */}
          {data.map_states && data.map_states.length > 0 && (
            <UsInteractiveMap
              states={data.map_states}
              selectedState={filters.us_state}
              onSelectState={(stateName) => setFilter('us_state', stateName)}
            />
          )}

          {/* 4 Strategic KPI Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Total Censados (RCU)</span>
                <Users className="h-4 w-4 text-[#C9A227]" />
              </div>
              <p className="text-3xl font-extrabold text-[#0B1B3B]">{k.total}</p>
              <p className="text-[11px] text-slate-500">
                {k.verified_count} verificados · {k.pending_count} pendientes
              </p>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Alerta Pasaportes SAIME</span>
                <ShieldAlert className="h-4 w-4 text-rose-500" />
              </div>
              <p className="text-3xl font-extrabold text-rose-600">{passportAlerts}</p>
              <p className="text-[11px] text-slate-500">
                {k.passports_expired} vencidos · {k.passports_expiring_6m} por vencer (≤6m)
              </p>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Atención Prioritaria</span>
                <HeartHandshake className="h-4 w-4 text-amber-500" />
              </div>
              <p className="text-3xl font-extrabold text-amber-700">
                {k.minors_count + k.seniors_count + k.ivss_pensioners_count}
              </p>
              <p className="text-[11px] text-slate-500">
                {k.minors_count} menores · {k.seniors_count} (60+) · {k.ivss_pensioners_count} IVSS
              </p>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Cobertura Territorial</span>
                <Globe className="h-4 w-4 text-sky-600" />
              </div>
              <p className="text-3xl font-extrabold text-sky-900">
                {k.states_covered} <span className="text-base font-semibold text-slate-400">est.</span>
              </p>
              <p className="text-[11px] text-slate-500">
                {k.cities_covered} ciudades · Estadía prom. {k.avg_years_in_us} años
              </p>
            </div>
          </div>

          {/* DATA STORYTELLING EXECUTIVE BRIEFING */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#C9A227]" />
              Lectura Ejecutiva para Cancillería (Data Storytelling)
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              {data.storytelling.map((card, i) => (
                <div
                  key={i}
                  className={cn(
                    'rounded-3xl p-5 border shadow-sm space-y-2',
                    card.severity === 'warning'
                      ? 'bg-amber-50/70 border-amber-200'
                      : card.severity === 'opportunity'
                        ? 'bg-emerald-50/60 border-emerald-200'
                        : 'bg-white border-slate-200',
                  )}
                >
                  <div className="flex items-center gap-2">
                    {card.severity === 'warning' ? (
                      <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                    ) : (
                      <BarChart3 className="h-4 w-4 text-[#0B1B3B] shrink-0" />
                    )}
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      {card.category}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 leading-snug">{card.headline}</h3>
                  <p className="text-xs text-slate-700 leading-relaxed">{card.narrative}</p>
                  <div className="pt-2 border-t border-slate-200/70 text-xs font-semibold text-[#0B1B3B]">
                    Recomendación: <span className="font-normal text-slate-700">{card.recommendation}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* TERRITORIAL CONCENTRATION: US STATES, COUNTIES & CITIES */}
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#C9A227]" />
                  Por Estado de EE. UU.
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Clic para filtrar condados y ciudades.
                </p>
              </div>
              <HorizontalBarList
                items={data.charts.by_us_state}
                barColor="bg-[#0B1B3B]"
                showAlertBadge
                onSelect={(item) => setFilter('us_state', item.label)}
              />
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-amber-600" />
                  Por Condado (County) EE. UU.
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Nivel equivalente a municipio en EE. UU.
                </p>
              </div>
              <HorizontalBarList
                items={data.charts.by_us_county}
                barColor="bg-amber-600"
                showAlertBadge
                onSelect={(item) => {
                  setFilters((p) => ({
                    ...p,
                    us_state: item.state || p.us_state,
                    us_county: (item as any).county || '',
                    us_city: '',
                  }));
                }}
              />
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-sky-600" />
                  Por Ciudad EE. UU.
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Clic para enfocar a nivel de ciudad.
                </p>
              </div>
              <HorizontalBarList
                items={data.charts.by_us_city}
                barColor="bg-sky-700"
                showAlertBadge
                onSelect={(item) => {
                  if (item.city) setFilters((p) => ({ ...p, us_state: item.state || p.us_state, us_city: item.city || '' }));
                }}
              />
            </div>
          </div>

          {/* PASSPORT HEALTH + MIGRATORY STATUS + AGE PYRAMID */}
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900">Semáforo de Pasaportes</h3>
              <div className="space-y-3">
                {data.charts.by_passport_health.map((p) => (
                  <div key={p.label} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-700">{p.label}</span>
                      <span className="font-mono-code">
                        {p.count} ({p.pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full',
                          p.key === 'expired'
                            ? 'bg-rose-600'
                            : p.key === 'expiring_soon'
                              ? 'bg-amber-500'
                              : 'bg-emerald-600',
                        )}
                        style={{ width: `${Math.max(4, p.pct || 0)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900">Estatus Migratorio en EE. UU.</h3>
              <HorizontalBarList items={data.charts.by_migratory_status} barColor="bg-[#C9A227]" />
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900">Estructura Etaria</h3>
              <HorizontalBarList items={data.charts.by_age_group} barColor="bg-indigo-700" />
            </div>
          </div>

          {/* HUMAN CAPITAL + VENEZUELA ORIGIN + ENTRY WAVE */}
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Award className="h-4 w-4 text-[#C9A227]" />
                Nivel Académico
              </h3>
              <HorizontalBarList items={data.charts.by_academic_level} barColor="bg-emerald-700" />
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-[#0B1B3B]" />
                Principales Profesiones
              </h3>
              <HorizontalBarList items={data.charts.by_profession} barColor="bg-slate-800" />
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-slate-900">Estado de Origen en Venezuela</h3>
              <HorizontalBarList
                items={data.charts.by_ve_state}
                barColor="bg-blue-700"
                onSelect={(item) => setFilter('ve_state', item.label)}
              />
            </div>
          </div>

          {/* FILTERED RECORDS PREVIEW TABLE */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Detalle de Registros en este Filtro ({data.records_preview.length} de {k.total})
              </h3>
              <span className="text-xs text-slate-400">
                Use &ldquo;Exportar CSV&rdquo; para descargar el listado completo
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200 uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">RCU</th>
                    <th className="px-4 py-3">Ciudadano</th>
                    <th className="px-4 py-3">Edad</th>
                    <th className="px-4 py-3">Ciudad / Estado EE. UU.</th>
                    <th className="px-4 py-3">Origen VE</th>
                    <th className="px-4 py-3">Profesión</th>
                    <th className="px-4 py-3">Venc. Pasaporte</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.records_preview.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 font-mono-code font-bold text-[#0B1B3B]">{r.registration_code}</td>
                      <td className="px-4 py-2.5 font-semibold text-slate-900">{r.full_name}</td>
                      <td className="px-4 py-2.5">{r.age}</td>
                      <td className="px-4 py-2.5">{r.us_city}, {r.us_state}</td>
                      <td className="px-4 py-2.5">{r.ve_state}</td>
                      <td className="px-4 py-2.5">{r.profession}</td>
                      <td className="px-4 py-2.5 font-mono-code">{r.passport_expiry_date || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
};
