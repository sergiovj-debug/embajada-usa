import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  DollarSign,
  ExternalLink,
  FileText,
  Mail,
  Scale,
  UserCheck,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { apiRequest } from '../lib/api';
import { cn, formatFee, pickLang } from '../lib/utils';
import type { Procedure } from '../types';
import { DynamicIcon } from '../components/DynamicIcon';

export const ProcedureDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { lang, t } = useLanguage();
  const [procedure, setProcedure] = useState<Procedure | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [checkedReqs, setCheckedReqs] = useState<Record<number, boolean>>({});
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(false);
    setCheckedReqs({});
    apiRequest<{ data: Procedure }>(`/procedures/${slug}`)
      .then((res) => setProcedure(res.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 space-y-6">
        <div className="h-10 w-2/3 bg-slate-200 rounded-xl animate-pulse" />
        <div className="h-44 bg-slate-200 rounded-3xl animate-pulse" />
      </div>
    );
  }

  if (error || !procedure) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="text-3xl font-bold text-slate-900">
          {t('Trámite no disponible', 'Service unavailable')}
        </h1>
        <p className="text-slate-600">
          {t(
            'Este trámite no existe o se encuentra desactivado temporalmente por la Sección Consular.',
            'This service does not exist or is temporarily disabled by the Consular Section.',
          )}
        </p>
        <Link
          to="/tramites"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B1B3B] text-white text-sm font-semibold"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('Volver a trámites', 'Back to services')}
        </Link>
      </div>
    );
  }

  const reqs = procedure.active_requirements ?? [];
  const legalBases = procedure.legal_bases ?? [];
  const faqs = procedure.active_faqs ?? [];
  const checkedCount = reqs.filter((_, i) => checkedReqs[i]).length;

  const deliveryLabel = {
    in_person: t('Presencial (Washington, D.C.)', 'In person (Washington, D.C.)'),
    mail: t('Correo postal (USPS/FedEx/UPS)', 'Mail-in (USPS/FedEx/UPS)'),
    online: t('100% En línea', '100% Online'),
    hybrid: t('Híbrido (Presencial / Correo)', 'Hybrid (In person / Mail)'),
  }[procedure.delivery_method];

  return (
    <div>
      {/* GOV.UK Start-Page Style Dark Hero */}
      <section className="ambient-mesh text-white py-12 lg:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <Link to="/" className="hover:text-white">{t('Inicio', 'Home')}</Link>
            <span>/</span>
            <Link to="/tramites" className="hover:text-white">{t('Trámites', 'Services')}</Link>
            <span>/</span>
            <Link
              to={`/tramites?category=${procedure.category?.slug}`}
              className="text-[#E5C65C] hover:underline"
            >
              {pickLang(procedure.category, 'name', lang)}
            </Link>
          </div>

          <div className="flex items-start gap-4">
            <div className="h-14 w-14 rounded-2xl glass-dark flex items-center justify-center shrink-0 text-[#E5C65C]">
              <DynamicIcon name={procedure.icon} className="h-7 w-7" />
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
                {pickLang(procedure, 'title', lang)}
              </h1>
              <p className="text-slate-300 text-base sm:text-lg max-w-3xl">
                {pickLang(procedure, 'short_description', lang)}
              </p>
            </div>
          </div>

          {/* Executive Facts Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
            <div className="glass-dark rounded-2xl p-4">
              <p className="text-[11px] text-slate-400 flex items-center gap-1.5 uppercase tracking-wider">
                <DollarSign className="h-3.5 w-3.5 text-[#E5C65C]" />
                {t('Arancel (USD)', 'Fee (USD)')}
              </p>
              <p className="text-lg font-bold text-white mt-1">
                {formatFee(procedure.is_free, procedure.fee_usd, lang)}
              </p>
            </div>
            <div className="glass-dark rounded-2xl p-4">
              <p className="text-[11px] text-slate-400 flex items-center gap-1.5 uppercase tracking-wider">
                <Clock className="h-3.5 w-3.5 text-[#E5C65C]" />
                {t('Tiempo estimado', 'Estimated time')}
              </p>
              <p className="text-sm font-semibold text-white mt-1.5 leading-snug">
                {pickLang(procedure, 'processing_time', lang)}
              </p>
            </div>
            <div className="glass-dark rounded-2xl p-4">
              <p className="text-[11px] text-slate-400 flex items-center gap-1.5 uppercase tracking-wider">
                <Mail className="h-3.5 w-3.5 text-[#E5C65C]" />
                {t('Modalidad', 'Delivery')}
              </p>
              <p className="text-sm font-semibold text-white mt-1.5 leading-snug">{deliveryLabel}</p>
            </div>
            <div className="glass-dark rounded-2xl p-4">
              <p className="text-[11px] text-slate-400 flex items-center gap-1.5 uppercase tracking-wider">
                <UserCheck className="h-3.5 w-3.5 text-[#E5C65C]" />
                {t('Requisitos previos', 'Prerequisites')}
              </p>
              <p className="text-sm font-semibold text-white mt-1.5 leading-snug">
                {procedure.requires_consular_registration
                  ? t('Requiere RCU', 'RCU required')
                  : t('Sin RCU previo', 'No prior RCU')}
                {' · '}
                {procedure.requires_appointment
                  ? t('Con cita', 'By appt.')
                  : t('Sin cita', 'No appt.')}
              </p>
            </div>
          </div>

          {/* Primary Action CTAs */}
          <div className="flex flex-wrap gap-3 pt-2">
            {procedure.internal_route && (
              <Link
                to={procedure.internal_route}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#C9A227] via-[#E5C65C] to-[#C9A227] text-[#061024] font-bold text-sm shadow-xl hover:brightness-105 transition"
              >
                {t('Iniciar trámite ahora', 'Start procedure now')}
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
            {procedure.requires_appointment && (
              <Link
                to={`/citas?procedure=${procedure.slug}`}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#C9A227] via-[#E5C65C] to-[#C9A227] text-[#061024] font-bold text-sm shadow-xl hover:brightness-105 transition"
              >
                <Calendar className="h-4 w-4" />
                {t('Agendar cita para este trámite', 'Book appointment for this service')}
              </Link>
            )}
            {procedure.external_url && (
              <a
                href={procedure.external_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full glass-dark text-white font-semibold text-sm hover:bg-white/15 transition"
              >
                <ExternalLink className="h-4 w-4 text-[#E5C65C]" />
                {pickLang(procedure, 'external_label', lang) || t('Ir al portal oficial', 'Go to official portal')}
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        {pickLang(procedure, 'important_notes', lang) && (
          <div className="rounded-2xl bg-amber-50 border border-amber-300/80 p-5 flex gap-3.5">
            <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div
              className="prose prose-sm prose-amber max-w-none text-amber-950"
              dangerouslySetInnerHTML={{ __html: pickLang(procedure, 'important_notes', lang) }}
            />
          </div>
        )}

        {/* Full Description (CMS HTML) */}
        <article className="bg-white rounded-3xl p-7 sm:p-9 border border-slate-200/80 shadow-sm">
          <div
            className="prose prose-slate max-w-none prose-headings:font-display prose-a:text-[#0B1B3B]"
            dangerouslySetInnerHTML={{ __html: pickLang(procedure, 'full_content', lang) }}
          />
          {pickLang(procedure, 'fee_notes', lang) && (
            <div className="mt-6 pt-5 border-t border-slate-100 text-sm text-slate-600">
              <strong className="text-slate-900">{t('Detalle de aranceles:', 'Fee notes:')}</strong>{' '}
              {pickLang(procedure, 'fee_notes', lang)}
            </div>
          )}
        </article>

        {/* Interactive Requirements Checklist */}
        {reqs.length > 0 && (
          <section className="bg-white rounded-3xl p-7 sm:p-9 border border-slate-200/80 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2.5">
                  <FileText className="h-6 w-6 text-[#C9A227]" />
                  {t('Lista interactiva de recaudos', 'Interactive Document Checklist')}
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  {t(
                    'Marque cada documento a medida que lo prepara antes de iniciar o agendar su cita.',
                    'Check off each item as you prepare your file before applying or booking.',
                  )}
                </p>
              </div>
              <span className="px-3.5 py-1.5 rounded-full bg-slate-100 text-sm font-semibold text-slate-700">
                {checkedCount} / {reqs.length} {t('listos', 'ready')}
              </span>
            </div>

            <div className="space-y-2.5">
              {reqs.map((req, idx) => {
                const checked = Boolean(checkedReqs[idx]);
                return (
                  <label
                    key={req.id ?? idx}
                    className={cn(
                      'flex items-start gap-3.5 p-4 rounded-2xl border transition cursor-pointer',
                      checked
                        ? 'bg-emerald-50/70 border-emerald-300'
                        : 'bg-slate-50/60 border-slate-200 hover:border-[#C9A227]/60',
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setCheckedReqs((prev) => ({ ...prev, [idx]: !prev[idx] }))
                      }
                      className="mt-1 h-4 w-4 accent-emerald-600 rounded"
                    />
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            'font-semibold text-sm',
                            checked ? 'text-emerald-900 line-through' : 'text-slate-900',
                          )}
                        >
                          {pickLang(req, 'title', lang)}
                        </span>
                        {req.is_mandatory ? (
                          <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-bold uppercase">
                            {t('Obligatorio', 'Required')}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold uppercase">
                            {pickLang(req, 'condition_label', lang) || t('Condicional', 'Conditional')}
                          </span>
                        )}
                        {req.accepted_formats && (
                          <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-mono-code">
                            {req.accepted_formats}
                          </span>
                        )}
                      </div>
                      {pickLang(req, 'description', lang) && (
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {pickLang(req, 'description', lang)}
                        </p>
                      )}
                    </div>
                    {checked && <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />}
                  </label>
                );
              })}
            </div>
          </section>
        )}

        {/* Legal Bases */}
        {legalBases.length > 0 && (
          <section className="bg-white rounded-3xl p-7 sm:p-9 border border-slate-200/80 shadow-sm space-y-4">
            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2.5">
              <Scale className="h-6 w-6 text-[#C9A227]" />
              {t('Base Legal Aplicable', 'Applicable Legal Framework')}
            </h2>
            <div className="grid sm:grid-cols-2 gap-3.5">
              {legalBases.map((lb) => (
                <div
                  key={lb.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        'px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider',
                        lb.jurisdiction === 'usa'
                          ? 'bg-blue-100 text-blue-800'
                          : lb.jurisdiction === 'international'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-amber-100 text-amber-800',
                      )}
                    >
                      {lb.jurisdiction === 'usa'
                        ? 'EE. UU.'
                        : lb.jurisdiction === 'international'
                          ? t('Internacional', 'International')
                          : 'Venezuela'}
                    </span>
                    <span className="text-[11px] font-mono-code text-slate-400">{lb.code}</span>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 font-sans">
                    {pickLang(lb, 'title', lang)}
                  </h3>
                  {pickLang(lb, 'citation', lang) && (
                    <p className="text-[11px] font-medium text-[#9A7A12]">
                      {pickLang(lb, 'citation', lang)}
                    </p>
                  )}
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {pickLang(lb, 'summary', lang)}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Procedure-Specific FAQs */}
        {faqs.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-2xl font-bold text-slate-900">
              {t('Preguntas frecuentes de este trámite', 'Frequently asked questions for this service')}
            </h2>
            <div className="space-y-2.5">
              {faqs.map((faq) => {
                const open = openFaq === faq.id;
                return (
                  <div key={faq.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : faq.id)}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 cursor-pointer"
                    >
                      <span className="font-semibold text-slate-900 text-sm">
                        {pickLang(faq, 'question', lang)}
                      </span>
                      <ChevronDown className={cn('h-4 w-4 text-[#9A7A12] transition-transform', open && 'rotate-180')} />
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
                            className="px-5 pb-4 pt-1 text-sm text-slate-600 prose prose-sm max-w-none border-t border-slate-100"
                            dangerouslySetInnerHTML={{ __html: pickLang(faq, 'answer', lang) }}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
