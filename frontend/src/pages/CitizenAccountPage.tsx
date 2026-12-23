import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  Calendar,
  CheckCircle2,
  Download,
  FileCheck2,
  Loader2,
  LogOut,
  Mail,
  Phone,
  ShieldCheck,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useCitizenAuth } from '../contexts/CitizenAuthContext';
import { CitizenGate } from '../components/CitizenGate';
import { apiRequest } from '../lib/api';
import { cn, formatStatusLabel, pickLang } from '../lib/utils';

export const CitizenAccountPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { citizen, registration, appointments, civilApplications, refreshProfile, logout } = useCitizenAuth();
  const [cancellingCode, setCancellingCode] = useState<string | null>(null);

  const handleCancelAppointment = async (code: string) => {
    if (!window.confirm(t('¿Seguro que desea cancelar esta cita?', 'Are you sure you want to cancel this appointment?'))) {
      return;
    }
    setCancellingCode(code);
    try {
      await apiRequest(`/appointments/${code}/cancel`, {
        method: 'POST',
        auth: 'citizen',
      });
      await refreshProfile();
    } finally {
      setCancellingCode(null);
    }
  };

  return (
    <div>
      <section className="ambient-mesh text-white py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E5C65C]">
              {t('Expediente Digital del Ciudadano', 'Citizen Digital Account')}
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold">
              {t('Mi Cuenta Consular', 'My Consular Account')}
            </h1>
          </div>
          {citizen && citizen.email_verified && (
            <button
              type="button"
              onClick={() => logout()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/15 text-sm font-semibold hover:bg-white/20 transition cursor-pointer"
            >
              <LogOut className="h-4 w-4 text-[#E5C65C]" />
              {t('Cerrar Sesión', 'Sign Out')}
            </button>
          )}
        </div>
      </section>

      <CitizenGate
        titleEs="Acceso a Mi Cuenta Consular"
        titleEn="Access My Consular Account"
        subtitleEs="Cree su usuario o inicie sesión para verificar su correo con código OTP, gestionar su Registro Consular Único (RCU) y ver sus citas programadas."
        subtitleEn="Create an account or sign in to verify your email with an OTP code, manage your Consular Registration (RCU), and view your scheduled appointments."
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
          {/* Verified Profile Card */}
          {citizen && (
            <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="h-14 w-14 rounded-2xl bg-[#0B1B3B] text-[#E5C65C] flex items-center justify-center shrink-0">
                  <ShieldCheck className="h-7 w-7" />
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold text-slate-900">{citizen.name}</h2>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {t('Correo verificado (OTP)', 'Email verified (OTP)')}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-slate-400" />
                      {citizen.email}
                    </span>
                    {citizen.phone && (
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        {citizen.phone}
                      </span>
                    )}
                    {citizen.document_number && (
                      <span className="font-mono-code text-slate-700 font-semibold">
                        ID: {citizen.document_number}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {!registration && (
                  <Link
                    to="/registro-consular"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0B1B3B] text-white text-xs sm:text-sm font-semibold hover:bg-[#132C60] transition"
                  >
                    <UserCheck className="h-4 w-4 text-[#E5C65C]" />
                    {t('Completar Censo (RCU)', 'Complete Census (RCU)')}
                  </Link>
                )}
                <Link
                  to="/citas"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-[#C9A227] via-[#E5C65C] to-[#C9A227] text-[#061024] text-xs sm:text-sm font-semibold hover:brightness-105 transition"
                >
                  <Calendar className="h-4 w-4" />
                  {t('Agendar Cita', 'Book Appointment')}
                </Link>
              </div>
            </div>
          )}

          {/* Consular Registration (RCU) Section */}
          <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <FileCheck2 className="h-5 w-5 text-[#C9A227]" />
                {t('Mi Registro Consular Único (Censo RCU)', 'My Single Consular Registration (RCU)')}
              </h3>
            </div>

            {registration ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 p-5 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="space-y-1.5">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase">
                    {formatStatusLabel(registration.status, lang)}
                  </span>
                  <p className="font-mono-code text-2xl font-bold text-[#0B1B3B]">
                    {registration.registration_code}
                  </p>
                  <p className="text-xs text-slate-600">
                    {registration.first_names} {registration.last_names} · {registration.us_city},{' '}
                    {registration.us_state}
                  </p>
                  <p className="text-xs text-slate-500">
                    {t('Registrado el:', 'Registered on:')} {registration.registered_at} ·{' '}
                    {registration.documents_count} {t('recaudos adjuntos', 'documents attached')}
                  </p>
                  <div className="pt-2 flex flex-wrap gap-2.5">
                    <a
                      href={registration.pdf_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0B1B3B] text-white text-xs font-semibold hover:bg-[#132C60] transition"
                    >
                      <Download className="h-3.5 w-3.5 text-[#E5C65C]" />
                      {t('Descargar Planilla PDF', 'Download PDF Form')}
                    </a>
                    <Link
                      to={`/citas?rcu=${encodeURIComponent(registration.registration_code)}`}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-slate-300 text-slate-800 text-xs font-semibold hover:bg-white transition"
                    >
                      <Calendar className="h-3.5 w-3.5 text-[#C9A227]" />
                      {t('Usar en Citas', 'Use for Appointments')}
                    </Link>
                  </div>
                </div>
                <div className="bg-white p-3 rounded-2xl border border-slate-200 self-start sm:self-center">
                  <QRCodeSVG
                    value={`${window.location.origin}/verificar/${registration.registration_code}`}
                    size={96}
                  />
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-amber-50/70 border border-amber-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="font-semibold text-amber-950 text-sm">
                    {t('Aún no ha completado su Registro Consular Único (RCU)', 'You have not completed your Consular Registration (RCU) yet')}
                  </p>
                  <p className="text-xs text-amber-800">
                    {t(
                      'Es indispensable para la mayoría de trámites consulares y genera su planilla oficial con código QR.',
                      'Required for most consular services and generates your official QR-verified PDF form.',
                    )}
                  </p>
                </div>
                <Link
                  to="/registro-consular"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#0B1B3B] text-white text-xs font-semibold hover:bg-[#132C60] shrink-0"
                >
                  {t('Llenar Censo RCU', 'Complete RCU Census')}
                </Link>
              </div>
            )}
          </div>

          {/* Appointments Section */}
          <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="h-5 w-5 text-[#C9A227]" />
                {t('Mis Citas Consulares', 'My Consular Appointments')}
              </h3>
              <Link
                to="/citas"
                className="text-xs font-semibold text-[#0B1B3B] hover:text-[#C9A227] underline underline-offset-2"
              >
                {t('+ Nueva cita', '+ New appointment')}
              </Link>
            </div>

            {appointments.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">
                {t('No tiene citas programadas actualmente.', 'You have no scheduled appointments yet.')}
              </p>
            ) : (
              <div className="space-y-3">
                {appointments.map((appt) => (
                  <div
                    key={appt.id}
                    className="rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-code text-xs font-bold text-[#0B1B3B] bg-slate-100 px-2.5 py-0.5 rounded-md">
                          {appt.confirmation_code}
                        </span>
                        <span
                          className={cn(
                            'px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase',
                            appt.status === 'cancelled'
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-emerald-100 text-emerald-700',
                          )}
                        >
                          {formatStatusLabel(appt.status, lang)}
                        </span>
                      </div>
                      <p className="font-bold text-slate-900 text-sm sm:text-base">
                        {pickLang(appt.procedure, 'title', lang)}
                      </p>
                      <p className="text-xs text-slate-600">
                        {appt.appointment_date} · {appt.start_time} – {appt.end_time} ET
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {appt.status !== 'cancelled' && (
                        <>
                          <a
                            href={appt.ics_url}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0B1B3B] text-white text-xs font-semibold hover:bg-[#132C60]"
                          >
                            <Download className="h-3.5 w-3.5 text-[#E5C65C]" />
                            .ics
                          </a>
                          <button
                            type="button"
                            disabled={cancellingCode === appt.confirmation_code}
                            onClick={() => handleCancelAppointment(appt.confirmation_code)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 cursor-pointer disabled:opacity-50"
                          >
                            {cancellingCode === appt.confirmation_code ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <XCircle className="h-3.5 w-3.5" />
                            )}
                            {t('Cancelar', 'Cancel')}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Civil Registry Applications Section */}
          <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-6 sm:p-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <FileCheck2 className="h-5 w-5 text-[#C9A227]" />
                {t('Mis Planillas de Registro Civil', 'My Civil Registry Forms')}
              </h3>
              <div className="flex flex-wrap gap-2 text-xs font-semibold">
                <Link to="/tramites-civiles/nacimiento" className="text-[#0B1B3B] hover:text-[#C9A227] underline">
                  + {t('Nacimiento', 'Birth')}
                </Link>
                <Link to="/tramites-civiles/matrimonio" className="text-[#0B1B3B] hover:text-[#C9A227] underline">
                  + {t('Matrimonio', 'Marriage')}
                </Link>
                <Link to="/tramites-civiles/defuncion" className="text-[#0B1B3B] hover:text-[#C9A227] underline">
                  + {t('Defunción', 'Death')}
                </Link>
              </div>
            </div>

            {civilApplications.length === 0 ? (
              <p className="text-sm text-slate-500 py-2">
                {t(
                  'Aún no ha llenado planillas de Registro de Nacimiento, Matrimonio o Defunción.',
                  'You have not submitted any Birth, Marriage, or Death registration forms yet.',
                )}
              </p>
            ) : (
              <div className="space-y-3">
                {civilApplications.map((app) => (
                  <div
                    key={app.id}
                    className="rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-code text-xs font-bold text-[#0B1B3B] bg-slate-100 px-2.5 py-0.5 rounded-md">
                          {app.application_code}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold uppercase">
                          {app.type === 'birth'
                            ? t('Nacimiento', 'Birth')
                            : app.type === 'marriage'
                              ? t('Matrimonio', 'Marriage')
                              : t('Defunción', 'Death')}
                        </span>
                      </div>
                      <p className="font-semibold text-slate-900 text-sm">{app.subject_name}</p>
                      <p className="text-xs text-slate-500">{app.submitted_at}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={app.pdf_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0B1B3B] text-white text-xs font-semibold hover:bg-[#132C60]"
                      >
                        <Download className="h-3.5 w-3.5 text-[#E5C65C]" />
                        {t('Planilla PDF', 'Form PDF')}
                      </a>
                      {app.ine_pdf_url && (
                        <a
                          href={app.ine_pdf_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-slate-300 text-slate-800 text-xs font-semibold hover:bg-slate-50"
                        >
                          <Download className="h-3.5 w-3.5 text-[#C9A227]" />
                          {t('Formulario INE PDF', 'INE Form PDF')}
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </CitizenGate>
    </div>
  );
};
