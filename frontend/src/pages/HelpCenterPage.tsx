import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ExternalLink, Phone, Search, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { apiRequest } from '../lib/api';
import { cn, pickLang } from '../lib/utils';
import type { Faq } from '../types';

export const HelpCenterPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const [searchParams] = useSearchParams();
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [cat, setCat] = useState('');
  const [openId, setOpenId] = useState<number | null>(null);

  useEffect(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (cat) params.set('category_slug', cat);
    apiRequest<{ data: Faq[] }>(`/faqs?${params.toString()}`)
      .then((res) => setFaqs(res.data))
      .catch(() => setFaqs([]));
  }, [query, cat]);

  const categories = [
    { slug: '', label: t('Todas', 'All') },
    { slug: 'registro-consular', label: t('Registro Consular', 'Consular Reg.') },
    { slug: 'pasaportes', label: t('Pasaportes', 'Passports') },
    { slug: 'tramites-externos', label: t('Apostillas y Externos', 'Apostilles & External') },
    { slug: 'registro-civil', label: t('Registro Civil', 'Civil Registry') },
    { slug: 'notaria-y-poderes', label: t('Notaría y Poderes', 'Notary & Powers') },
    { slug: 'citas', label: t('Citas', 'Appointments') },
    { slug: 'emergencias', label: t('Emergencias', 'Emergencies') },
  ];

  const agencies = [
    {
      name: t('Sección Consular (Washington, D.C.)', 'Consular Section (Washington, D.C.)'),
      tasks: t('Registro Consular, captura biométrica SAIME, actas consulares, poderes, autorizaciones de viaje, fe de vida, salvoconducto.', 'Consular Registration, SAIME biometrics, civil registry, powers of attorney, minor travel consent, proof of life, emergency travel docs.'),
      to: '/tramites',
      internal: true,
    },
    {
      name: 'SAIME',
      tasks: t('Solicitud y pago inicial de pasaporte biométrico.', 'Initial online application and fee for biometric passports.'),
      to: 'https://www.saime.gob.ve/',
      internal: false,
    },
    {
      name: 'SAREN / SLAE (MPPRE)',
      tasks: t('Apostilla electrónica de documentos públicos venezolanos (100% en línea).', 'Electronic apostille of Venezuelan public records (100% online).'),
      to: 'https://tramites.saren.gob.ve/',
      internal: false,
    },
    {
      name: 'MPPRIJP / GTU',
      tasks: t('Antecedentes penales venezolanos (MPPRIJP) y títulos universitarios (GTU).', 'Venezuelan criminal records (MPPRIJP) and university degrees (GTU).'),
      to: 'https://cancilleriadigital.mppre.gob.ve/',
      internal: false,
    },
    {
      name: 'U.S. Secretary of State / Office of Authentications',
      tasks: t('Apostilla de documentos emitidos en EE. UU. (estatales vs. federales FBI).', 'Apostilles for U.S.-issued documents (state records vs. federal FBI checks).'),
      to: 'https://travel.state.gov/content/travel/en/replace-certify-docs/authenticate-your-document/office-of-authentications.html',
      internal: false,
    },
  ];

  return (
    <div>
      <section className="ambient-mesh text-white py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E5C65C]">
            {t('Centro de Ayuda', 'Help Center')}
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold">
            {t('Preguntas Frecuentes y Orientación', 'FAQs & Official Guidance')}
          </h1>
          <div className="max-w-2xl glass-dark rounded-2xl p-1.5 flex items-center gap-2">
            <Search className="h-5 w-5 text-[#E5C65C] ml-3 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('Escriba su duda (ej. dinero, menor, apostilla, tiempo de espera)...', 'Type your question (e.g., fee, minor, apostille, wait time)...')}
              className="w-full bg-transparent text-white placeholder:text-slate-400 text-sm py-2.5 px-1 outline-none"
            />
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {/* Emergencies Callout */}
        <section
          id="emergencias"
          className="rounded-3xl bg-gradient-to-br from-rose-950 via-[#2a0a16] to-[#0B1B3B] text-white p-7 sm:p-8 border border-rose-500/30 shadow-xl"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-rose-300 text-xs font-bold uppercase tracking-wider">
                <ShieldAlert className="h-4 w-4" />
                {t('Emergencias Consulares Reales', 'True Consular Emergencies')}
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold">
                {t('Peligro inmediato en EE. UU.: llame al 911', 'Immediate danger in the U.S.: call 911')}
              </h2>
              <p className="text-sm text-rose-100/90 leading-relaxed">
                {t(
                  'Los trámites regulares de pasaporte, poderes o constancias NO constituyen emergencias. La protección consular aplica para personas privadas de libertad (Art. 36 Convención de Viena · 28 CFR § 50.5), riesgo vital o repatriación de restos/cenizas.',
                  'Routine passport, power of attorney, or certificate requests are NOT emergencies. Consular protection covers detained nationals (Vienna Convention Art. 36 · 28 CFR § 50.5), life-threatening events, or repatriation of remains/ashes.',
                )}
              </p>
            </div>
            <div className="shrink-0 space-y-2 text-center bg-white/10 border border-white/15 rounded-2xl p-5 backdrop-blur">
              <Phone className="h-6 w-6 text-rose-300 mx-auto" />
              <p className="text-[11px] uppercase tracking-wider text-rose-200">{t('Emergencia EE. UU.', 'U.S. Emergency')}</p>
              <p className="text-3xl font-bold font-mono-code">911</p>
            </div>
          </div>
        </section>

        {/* Where do I do this? */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">
            {t('¿Dónde se realiza cada trámite?', 'Where is each procedure handled?')}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {agencies.map((ag) => (
              <div key={ag.name} className="bg-white rounded-2xl p-5 border border-slate-200 flex flex-col justify-between gap-4">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm font-sans">{ag.name}</h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{ag.tasks}</p>
                </div>
                {ag.internal ? (
                  <Link to={ag.to} className="text-xs font-semibold text-[#9A7A12] hover:underline">
                    {t('Ver trámites de la Embajada →', 'Browse Embassy services →')}
                  </Link>
                ) : (
                  <a
                    href={ag.to}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B1B3B] hover:text-[#9A7A12]"
                  >
                    {t('Ir al sitio oficial', 'Open official site')}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Filterable FAQs */}
        <section className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => setCat(c.slug)}
                className={cn(
                  'px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer',
                  cat === c.slug
                    ? 'bg-[#0B1B3B] text-white border-[#0B1B3B]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#C9A227]',
                )}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            {faqs.length === 0 ? (
              <div className="p-10 text-center bg-white rounded-2xl border border-slate-200 text-slate-500 text-sm">
                {t('No encontramos preguntas con ese filtro.', 'No FAQs matched your filter.')}
              </div>
            ) : (
              faqs.map((faq) => {
                const open = openId === faq.id;
                return (
                  <div key={faq.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenId(open ? null : faq.id)}
                      className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 cursor-pointer"
                    >
                      <span className="font-semibold text-slate-900 text-sm sm:text-base">
                        {pickLang(faq, 'question', lang)}
                      </span>
                      <ChevronDown className={cn('h-4 w-4 text-[#9A7A12] shrink-0 transition-transform', open && 'rotate-180')} />
                    </button>
                    <AnimatePresence>
                      {open && (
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
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
