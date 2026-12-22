import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, Clock, ExternalLink, Search, UserCheck } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useBootstrap } from '../contexts/BootstrapContext';
import { apiRequest } from '../lib/api';
import { cn, formatFee, pickLang } from '../lib/utils';
import type { Procedure } from '../types';
import { DynamicIcon } from '../components/DynamicIcon';

export const ProceduresPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { data: bootstrap } = useBootstrap();
  const [searchParams, setSearchParams] = useSearchParams();

  const [procedures, setProcedures] = useState<Procedure[]>([]);
  const [loading, setLoading] = useState(true);
  const selectedCategory = searchParams.get('category') || '';
  const initialQ = searchParams.get('q') || '';
  const [searchText, setSearchText] = useState(initialQ);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedCategory) params.set('category', selectedCategory);
    if (searchText.trim()) params.set('q', searchText.trim());

    apiRequest<{ data: Procedure[] }>(`/procedures?${params.toString()}`)
      .then((res) => setProcedures(res.data))
      .catch(() => setProcedures([]))
      .finally(() => setLoading(false));
  }, [selectedCategory, searchText]);

  const setCategory = (slug: string) => {
    const next = new URLSearchParams(searchParams);
    if (slug) next.set('category', slug);
    else next.delete('category');
    setSearchParams(next);
  };

  const categories = bootstrap?.categories ?? [];

  const statusBadge = (status: Procedure['status']) => {
    switch (status) {
      case 'external_online':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-100 text-sky-800">
            <ExternalLink className="h-3 w-3" />
            {t('Solo en línea', 'Online only')}
          </span>
        );
      case 'coming_soon':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800">
            {t('Próximamente', 'Coming soon')}
          </span>
        );
      case 'suspended':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-100 text-rose-800">
            {t('Suspendido', 'Suspended')}
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
            {t('Disponible', 'Available')}
          </span>
        );
    }
  };

  return (
    <div>
      {/* Header Banner */}
      <section className="ambient-mesh text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E5C65C]">
            {t('Catálogo Oficial · Washington, D.C.', 'Official Directory · Washington, D.C.')}
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold">
            {t('Trámites y Servicios Consulares', 'Consular Procedures & Services')}
          </h1>
          <p className="text-slate-300 max-w-2xl text-sm sm:text-base">
            {t(
              'Explore los servicios activos, consulte sus recaudos, aranceles en USD, tiempos estimados y bases legales aplicables.',
              'Browse active services, review required documents, USD fees, estimated processing times, and applicable legal bases.',
            )}
          </p>

          <div className="max-w-xl glass-dark rounded-2xl p-1.5 flex items-center gap-2">
            <Search className="h-5 w-5 text-[#E5C65C] ml-3 shrink-0" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder={t('Filtrar trámites por nombre o palabra clave...', 'Filter services by name or keyword...')}
              className="w-full bg-transparent text-white placeholder:text-slate-400 text-sm py-2 px-1 outline-none"
            />
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        {/* Category filter pills */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategory('')}
            className={cn(
              'px-4 py-2 rounded-full text-sm font-semibold border transition cursor-pointer',
              !selectedCategory
                ? 'bg-[#0B1B3B] text-white border-[#0B1B3B]'
                : 'bg-white text-slate-700 border-slate-200 hover:border-[#C9A227]',
            )}
          >
            {t('Todos los trámites', 'All services')}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.slug)}
              className={cn(
                'px-4 py-2 rounded-full text-sm font-semibold border transition cursor-pointer',
                selectedCategory === cat.slug
                  ? 'bg-[#0B1B3B] text-white border-[#0B1B3B]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-[#C9A227]',
              )}
            >
              {pickLang(cat, 'name', lang)}
            </button>
          ))}
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-60 rounded-3xl bg-white border border-slate-200 animate-pulse" />
            ))}
          </div>
        ) : procedures.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-200">
            <p className="text-slate-600 font-medium">
              {t('No se encontraron trámites activos con esos criterios.', 'No active procedures matched your filters.')}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {procedures.map((proc, i) => (
              <motion.div
                key={proc.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Link
                  to={`/tramites/${proc.slug}`}
                  className="group h-full flex flex-col justify-between p-6 rounded-3xl bg-white border border-slate-200/80 hover:border-[#C9A227]/70 hover:shadow-[0_20px_50px_-24px_rgba(6,16,36,0.22)] transition-all"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className="h-11 w-11 rounded-2xl flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: `${proc.category?.accent_color || '#C9A227'}18`,
                          color: proc.category?.accent_color || '#C9A227',
                        }}
                      >
                        <DynamicIcon name={proc.icon} className="h-5 w-5" />
                      </div>
                      {statusBadge(proc.status)}
                    </div>

                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        {pickLang(proc.category, 'name', lang)}
                      </p>
                      <h2 className="text-xl font-bold text-slate-900 mt-0.5 group-hover:text-[#0B1B3B]">
                        {pickLang(proc, 'title', lang)}
                      </h2>
                      <p className="text-sm text-slate-600 mt-2 leading-relaxed line-clamp-3">
                        {pickLang(proc, 'short_description', lang)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                      <span className="font-bold text-[#0B1B3B]">
                        {formatFee(proc.is_free, proc.fee_usd, lang)}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        <span className="truncate max-w-[160px]">{pickLang(proc, 'processing_time', lang)}</span>
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {proc.requires_appointment && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[11px] font-medium">
                          <Calendar className="h-3 w-3" />
                          {t('Requiere cita', 'Appt. required')}
                        </span>
                      )}
                      {proc.requires_consular_registration && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 text-[11px] font-medium">
                          <UserCheck className="h-3 w-3" />
                          {t('Requiere RCU', 'RCU required')}
                        </span>
                      )}
                    </div>

                    <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1B3B] group-hover:text-[#9A7A12] transition">
                      {t('Ver recaudos y detalles', 'View requirements & details')}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
