import React, { useEffect, useState } from 'react';
import { ExternalLink, FileCheck2, MapPin, Mail, Scale, ShieldCheck, Truck } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useBootstrap } from '../contexts/BootstrapContext';
import { apiRequest } from '../lib/api';
import { cn, pickLang } from '../lib/utils';
import type { LegalBasis } from '../types';

export const CommunityUsaPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { data: bootstrap } = useBootstrap();
  const [legalBases, setLegalBases] = useState<LegalBasis[]>([]);
  const [jurisdiction, setJurisdiction] = useState<'all' | 'venezuela' | 'usa' | 'international'>('all');

  useEffect(() => {
    const q = jurisdiction === 'all' ? '' : `?jurisdiction=${jurisdiction}`;
    apiRequest<{ data: LegalBasis[] }>(`/legal-bases${q}`)
      .then((res) => setLegalBases(res.data))
      .catch(() => setLegalBases([]));
  }, [jurisdiction]);

  const mission = bootstrap?.settings?.mission_info;

  return (
    <div>
      <section className="ambient-mesh text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E5C65C]">
            {t('Comunidad Venezolana en EE. UU.', 'Venezuelan Community in the U.S.')}
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold">
            {t('Guía Legal y Operativa para Residentes en EE. UU.', 'Legal & Operational Guide for U.S. Residents')}
          </h1>
          <p className="text-slate-300 max-w-3xl text-sm sm:text-base">
            {t(
              'Todo lo que necesita saber sobre apostillas estatales vs. federales, envíos postales seguros, notarizaciones locales, derechos consulares bajo la Convención de Viena y el marco legal bilateral.',
              'Everything you need to know about state vs. federal apostilles, secure mail-in shipping, local notarizations, consular rights under the Vienna Convention, and the bilateral legal framework.',
            )}
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        {/* Washington DC HQ Card */}
        <section className="glass-light rounded-3xl p-7 sm:p-9 grid md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#9A7A12]">
              <MapPin className="h-4 w-4" />
              {t('Sede Central Única · Circunscripción Nacional', 'Single Central Mission · Nationwide Jurisdiction')}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {mission?.address ?? '1099 30th Street, NW, Washington, D.C. 20007'}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {mission ? pickLang(mission, 'jurisdiction', lang) : ''}
            </p>
            <p className="text-sm text-slate-700 font-medium">
              {mission ? pickLang(mission, 'hours', lang) : ''}
            </p>
          </div>
          <div className="grid gap-3 text-sm">
            <div className="rounded-2xl bg-[#0B1B3B] text-white p-5 space-y-1.5">
              <div className="flex items-center gap-2 text-[#E5C65C] font-semibold">
                <Truck className="h-4 w-4" />
                {t('Envíos Postales Seguros en EE. UU.', 'Secure U.S. Mail-In Shipping')}
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {mission ? pickLang(mission, 'mailing_carrier', lang) : ''}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-100 border border-slate-200 p-5 space-y-1.5">
              <div className="flex items-center gap-2 text-[#0B1B3B] font-semibold">
                <Mail className="h-4 w-4" />
                {t('Métodos de Pago Aceptados (USD)', 'Accepted Payment Methods (USD)')}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {mission ? pickLang(mission, 'accepted_payments', lang) : ''}
              </p>
            </div>
          </div>
        </section>

        {/* Apostille Pathway Guide */}
        <section className="space-y-5">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2.5">
            <FileCheck2 className="h-7 w-7 text-[#C9A227]" />
            {t('Guía Rápida de Apostillas (Doble Vía EE. UU. / VE)', 'Quick Apostille Guide (U.S. / VE Dual Track)')}
          </h2>
          <div className="grid md:grid-cols-3 gap-5">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-2.5">
              <span className="px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold">
                {t('Estatal (EE. UU.)', 'State (U.S.)')}
              </span>
              <h3 className="text-lg font-bold text-slate-900">Secretary of State</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t(
                  'Actas de nacimiento (Long Form), matrimonio, defunción, divorcio y documentos firmados ante Notary Public local se apostillan ante el Secretary of State del estado emisor.',
                  'Long Form birth certificates, marriage/death/divorce records, and local Notary Public certifications are apostilled by the issuing state’s Secretary of State.',
                )}
              </p>
            </div>
            <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-2.5">
              <span className="px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-bold">
                {t('Federal (EE. UU.)', 'Federal (U.S.)')}
              </span>
              <h3 className="text-lg font-bold text-slate-900">U.S. Office of Authentications</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t(
                  'Antecedentes penales del FBI (Identity History Summary), certificados federales y documentos consulares estadounidenses se apostillan ante el U.S. Department of State.',
                  'FBI Identity History Summaries and federal agency records are apostilled by the U.S. Department of State Office of Authentications.',
                )}
              </p>
            </div>
            <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-2.5">
              <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                {t('Venezuela (En línea)', 'Venezuela (Online)')}
              </span>
              <h3 className="text-lg font-bold text-slate-900">SAREN / SLAE / GTU</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t(
                  'Las actas venezolanas, poderes, títulos universitarios y antecedentes penales se legalizan y apostillan 100% digitalmente a través de los portales oficiales en Venezuela.',
                  'Venezuelan civil records, powers, degrees, and criminal records are legalized and apostilled 100% online through official Venezuelan portals.',
                )}
              </p>
            </div>
          </div>
        </section>

        {/* Full Legal Framework Explorer */}
        <section id="marco-legal" className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A7A12] flex items-center gap-1.5">
                <Scale className="h-3.5 w-3.5" />
                {t('Transparencia Normativa', 'Regulatory Transparency')}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                {t('Explorador de Bases Legales (VE · EE. UU. · Internacional)', 'Legal Framework Explorer (VE · U.S. · International)')}
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {([
                ['all', t('Todas', 'All')],
                ['venezuela', 'Venezuela'],
                ['usa', t('Estados Unidos', 'United States')],
                ['international', t('Internacional', 'International')],
              ] as const).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setJurisdiction(val)}
                  className={cn(
                    'px-4 py-2 rounded-full text-xs font-semibold border transition cursor-pointer',
                    jurisdiction === val
                      ? 'bg-[#0B1B3B] text-white border-[#0B1B3B]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-[#C9A227]',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {legalBases.map((lb) => (
              <div key={lb.id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      'px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase',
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
                  <span className="text-xs font-mono-code text-slate-400">{lb.code}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-sans">
                  {pickLang(lb, 'title', lang)}
                </h3>
                {pickLang(lb, 'citation', lang) && (
                  <p className="text-xs font-semibold text-[#9A7A12]">
                    {pickLang(lb, 'citation', lang)}
                  </p>
                )}
                <p className="text-sm text-slate-600 leading-relaxed">
                  {pickLang(lb, 'summary', lang)}
                </p>
                {lb.official_url && (
                  <a
                    href={lb.official_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1B3B] hover:text-[#9A7A12] pt-1"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {t('Consultar fuente oficial', 'Consult official source')}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
