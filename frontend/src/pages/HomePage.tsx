import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  ChevronDown,
  Clock,
  Compass,
  FileCheck2,
  MapPin,
  Scale,
  Search,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useBootstrap } from '../contexts/BootstrapContext';
import { apiRequest } from '../lib/api';
import { cn, pickLang } from '../lib/utils';
import { DynamicIcon } from '../components/DynamicIcon';

export const HomePage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { data } = useBootstrap();
  const navigate = useNavigate();

  // Live Washington D.C. clock
  const [dcTime, setDcTime] = useState('');
  const [isOpenNow, setIsOpenNow] = useState(false);

  // Instant search
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Guided assistant
  const [assistantChoice, setAssistantChoice] = useState<string | null>(null);

  // FAQ accordion
  const [openFaqId, setOpenFaqId] = useState<number | null>(null);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setDcTime(
        new Intl.DateTimeFormat(lang === 'es' ? 'es-VE' : 'en-US', {
          timeZone: 'America/New_York',
          weekday: 'short',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }).format(now),
      );
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York',
        weekday: 'short',
        hour: '2-digit',
        hour12: false,
      }).formatToParts(now);
      const day = parts.find((p) => p.type === 'weekday')?.value ?? '';
      const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
      setIsOpenNow(['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(day) && hour >= 9 && hour < 15);
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, [lang]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults(null);
      return;
    }
    const id = setTimeout(async () => {
      try {
        const res = await apiRequest(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
        setSearchResults(res);
        setSearchOpen(true);
      } catch {
        // ignore transient error
      }
    }, 240);
    return () => clearTimeout(id);
  }, [searchQuery]);

  const assistantFlows = [
    {
      id: 'passport',
      label: t('Renovar mi pasaporte', 'Renew my passport'),
      icon: 'BookOpen',
      resultTitle: t('Pasaporte Biométrico (SAIME)', 'Biometric Passport (SAIME)'),
      resultDesc: t(
        'Primero complete su Registro Consular Único (gratis), luego solicite su cita en SAIME y agende su visita a Washington, D.C.',
        'First complete your Single Consular Registration (free), then apply on SAIME and schedule your visit to Washington, D.C.',
      ),
      actions: [
        { label: t('1. Registro Consular', '1. Consular Registration'), to: '/registro-consular' },
        { label: t('2. Ver requisitos SAIME', '2. SAIME requirements'), to: '/tramites/pasaporte-biometrico-saime' },
      ],
    },
    {
      id: 'apostille',
      label: t('Apostillar o antecedentes', 'Apostille or criminal records'),
      icon: 'ExternalLink',
      resultTitle: t('Trámite 100% en línea (Sin cita)', '100% Online Procedure (No appointment)'),
      resultDesc: t(
        'La Embajada NO emite apostillas ni antecedentes penales presenciales. Documentos VE → SAREN/SLAE/MPPRIJP. Documentos EE. UU. → Secretary of State o U.S. Office of Authentications.',
        'The Embassy does NOT issue in-person apostilles or criminal records. VE docs → SAREN/SLAE/MPPRIJP. U.S. docs → Secretary of State or U.S. Office of Authentications.',
      ),
      actions: [
        { label: t('Ver guía oficial de apostillas', 'Open official apostille guide'), to: '/tramites/apostilla-y-antecedentes-externos' },
      ],
    },
    {
      id: 'register',
      label: t('Registrarme en el Consulado', 'Register at the Consulate'),
      icon: 'UserCheck',
      resultTitle: t('Registro Consular Único (RCU)', 'Single Consular Registration (RCU)'),
      resultDesc: t(
        'Complete nuestro formulario digital de 6 pasos, adjunte solo los recaudos que aplican a su caso y descargue su planilla oficial en PDF con QR al instante.',
        'Complete our 6-step digital wizard, upload only the documents that apply to you, and download your official QR PDF instantly.',
      ),
      actions: [
        { label: t('Iniciar Registro Consular', 'Start Consular Registration'), to: '/registro-consular' },
      ],
    },
    {
      id: 'notarial',
      label: t('Poder o permiso de menor', 'Power of attorney or minor travel'),
      icon: 'Scale',
      resultTitle: t('Actos Notariales y LOPNNA', 'Notarial Acts & LOPNNA'),
      resultDesc: t(
        'Consulte los recaudos para poderes generales/especiales o autorizaciones de viaje gratuitas para niños, niñas y adolescentes.',
        'Check requirements for general/special powers of attorney or free travel authorizations for children and adolescents.',
      ),
      actions: [
        { label: t('Poderes Notariales', 'Powers of Attorney'), to: '/tramites/poderes-generales-especiales' },
        { label: t('Viaje de Menores', 'Minor Travel'), to: '/tramites/autorizacion-viaje-menores' },
      ],
    },
  ];

  const categories = data?.categories ?? [];
  const featuredFaqs = data?.featured_faqs ?? [];
  const stats = data?.stats;

  const selectedFlow = assistantFlows.find((f) => f.id === assistantChoice);

  return (
    <div className="overflow-x-clip">
      {/* HERO — Diplomatic Dark Aurora + Glassmorphism */}
      <section className="relative ambient-mesh subtle-grid text-white pt-14 pb-24 lg:pt-20 lg:pb-32 overflow-hidden">
        {/* Ambient floating luminous orbs */}
        <motion.div
          animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-24 -left-20 h-96 w-96 rounded-full bg-[#C9A227]/20 blur-[120px]"
        />
        <motion.div
          animate={{ x: [0, -35, 0], y: [0, 25, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute top-20 right-0 h-[28rem] w-[28rem] rounded-full bg-blue-600/25 blur-[130px]"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-7">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55 }}
                className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full glass-dark text-xs font-medium text-[#E5C65C]"
              >
                <span className="h-2 w-2 rounded-full bg-[#E5C65C] animate-pulse" />
                {t(
                  'Diplomacia Digital del Siglo XXI · Washington, D.C.',
                  '21st-Century Digital Diplomacy · Washington, D.C.',
                )}
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.08 }}
                className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08]"
              >
                {t('Tu conexión oficial con ', 'Your official bridge to ')}
                <span className="gold-shimmer">Venezuela</span>
                {t(' en Estados Unidos', ' in the United States')}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.16 }}
                className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl"
              >
                {t(
                  'Gestiona tu Registro Consular Único, agenda citas presenciales, consulta requisitos actualizados en USD y accede al marco legal bilateral (Venezuela · EE. UU.) desde un portal claro, rápido y bilingüe.',
                  'Complete your Single Consular Registration, schedule in-person appointments, review up-to-date USD requirements, and explore the bilateral legal framework (Venezuela · U.S.) in one fast, bilingual portal.',
                )}
              </motion.p>

              {/* Global Instant Search */}
              <motion.div
                ref={searchRef}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.24 }}
                className="relative max-w-2xl"
              >
                <div className="glass-dark rounded-2xl p-2 flex items-center gap-2 focus-within:border-[#E5C65C]/60 transition shadow-2xl">
                  <Search className="h-5 w-5 text-[#E5C65C] ml-3 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onFocus={() => searchResults && setSearchOpen(true)}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t(
                      'Buscar trámite, requisito o duda (ej. pasaporte, apostilla, poder, fe de vida)...',
                      'Search service, requirement, or FAQ (e.g., passport, apostille, notary, proof of life)...',
                    )}
                    className="w-full bg-transparent text-white placeholder:text-slate-400 text-sm sm:text-base py-2.5 px-1 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => navigate(`/tramites?q=${encodeURIComponent(searchQuery)}`)}
                    className="px-4 py-2.5 rounded-xl bg-[#C9A227] hover:bg-[#E5C65C] text-[#061024] font-semibold text-sm transition shrink-0 cursor-pointer"
                  >
                    {t('Buscar', 'Search')}
                  </button>
                </div>

                {/* Live Search Dropdown */}
                <AnimatePresence>
                  {searchOpen && searchResults && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="absolute left-0 right-0 mt-2 rounded-2xl glass-dark-strong shadow-2xl overflow-hidden z-50 max-h-96 overflow-y-auto"
                    >
                      {searchResults.procedures?.length === 0 &&
                      searchResults.faqs?.length === 0 &&
                      searchResults.legal_bases?.length === 0 ? (
                        <div className="p-5 text-sm text-slate-300 text-center">
                          {t('No se encontraron resultados para tu búsqueda.', 'No results matched your search.')}
                        </div>
                      ) : (
                        <div className="divide-y divide-white/10">
                          {searchResults.procedures?.length > 0 && (
                            <div className="p-3">
                              <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#E5C65C]">
                                {t('Trámites y Servicios', 'Services & Procedures')}
                              </p>
                              {searchResults.procedures.map((p: any) => (
                                <Link
                                  key={p.id}
                                  to={`/tramites/${p.slug}`}
                                  onClick={() => setSearchOpen(false)}
                                  className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl hover:bg-white/10 transition"
                                >
                                  <div className="min-w-0">
                                    <p className="text-sm font-medium text-white truncate">
                                      {pickLang(p, 'title', lang)}
                                    </p>
                                    <p className="text-xs text-slate-400 truncate">
                                      {pickLang(p, 'short_description', lang)}
                                    </p>
                                  </div>
                                  <ArrowUpRight className="h-4 w-4 text-[#E5C65C] shrink-0" />
                                </Link>
                              ))}
                            </div>
                          )}
                          {searchResults.faqs?.length > 0 && (
                            <div className="p-3">
                              <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                                {t('Preguntas Frecuentes', 'FAQs')}
                              </p>
                              {searchResults.faqs.map((f: any) => (
                                <Link
                                  key={f.id}
                                  to={`/ayuda?q=${encodeURIComponent(searchQuery)}`}
                                  onClick={() => setSearchOpen(false)}
                                  className="block px-3 py-2 rounded-xl hover:bg-white/10 transition text-sm text-slate-200"
                                >
                                  {pickLang(f, 'question', lang)}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Primary CTAs */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.32 }}
                className="flex flex-wrap gap-3.5 pt-1"
              >
                <Link
                  to="/registro-consular"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#C9A227] via-[#E5C65C] to-[#C9A227] text-[#061024] font-bold text-sm shadow-[0_14px_32px_-8px_rgba(201,162,39,0.6)] hover:brightness-105 active:scale-[0.98] transition"
                >
                  <UserCheck className="h-4 w-4" />
                  {t('Iniciar Registro Consular (Gratis)', 'Start Consular Registration (Free)')}
                </Link>
                <Link
                  to="/citas"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full glass-dark text-white font-semibold text-sm hover:bg-white/15 transition"
                >
                  <Calendar className="h-4 w-4 text-[#E5C65C]" />
                  {t('Agendar o Gestionar Cita', 'Book or Manage Appointment')}
                </Link>
              </motion.div>
            </div>

            {/* Right Glassmorphic Washington D.C. Command Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.2 }}
              className="lg:col-span-5"
            >
              <div className="glass-dark-strong rounded-3xl p-6 sm:p-7 shadow-[0_32px_80px_-24px_rgba(0,0,0,0.65)] space-y-6">
                <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#E5C65C] font-semibold mb-1">
                      {t('Sede Central Única', 'Single Central Mission')}
                    </p>
                    <h2 className="text-2xl font-bold text-white">Washington, D.C.</h2>
                    <p className="text-xs text-slate-300 mt-1 flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#E5C65C]" />
                      1099 30th Street, NW, D.C. 20007
                    </p>
                  </div>
                  <div
                    className={cn(
                      'px-3 py-1.5 rounded-full text-xs font-semibold border flex items-center gap-1.5 shrink-0',
                      isOpenNow
                        ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                        : 'bg-slate-500/20 border-white/15 text-slate-200',
                    )}
                  >
                    <span
                      className={cn(
                        'h-2 w-2 rounded-full',
                        isOpenNow ? 'bg-emerald-400 animate-pulse' : 'bg-slate-400',
                      )}
                    />
                    {isOpenNow ? t('Abierta', 'Open') : t('Cerrada', 'Closed')}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-3.5">
                    <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#E5C65C]" />
                      {t('Hora sede (ET)', 'HQ Time (ET)')}
                    </p>
                    <p className="font-mono-code text-base font-semibold text-white mt-1 capitalize">
                      {dcTime || '—'}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-3.5">
                    <p className="text-[11px] text-slate-400">
                      {t('Cobertura nacional', 'Nationwide coverage')}
                    </p>
                    <p className="text-xl font-bold text-white mt-0.5">
                      {stats?.coverage_states ?? 50} <span className="text-xs font-normal text-slate-300">{t('estados + D.C.', 'states + D.C.')}</span>
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-3.5">
                    <p className="text-[11px] text-slate-400">
                      {t('Trámites activos', 'Active services')}
                    </p>
                    <p className="text-xl font-bold text-[#E5C65C] mt-0.5">
                      {stats?.active_procedures ?? 15}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-3.5">
                    <p className="text-[11px] text-slate-400">
                      {t('Bases legales', 'Legal framework')}
                    </p>
                    <p className="text-xl font-bold text-sky-300 mt-0.5">
                      {stats?.legal_bases ?? 12}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-amber-500/10 border border-amber-400/25 p-4 text-xs text-amber-100 leading-relaxed flex gap-3">
                  <Sparkles className="h-4 w-4 text-[#E5C65C] shrink-0 mt-0.5" />
                  <span>
                    {t(
                      'Todos los aranceles se expresan en USD (Money Order). Atención presencial con cita previa de lunes a viernes, 9:00 a.m. – 3:00 p.m. ET.',
                      'All fees are listed in USD (Money Order). In-person service by appointment, Monday to Friday, 9:00 a.m. – 3:00 p.m. ET.',
                    )}
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE GUIDED ASSISTANT */}
      <section className="relative -mt-10 z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-light rounded-3xl p-6 sm:p-8"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9A7A12]">
                <Compass className="h-3.5 w-3.5" />
                {t('Asistente Interactivo', 'Interactive Guide')}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                {t('¿Qué trámite necesitas realizar hoy?', 'What do you need to accomplish today?')}
              </h2>
            </div>
            <Link
              to="/tramites"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1B3B] hover:text-[#9A7A12] transition"
            >
              {t('Ver catálogo completo', 'View full directory')}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {assistantFlows.map((flow) => {
              const active = assistantChoice === flow.id;
              return (
                <button
                  key={flow.id}
                  type="button"
                  onClick={() => setAssistantChoice(active ? null : flow.id)}
                  className={cn(
                    'flex items-center gap-3 p-4 rounded-2xl border text-left transition-all cursor-pointer',
                    active
                      ? 'bg-[#0B1B3B] text-white border-[#0B1B3B] shadow-lg'
                      : 'bg-slate-50/80 hover:bg-white text-slate-800 border-slate-200 hover:border-[#C9A227]/60',
                  )}
                >
                  <div
                    className={cn(
                      'h-10 w-10 rounded-xl flex items-center justify-center shrink-0',
                      active ? 'bg-[#C9A227] text-[#061024]' : 'bg-[#0B1B3B]/8 text-[#0B1B3B]',
                    )}
                  >
                    <DynamicIcon name={flow.icon} className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-semibold leading-snug">{flow.label}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {selectedFlow && (
              <motion.div
                key={selectedFlow.id}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-5 p-5 rounded-2xl bg-gradient-to-r from-[#0B1B3B] to-[#132C60] text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1 max-w-2xl">
                    <h3 className="text-lg font-bold text-[#E5C65C]">{selectedFlow.resultTitle}</h3>
                    <p className="text-sm text-slate-200 leading-relaxed">{selectedFlow.resultDesc}</p>
                  </div>
                  <div className="flex flex-wrap gap-2.5 shrink-0">
                    {selectedFlow.actions.map((act) => (
                      <Link
                        key={act.to}
                        to={act.to}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#C9A227] text-[#061024] text-sm font-bold hover:bg-[#E5C65C] transition"
                      >
                        {act.label}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* BENTO GRID OF CATEGORIES (Driven by CMS) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A7A12]">
              {t('Servicios Consulares', 'Consular Services')}
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-1">
              {t('Módulos dinámicos por categoría', 'Dynamic service categories')}
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md">
            {t(
              'Cada trámite y lista de recaudos se actualiza en tiempo real desde nuestro panel consular en Washington, D.C.',
              'Every procedure and requirement checklist is managed live from our Washington, D.C. consular desk.',
            )}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat, idx) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
              className={cn(
                idx === 0 && 'sm:col-span-2 lg:col-span-2',
              )}
            >
              <Link
                to={`/tramites?category=${cat.slug}`}
                className={cn(
                  'group relative h-full flex flex-col justify-between p-7 rounded-3xl transition-all duration-300 border overflow-hidden',
                  idx === 0
                    ? 'bg-gradient-to-br from-[#071530] via-[#0E2452] to-[#081734] text-white border-[#C9A227]/30 shadow-[0_24px_60px_-22px_rgba(6,16,36,0.55)]'
                    : 'bg-white text-slate-900 border-slate-200/80 hover:border-[#C9A227]/60 hover:shadow-[0_24px_50px_-24px_rgba(6,16,36,0.2)]',
                )}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div
                      className="h-12 w-12 rounded-2xl flex items-center justify-center shadow-inner"
                      style={{
                        backgroundColor: idx === 0 ? 'rgba(201,162,39,0.2)' : `${cat.accent_color}18`,
                        color: idx === 0 ? '#E5C65C' : cat.accent_color,
                      }}
                    >
                      <DynamicIcon name={cat.icon} className="h-6 w-6" />
                    </div>
                    <span
                      className={cn(
                        'px-3 py-1 rounded-full text-xs font-semibold',
                        idx === 0 ? 'bg-white/10 text-[#E5C65C]' : 'bg-slate-100 text-slate-600',
                      )}
                    >
                      {cat.active_procedures_count ?? 0}{' '}
                      {t('trámites', 'services')}
                    </span>
                  </div>
                  <div>
                    <h3 className={cn('text-2xl font-bold', idx === 0 ? 'text-white' : 'text-slate-900')}>
                      {pickLang(cat, 'name', lang)}
                    </h3>
                    <p
                      className={cn(
                        'mt-2 text-sm leading-relaxed',
                        idx === 0 ? 'text-slate-300 max-w-xl' : 'text-slate-600',
                      )}
                    >
                      {pickLang(cat, 'description', lang)}
                    </p>
                  </div>
                </div>
                <div
                  className={cn(
                    'mt-6 inline-flex items-center gap-2 text-sm font-semibold transition-transform group-hover:translate-x-1',
                    idx === 0 ? 'text-[#E5C65C]' : 'text-[#0B1B3B]',
                  )}
                >
                  {t('Explorar módulo', 'Explore module')}
                  <ArrowRight className="h-4 w-4" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* COMMUNITY IN USA SPOTLIGHT */}
      <section className="bg-[#061024] text-white py-20 relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 ambient-mesh opacity-60" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E5C65C]">
                {t('Adaptado a la legislación de EE. UU.', 'Adapted to U.S. Legal Framework')}
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold leading-tight">
                {t(
                  'Información clave para la comunidad venezolana en Estados Unidos',
                  'Essential guidance for the Venezuelan community in the U.S.',
                )}
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                {t(
                  'Reunimos las normas venezolanas aplicables junto con los tratados internacionales y regulaciones federales estadounidenses que impactan tus trámites cotidianos.',
                  'We pair applicable Venezuelan statutes with international treaties and U.S. federal regulations impacting your everyday procedures.',
                )}
              </p>
              <Link
                to="/comunidad-usa"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white text-[#061024] font-bold text-sm hover:bg-[#E5C65C] transition"
              >
                {t('Ir al hub Comunidad EE. UU.', 'Open U.S. Community Hub')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
              <div className="glass-dark rounded-3xl p-6 space-y-3">
                <ShieldAlert className="h-7 w-7 text-rose-400" />
                <h3 className="text-lg font-bold text-white">
                  {t('Derechos Art. 36 Convención de Viena', 'Vienna Convention Art. 36 Rights')}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {t(
                    'Bajo 28 CFR § 50.5 y 8 CFR § 236.1(e), toda persona detenida en EE. UU. tiene derecho a solicitar notificación y acceso consular. Emergencias inmediatas: 911.',
                    'Under 28 CFR § 50.5 & 8 CFR § 236.1(e), detained nationals have the right to request consular notification and access. Immediate danger: 911.',
                  )}
                </p>
              </div>
              <div className="glass-dark rounded-3xl p-6 space-y-3">
                <FileCheck2 className="h-7 w-7 text-emerald-400" />
                <h3 className="text-lg font-bold text-white">
                  {t('Apostillas: Estatal vs. Federal', 'Apostilles: State vs. Federal')}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {t(
                    'Actas de EE. UU. → Secretary of State de cada estado. Documentos federales (FBI) → U.S. Office of Authentications. Actas VE → SAREN/SLAE en línea.',
                    'U.S. vital records → issuing state’s Secretary of State. Federal docs (FBI) → U.S. Office of Authentications. VE docs → SAREN/SLAE online.',
                  )}
                </p>
              </div>
              <div className="glass-dark rounded-3xl p-6 space-y-3 sm:col-span-2">
                <Scale className="h-7 w-7 text-[#E5C65C]" />
                <h3 className="text-lg font-bold text-white">
                  {t('Envíos USPS / FedEx / UPS · Notary Public · Aranceles en USD', 'USPS / FedEx / UPS · Notary Public · USD Fees')}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {t(
                    'Todos los flujos postales utilizan guías prepagadas con tracking estadounidense, certificaciones ante U.S. Notary Public cuando corresponde y pagos en USD mediante Money Order.',
                    'All mail-in workflows use prepaid U.S.-tracked labels, U.S. Notary Public live-appearance certifications where required, and USD Money Order payments.',
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED FAQS */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A7A12]">
            {t('Centro de Ayuda', 'Help Center')}
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-1">
            {t('Preguntas frecuentes esenciales', 'Essential frequently asked questions')}
          </h2>
        </div>

        <div className="space-y-3">
          {featuredFaqs.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div
                key={faq.id}
                className="rounded-2xl bg-white border border-slate-200/90 overflow-hidden shadow-sm transition"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition cursor-pointer"
                >
                  <span className="font-semibold text-slate-900 text-sm sm:text-base">
                    {pickLang(faq, 'question', lang)}
                  </span>
                  <ChevronDown
                    className={cn(
                      'h-5 w-5 text-[#9A7A12] shrink-0 transition-transform duration-200',
                      isOpen && 'rotate-180',
                    )}
                  />
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div
                        className="px-6 pb-5 pt-1 text-sm text-slate-600 prose prose-sm max-w-none border-t border-slate-100"
                        dangerouslySetInnerHTML={{ __html: pickLang(faq, 'answer', lang) }}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        <div className="text-center mt-8">
          <Link
            to="/ayuda"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B1B3B] hover:text-[#9A7A12] transition"
          >
            {t('Ver todas las preguntas frecuentes y ayuda de emergencia', 'View all FAQs and emergency help')}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};
