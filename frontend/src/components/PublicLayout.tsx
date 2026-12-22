import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Calendar,
  ChevronDown,
  Globe,
  Info,
  Lock,
  Mail,
  MapPin,
  Menu,
  Phone,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useBootstrap } from '../contexts/BootstrapContext';
import { useCitizenAuth } from '../contexts/CitizenAuthContext';
import { cn, pickLang } from '../lib/utils';

export const VenezuelaCrest: React.FC<{ className?: string }> = ({ className = 'h-9 w-9' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="crestGold" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
        <stop stopColor="#F3DC8A" />
        <stop offset="0.5" stopColor="#C9A227" />
        <stop offset="1" stopColor="#8E6C0B" />
      </linearGradient>
    </defs>
    <circle cx="32" cy="32" r="30" fill="#0B1B3B" stroke="url(#crestGold)" strokeWidth="2.5" />
    <path d="M10 38C18 32 46 32 54 38" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" />
    <path d="M11 43C19 37 45 37 53 43" stroke="#2563EB" strokeWidth="4" strokeLinecap="round" />
    <path d="M14 48C21 43 43 43 50 48" stroke="#DC2626" strokeWidth="3.5" strokeLinecap="round" />
    <g fill="#FFFFFF">
      <circle cx="19" cy="24" r="1.7" />
      <circle cx="22.5" cy="19.5" r="1.7" />
      <circle cx="27" cy="16.5" r="1.7" />
      <circle cx="32" cy="15.5" r="1.7" />
      <circle cx="37" cy="16.5" r="1.7" />
      <circle cx="41.5" cy="19.5" r="1.7" />
      <circle cx="45" cy="24" r="1.7" />
      <circle cx="32" cy="22.5" r="1.5" />
    </g>
  </svg>
);

export const PublicLayout: React.FC = () => {
  const { lang, setLang, t } = useLanguage();
  const { data } = useBootstrap();
  const { citizen } = useCitizenAuth();
  const location = useLocation();
  const [trustOpen, setTrustOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dismissedIds, setDismissedIds] = useState<number[]>([]);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  const mission = data?.settings?.mission_info;
  const disclaimer = data?.settings?.legal_disclaimer;
  const activeAlert = data?.announcements?.find((a) => !dismissedIds.includes(a.id));

  const navItems = [
    { to: '/tramites', label: t('Trámites', 'Services') },
    { to: '/registro-consular', label: t('Registro Consular', 'Consular Reg.') },
    { to: '/comunidad-usa', label: t('Comunidad EE. UU.', 'U.S. Community') },
    { to: '/ayuda', label: t('Ayuda y FAQ', 'Help & FAQ') },
  ];

  const isDarkHeroRoute = location.pathname === '/';

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FC] text-slate-900">
      {/* Official Trust Banner (USWDS-inspired) */}
      <div className="bg-[#040B1A] text-slate-300 border-b border-white/10 text-xs no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-[#E5C65C] shrink-0" />
            <span>
              {t(
                'Portal Oficial · Embajada de la República Bolivariana de Venezuela en EE. UU. (Washington, D.C.)',
                'Official Portal · Embassy of the Bolivarian Republic of Venezuela in the U.S. (Washington, D.C.)',
              )}
            </span>
            <button
              type="button"
              onClick={() => setTrustOpen((v) => !v)}
              className="inline-flex items-center gap-1 text-[#E5C65C] hover:text-white underline-offset-2 hover:underline font-medium ml-1 cursor-pointer"
            >
              {t('Cómo saberlo', 'How to know')}
              <ChevronDown className={cn('h-3 w-3 transition-transform', trustOpen && 'rotate-180')} />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-slate-400">
              1099 30th St NW, Washington, D.C. · ET
            </span>
            <div className="flex items-center bg-white/10 rounded-full p-0.5 border border-white/10">
              <button
                type="button"
                onClick={() => setLang('es')}
                className={cn(
                  'px-2 py-0.5 rounded-full text-[11px] font-semibold transition cursor-pointer',
                  lang === 'es' ? 'bg-[#C9A227] text-[#061024]' : 'text-slate-300 hover:text-white',
                )}
              >
                ES
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={cn(
                  'px-2 py-0.5 rounded-full text-[11px] font-semibold transition cursor-pointer',
                  lang === 'en' ? 'bg-[#C9A227] text-[#061024]' : 'text-slate-300 hover:text-white',
                )}
              >
                EN
              </button>
            </div>
          </div>
        </div>
        <AnimatePresence>
          {trustOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-white/10 bg-[#07132B]"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 grid sm:grid-cols-2 gap-4 text-xs text-slate-300">
                <div className="flex gap-3">
                  <Lock className="h-4 w-4 text-[#E5C65C] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white mb-0.5">
                      {t('Conexión cifrada y protección de datos', 'Encrypted connection & data protection')}
                    </p>
                    <p>
                      {t(
                        'Sus documentos del Registro Consular y datos de citas se transmiten de forma segura y se almacenan bajo acceso restringido exclusivo de la Sección Consular.',
                        'Your Consular Registration documents and appointment details are transmitted securely and stored under restricted access exclusively for the Consular Section.',
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Info className="h-4 w-4 text-sky-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white mb-0.5">
                      {t('Aviso de servicios y emergencias', 'Services & emergencies notice')}
                    </p>
                    <p>
                      {t(
                        'Para peligro inmediato en EE. UU., llame siempre al 911. Las apostillas y antecedentes penales se tramitan únicamente en línea en los portales oficiales.',
                        'For immediate danger in the U.S., always call 911. Apostilles and criminal records are processed exclusively online via official portals.',
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Dynamic CMS Announcement Banner */}
      <AnimatePresence>
        {activeAlert && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className={cn(
              'no-print text-xs sm:text-sm border-b',
              activeAlert.type === 'urgent'
                ? 'bg-rose-950 text-rose-100 border-rose-800/60'
                : activeAlert.type === 'warning'
                  ? 'bg-amber-950/90 text-amber-100 border-amber-700/50'
                  : 'bg-[#0C2047] text-sky-100 border-sky-800/40',
            )}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                {activeAlert.type === 'urgent' || activeAlert.type === 'warning' ? (
                  <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" />
                ) : (
                  <Info className="h-4 w-4 shrink-0 text-sky-300" />
                )}
                <p className="truncate">
                  <strong className="font-semibold">{pickLang(activeAlert, 'title', lang)}:</strong>{' '}
                  <span className="opacity-90">{pickLang(activeAlert, 'body', lang)}</span>
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {activeAlert.link_url && (
                  <Link
                    to={activeAlert.link_url}
                    className="font-semibold text-[#E5C65C] hover:text-white underline underline-offset-2 whitespace-nowrap"
                  >
                    {pickLang(activeAlert, 'link_label', lang) || t('Ver más', 'Learn more')}
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => setDismissedIds((ids) => [...ids, activeAlert.id])}
                  className="opacity-70 hover:opacity-100 cursor-pointer"
                  aria-label="Close announcement"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sticky Glassmorphic Navigation Header */}
      <header
        className={cn(
          'sticky top-0 z-40 transition-all duration-300 no-print',
          scrolled || !isDarkHeroRoute
            ? 'bg-[#061024]/88 backdrop-blur-xl border-b border-white/12 shadow-[0_10px_40px_-15px_rgba(4,11,26,0.65)]'
            : 'bg-[#061024]/60 backdrop-blur-md border-b border-white/10',
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4 py-3">
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <VenezuelaCrest className="h-10 w-10 transition-transform duration-300 group-hover:scale-105" />
            <div className="leading-tight">
              <div className="font-display text-white text-base sm:text-lg font-semibold tracking-tight">
                {t('Embajada de Venezuela', 'Embassy of Venezuela')}
              </div>
              <div className="text-[11px] uppercase tracking-[0.18em] text-[#E5C65C] font-medium">
                {t('Estados Unidos · Washington, D.C.', 'United States · Washington, D.C.')}
              </div>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'px-3.5 py-2 rounded-full text-sm font-medium transition-all',
                    isActive
                      ? 'bg-white/15 text-white border border-white/20'
                      : 'text-slate-200 hover:text-white hover:bg-white/10 border border-transparent',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden sm:flex items-center gap-2.5">
            <Link
              to="/mi-cuenta"
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full text-sm font-semibold bg-white/10 text-white border border-white/15 hover:bg-white/15 transition"
            >
              <UserCheck className="h-4 w-4 text-[#E5C65C]" />
              {citizen ? (
                <span className="flex items-center gap-1.5">
                  <span className="max-w-[110px] truncate">{citizen.first_names || citizen.name}</span>
                  <span
                    className={cn(
                      'h-2 w-2 rounded-full',
                      citizen.email_verified ? 'bg-emerald-400' : 'bg-amber-400',
                    )}
                    title={citizen.email_verified ? 'OTP Verified' : 'Pending OTP'}
                  />
                </span>
              ) : (
                t('Mi Cuenta', 'My Account')
              )}
            </Link>
            <Link
              to="/citas"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold bg-gradient-to-r from-[#C9A227] via-[#E5C65C] to-[#C9A227] text-[#061024] shadow-[0_8px_24px_-6px_rgba(201,162,39,0.55)] hover:brightness-105 active:scale-[0.98] transition"
            >
              <Calendar className="h-4 w-4" />
              {t('Agendar Cita', 'Book Appointment')}
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-xl text-white bg-white/10 border border-white/15 cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="lg:hidden overflow-hidden border-t border-white/10 bg-[#061024]/95 backdrop-blur-2xl"
            >
              <div className="px-4 py-4 space-y-2">
                {navItems.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="block px-4 py-2.5 rounded-xl text-slate-100 hover:bg-white/10 font-medium"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  to="/mi-cuenta"
                  className="flex items-center justify-center gap-2 mt-3 px-4 py-3 rounded-xl font-semibold bg-white/10 text-white border border-white/15"
                >
                  <UserCheck className="h-4 w-4 text-[#E5C65C]" />
                  {citizen ? (citizen.first_names || citizen.name) : t('Mi Cuenta / Acceso OTP', 'My Account / OTP Login')}
                </Link>
                <Link
                  to="/citas"
                  className="flex items-center justify-center gap-2 mt-2 px-4 py-3 rounded-xl font-semibold bg-[#C9A227] text-[#061024]"
                >
                  <Calendar className="h-4 w-4" />
                  {t('Agendar Cita', 'Book Appointment')}
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Diplomatic Footer */}
      <footer className="bg-[#050C1B] text-slate-300 border-t border-white/10 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <VenezuelaCrest className="h-10 w-10" />
              <div>
                <p className="font-display text-white font-semibold text-base leading-tight">
                  {t('Embajada de Venezuela', 'Embassy of Venezuela')}
                </p>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#E5C65C]">
                  {t('Sección Consular · EE. UU.', 'Consular Section · U.S.A.')}
                </p>
              </div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              {mission
                ? pickLang(mission, 'jurisdiction', lang)
                : t(
                    'Cobertura nacional: los 50 estados de EE. UU., Washington D.C. y territorios.',
                    'Nationwide coverage: all 50 U.S. states, Washington D.C., and territories.',
                  )}
            </p>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4 font-sans">
              {t('Servicios Consulares', 'Consular Services')}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/registro-consular" className="hover:text-[#E5C65C] transition">{t('Registro Consular Único (RCU)', 'Single Consular Registration (RCU)')}</Link></li>
              <li><Link to="/citas" className="hover:text-[#E5C65C] transition">{t('Sistema de Citas', 'Appointment Scheduler')}</Link></li>
              <li><Link to="/tramites" className="hover:text-[#E5C65C] transition">{t('Catálogo Completo de Trámites', 'Full Services Directory')}</Link></li>
              <li><Link to="/tramites/apostilla-y-antecedentes-externos" className="hover:text-[#E5C65C] transition">{t('Apostillas y Antecedentes', 'Apostilles & Criminal Records')}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4 font-sans">
              {t('Comunidad y Marco Legal', 'Community & Legal')}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/comunidad-usa" className="hover:text-[#E5C65C] transition">{t('Guía Comunidad en EE. UU.', 'U.S. Community Guide')}</Link></li>
              <li><Link to="/ayuda" className="hover:text-[#E5C65C] transition">{t('Centro de Ayuda y FAQ', 'Help Center & FAQ')}</Link></li>
              <li><Link to="/comunidad-usa#marco-legal" className="hover:text-[#E5C65C] transition">{t('Bases Legales (VE / EE. UU.)', 'Legal Framework (VE / U.S.)')}</Link></li>
              <li><Link to="/ayuda#emergencias" className="hover:text-rose-300 transition text-rose-400">{t('Emergencias Consulares (911 / Viena)', 'Consular Emergencies (911 / Vienna)')}</Link></li>
            </ul>
          </div>

          <div className="space-y-3 text-sm">
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4 font-sans">
              {t('Sede Central', 'Headquarters')}
            </h3>
            <p className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-[#E5C65C] shrink-0 mt-0.5" />
              <span>{mission?.address ?? '1099 30th Street, NW, Washington, D.C. 20007'}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-[#E5C65C] shrink-0" />
              <span>{mission?.phone ?? '+1 (202) 342-2214'}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-[#E5C65C] shrink-0" />
              <span className="truncate">{mission?.email ?? 'consular@embajadavenezuela-us.org'}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Globe className="h-4 w-4 text-[#E5C65C] shrink-0" />
              <span>{t('Moneda oficial: USD (Money Order)', 'Official currency: USD (Money Order)')}</span>
            </p>
          </div>
        </div>

        {/* Legal disclaimer + bottom bar */}
        <div className="border-t border-white/10 bg-[#030712]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-3">
            {disclaimer && (
              <p className="text-xs text-slate-400 leading-relaxed max-w-5xl">
                {pickLang(disclaimer, 'text', lang)}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/5 text-xs text-slate-500">
              <span>
                © {new Date().getFullYear()} {t('Embajada de la República Bolivariana de Venezuela en los Estados Unidos de América', 'Embassy of the Bolivarian Republic of Venezuela in the United States of America')}.
              </span>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 text-slate-400 hover:text-[#E5C65C] transition"
              >
                <Lock className="h-3 w-3" />
                {t('Panel CMS Consular', 'Consular CMS Admin')}
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
