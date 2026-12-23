import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calendar,
  CheckCircle2,
  FileCheck2,
  Loader2,
  MapPin,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { apiRequest } from '../lib/api';
import { cn } from '../lib/utils';

interface VerificationResult {
  valid: boolean;
  document_type: 'rcu' | 'appointment' | 'civil_registry';
  civil_type?: 'birth' | 'marriage' | 'death';
  code: string;
  status: string;
  holder_name: string;
  registered_at?: string;
  submitted_at?: string;
  location?: string;
  email_verified?: boolean;
  procedure_es?: string;
  procedure_en?: string;
  appointment_date?: string;
  start_time?: string;
  end_time?: string;
  timezone?: string;
  rcu_code?: string | null;
  mission: string;
}

export const VerifyDocumentPage: React.FC = () => {
  const { code } = useParams<{ code?: string }>();
  const navigate = useNavigate();
  const { lang, t } = useLanguage();

  const [inputCode, setInputCode] = useState(code || '');
  const [loading, setLoading] = useState(Boolean(code));
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [notFoundMsg, setNotFoundMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!code) {
      setResult(null);
      setNotFoundMsg(null);
      setLoading(false);
      return;
    }
    setInputCode(code);
    setLoading(true);
    setResult(null);
    setNotFoundMsg(null);

    apiRequest<VerificationResult>(`/verify/${encodeURIComponent(code.trim())}`)
      .then((res) => setResult(res))
      .catch((err: any) => {
        setNotFoundMsg(
          err?.message ||
            t(
              'No se encontró ningún documento o registro consular con ese código.',
              'No consular registration or official document was found with this code.',
            ),
        );
      })
      .finally(() => setLoading(false));
  }, [code, t]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputCode.trim().toUpperCase();
    if (!cleaned) return;
    navigate(`/verificar/${encodeURIComponent(cleaned)}`);
  };

  const docTitle = (res: VerificationResult) => {
    if (res.document_type === 'rcu') {
      return t('Registro Consular Único (RCU) Verificado', 'Verified Single Consular Registration (RCU)');
    }
    if (res.document_type === 'appointment') {
      return t('Cita Consular Verificada', 'Verified Consular Appointment');
    }
    if (res.civil_type === 'birth') {
      return t('Planilla Oficial de Registro de Nacimiento', 'Official Birth Registration Form');
    }
    if (res.civil_type === 'marriage') {
      return t('Planilla Oficial de Registro de Matrimonio', 'Official Marriage Registration Form');
    }
    return t('Planilla Oficial de Registro de Defunción', 'Official Death Registration Form');
  };

  const statusBadgeLabel = (status: string) => {
    const map: Record<string, [string, string]> = {
      pending: ['Registrado / En revisión', 'Registered / Pending review'],
      verified: ['Verificado por Consulado', 'Consulate Verified'],
      confirmed: ['Confirmada', 'Confirmed'],
      checked_in: ['En atención', 'Checked In'],
      completed: ['Completado', 'Completed'],
      cancelled: ['Cancelada', 'Cancelled'],
      needs_correction: ['Requiere corrección', 'Needs Correction'],
    };
    const pair = map[status];
    return pair ? t(pair[0], pair[1]) : status;
  };

  return (
    <div>
      <section className="ambient-mesh text-white py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full glass-dark text-xs font-semibold text-[#E5C65C]">
            <ShieldCheck className="h-4 w-4" />
            {t('Validador Oficial QR · Sección Consular Washington, D.C.', 'Official QR Validator · Consular Section Washington, D.C.')}
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold">
            {t('Verificación de Documentos y Registros Consulares', 'Consular Document & Registration Verification')}
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-2xl mx-auto">
            {t(
              'Confirme en tiempo real la autenticidad de un Registro Consular Único (RCU), pase de cita o planilla de Registro Civil emitidos por este portal.',
              'Confirm in real time the authenticity of a Single Consular Registration (RCU), appointment pass, or Civil Registry form issued by this portal.',
            )}
          </p>

          <form onSubmit={handleSearch} className="max-w-xl mx-auto pt-2 flex gap-2">
            <input
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value)}
              placeholder="RCU-DC-2026-XXXXXX / CITA-DC-2026-XXXXXX"
              className="flex-1 rounded-full bg-white/95 text-slate-900 px-5 py-3 text-sm font-mono-code outline-none focus:ring-2 focus:ring-[#E5C65C]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#C9A227] via-[#E5C65C] to-[#C9A227] text-[#061024] font-bold text-sm hover:brightness-105 cursor-pointer shrink-0"
            >
              <Search className="h-4 w-4" />
              {t('Verificar', 'Verify')}
            </button>
          </form>
        </div>
      </section>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        {loading && (
          <div className="rounded-3xl bg-white border border-slate-200 p-12 text-center space-y-3 shadow-sm">
            <Loader2 className="h-8 w-8 animate-spin text-[#C9A227] mx-auto" />
            <p className="text-sm text-slate-600">
              {t('Consultando registro oficial en la base consular...', 'Checking official consular database...')}
            </p>
          </div>
        )}

        {!loading && result && result.valid && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl bg-white border-2 border-emerald-500/50 shadow-2xl overflow-hidden"
          >
            <div className="bg-emerald-950 text-white p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-emerald-800">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="h-7 w-7 text-emerald-300" />
                </div>
                <div>
                  <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-emerald-300">
                    {t('Documento Auténtico · Verificado en Línea', 'Authentic Document · Verified Online')}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold mt-0.5">{docTitle(result)}</h2>
                </div>
              </div>
              <span
                className={cn(
                  'self-start sm:self-center px-3.5 py-1.5 rounded-full text-xs font-bold uppercase',
                  result.status === 'cancelled'
                    ? 'bg-rose-500/20 text-rose-200 border border-rose-400/40'
                    : 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40',
                )}
              >
                {statusBadgeLabel(result.status)}
              </span>
            </div>

            <div className="p-7 space-y-6">
              <div className="grid sm:grid-cols-2 gap-5 text-sm">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    {t('Código Oficial', 'Official Code')}
                  </p>
                  <p className="font-mono-code text-lg font-bold text-[#0B1B3B] mt-1">
                    {result.code}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                    <UserCheck className="h-3.5 w-3.5 text-[#C9A227]" />
                    {t('Titular / Solicitante', 'Holder / Applicant')}
                  </p>
                  <p className="text-base font-bold text-slate-900 mt-1">{result.holder_name}</p>
                </div>

                {result.document_type === 'rcu' && (
                  <>
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        {t('Fecha de Registro Consular', 'Consular Registration Date')}
                      </p>
                      <p className="font-semibold text-slate-900 mt-1">{result.registered_at}</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        {t('Jurisdicción / Residencia EE. UU.', 'U.S. Jurisdiction / Residence')}
                      </p>
                      <p className="font-semibold text-slate-900 mt-1">{result.location || 'Estados Unidos'}</p>
                    </div>
                    <div className="sm:col-span-2 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-xs text-emerald-900">
                      <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0" />
                      <span>
                        <strong>{t('Identidad validada:', 'Identity validated:')}</strong>{' '}
                        {t(
                          'Esta persona completó exitosamente su Registro Consular Único (RCU) en el sistema oficial de la Embajada con cuenta de correo verificada mediante código OTP.',
                          'This citizen successfully completed their Single Consular Registration (RCU) in the official Embassy system with an OTP-verified email account.',
                        )}
                      </span>
                    </div>
                  </>
                )}

                {result.document_type === 'appointment' && (
                  <>
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 sm:col-span-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                        <FileCheck2 className="h-3.5 w-3.5 text-[#C9A227]" />
                        {t('Trámite Agendado', 'Scheduled Service')}
                      </p>
                      <p className="font-bold text-slate-900 mt-1">
                        {lang === 'es' ? result.procedure_es : result.procedure_en}
                      </p>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-[#C9A227]" />
                        {t('Fecha y Hora (ET)', 'Date & Time (ET)')}
                      </p>
                      <p className="font-mono-code font-bold text-slate-900 mt-1">
                        {result.appointment_date} · {result.start_time} – {result.end_time} ET
                      </p>
                    </div>
                    {result.rcu_code && (
                      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                          {t('Código RCU Asociado', 'Associated RCU Code')}
                        </p>
                        <p className="font-mono-code font-bold text-[#0B1B3B] mt-1">{result.rcu_code}</p>
                      </div>
                    )}
                  </>
                )}

                {result.document_type === 'civil_registry' && (
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 sm:col-span-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      {t('Fecha de emisión de la planilla', 'Form submission date')}
                    </p>
                    <p className="font-semibold text-slate-900 mt-1">{result.submitted_at}</p>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#C9A227]" />
                  {result.mission} · 1099 30th St NW, Washington, D.C. 20007
                </span>
                <Link to="/" className="font-semibold text-[#0B1B3B] hover:underline">
                  {t('Ir al Portal Consular', 'Go to Consular Portal')}
                </Link>
              </div>
            </div>
          </motion.div>
        )}

        {!loading && notFoundMsg && (
          <div className="rounded-3xl bg-white border-2 border-rose-300 p-8 text-center space-y-4 shadow-lg">
            <div className="h-14 w-14 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <ShieldAlert className="h-8 w-8" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">
              {t('Código No Encontrado o No Válido', 'Code Not Found or Invalid')}
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">{notFoundMsg}</p>
          </div>
        )}
      </div>
    </div>
  );
};
