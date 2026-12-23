import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertCircle,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Globe,
  Loader2,
  MapPin,
  Printer,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useCitizenAuth } from '../contexts/CitizenAuthContext';
import { CitizenGate } from '../components/CitizenGate';
import { apiRequest } from '../lib/api';
import { cn, formatFee, formatStatusLabel, formatTimeInZone, getShortTzName, pickLang } from '../lib/utils';
import type { AppointmentRecord, AvailabilityDay, Procedure } from '../types';

export const AppointmentsPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { citizen, registration, appointments, refreshProfile } = useCitizenAuth();
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState<'book' | 'manage'>('book');

  const userTz = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York', []);
  const dcTz = 'America/New_York';

  const [procedures, setProcedures] = useState<Procedure[]>([]);
  const [selectedProcId, setSelectedProcId] = useState<number | null>(null);
  const [checklistConfirmed, setChecklistConfirmed] = useState(false);
  const [rcuCode, setRcuCode] = useState(searchParams.get('rcu') || '');
  const [rcuCheck, setRcuCheck] = useState<{ state: 'idle' | 'ok' | 'missing'; label?: string }>({ state: 'idle' });

  const [month, setMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [days, setDays] = useState<AvailabilityDay[]>([]);
  const [loadingDays, setLoadingDays] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedSlot, setSelectedSlot] = useState<string>('');

  // Applicant details
  const [applicant, setApplicant] = useState({
    applicant_first_names: '',
    applicant_last_names: '',
    applicant_email: '',
    applicant_phone: '',
    applicant_cedula: '',
    applicant_passport: '',
    notes: '',
  });
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState<AppointmentRecord | null>(null);

  // Manage tab
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupBusy, setLookupBusy] = useState(false);

  // Sync verified citizen profile and RCU into booking form
  useEffect(() => {
    if (!citizen) return;
    setApplicant((prev) => ({
      ...prev,
      applicant_first_names: prev.applicant_first_names || registration?.first_names || citizen.first_names || '',
      applicant_last_names: prev.applicant_last_names || registration?.last_names || citizen.last_names || '',
      applicant_email: citizen.email,
      applicant_phone: prev.applicant_phone || citizen.phone || '',
      applicant_cedula: prev.applicant_cedula || citizen.document_number || '',
    }));
    if (registration?.registration_code) {
      setRcuCode(registration.registration_code);
      setRcuCheck({
        state: 'ok',
        label: `${registration.registration_code} (${registration.first_names})`,
      });
    }
  }, [citizen, registration]);

  useEffect(() => {
    apiRequest<{ data: Procedure[] }>('/procedures?requires_appointment=1')
      .then((res) => {
        setProcedures(res.data);
        const slugParam = searchParams.get('procedure');
        const match = slugParam ? res.data.find((p) => p.slug === slugParam) : res.data[0];
        if (match) setSelectedProcId(match.id);
      })
      .catch(() => setProcedures([]));
  }, [searchParams]);

  useEffect(() => {
    if (!selectedProcId) return;
    setLoadingDays(true);
    setSelectedDate('');
    setSelectedSlot('');
    apiRequest<{ days: AvailabilityDay[] }>(
      `/appointments/availability?procedure_id=${selectedProcId}&month=${month}`,
    )
      .then((res) => setDays(res.days))
      .catch(() => setDays([]))
      .finally(() => setLoadingDays(false));
  }, [selectedProcId, month]);

  const selectedProc = procedures.find((p) => p.id === selectedProcId);
  const activeDay = days.find((d) => d.date === selectedDate);

  const shiftMonth = (delta: number) => {
    const [y, m] = month.split('-').map(Number);
    const dt = new Date(y, m - 1 + delta, 1);
    setMonth(`${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`);
  };

  const monthLabel = useMemo(() => {
    const [y, m] = month.split('-').map(Number);
    return new Intl.DateTimeFormat(lang === 'es' ? 'es-VE' : 'en-US', {
      month: 'long',
      year: 'numeric',
    }).format(new Date(y, m - 1, 1));
  }, [month, lang]);

  const verifyRcu = async () => {
    if (!rcuCode.trim()) return;
    try {
      const res = await apiRequest(`/consular-registrations/verify/${encodeURIComponent(rcuCode.trim())}`);
      setRcuCheck({
        state: 'ok',
        label: `${res.registration_code} (${res.initials})`,
      });
    } catch {
      setRcuCheck({ state: 'missing' });
    }
  };

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError(null);

    if (!selectedProcId || !selectedDate || !selectedSlot) {
      setBookingError(t('Seleccione trámite, fecha y horario.', 'Select a service, date, and time slot.'));
      return;
    }
    if (!checklistConfirmed) {
      setBookingError(t('Debe confirmar que posee los recaudos requeridos.', 'Please confirm you have all required documents.'));
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{ data: AppointmentRecord }>('/appointments', {
        method: 'POST',
        auth: 'citizen',
        body: JSON.stringify({
          procedure_id: selectedProcId,
          appointment_date: selectedDate,
          start_time: selectedSlot,
          user_timezone: userTz,
          rcu_code: rcuCode.trim() || null,
          ...applicant,
          checklist_confirmed: true,
        }),
      });
      setConfirmed(res.data);
      await refreshProfile().catch(() => {});
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setBookingError(err?.message || t('Error al confirmar la cita.', 'Error confirming appointment.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelByCode = async (code: string) => {
    if (!window.confirm(t('¿Seguro que desea cancelar esta cita?', 'Are you sure you want to cancel this appointment?'))) return;
    setLookupBusy(true);
    setLookupError(null);
    try {
      await apiRequest<{ data: AppointmentRecord }>(
        `/appointments/${code}/cancel`,
        {
          method: 'POST',
          auth: 'citizen',
        },
      );
      await refreshProfile();
    } catch (err: any) {
      setLookupError(err?.message || 'Error');
    } finally {
      setLookupBusy(false);
    }
  };

  const renderPass = (appt: AppointmentRecord) => (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="rounded-3xl overflow-hidden border border-[#C9A227]/40 shadow-2xl bg-white"
    >
      <div className="ambient-mesh text-white p-7 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <span
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase',
              appt.status === 'cancelled'
                ? 'bg-rose-500/20 text-rose-200 border border-rose-400/40'
                : 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40',
            )}
          >
            {appt.status === 'cancelled' ? <XCircle className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
            {formatStatusLabel(appt.status, lang)}
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold">
            {pickLang(appt.procedure, 'title', lang)}
          </h2>
          <p className="font-mono-code text-lg text-[#E5C65C] font-semibold">
            {appt.confirmation_code}
          </p>
        </div>
        <div className="bg-white p-3 rounded-2xl shadow-lg self-start sm:self-center">
          <QRCodeSVG value={`${window.location.origin}/verificar/${appt.confirmation_code}`} size={96} />
        </div>
      </div>

      <div className="p-7 grid sm:grid-cols-2 gap-5 text-sm">
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">{t('Solicitante', 'Applicant')}</p>
          <p className="font-bold text-slate-900 mt-0.5">{appt.applicant_first_names} {appt.applicant_last_names}</p>
          <p className="text-xs text-slate-600">{appt.applicant_email} · {appt.applicant_phone}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">{t('Fecha y Hora (ET)', 'Date & Time (ET)')}</p>
          <p className="font-bold text-slate-900 mt-0.5">{appt.appointment_date} · {appt.start_time} – {appt.end_time} ET</p>
          <p className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
            <MapPin className="h-3.5 w-3.5 text-[#C9A227]" />
            1099 30th Street, NW, Washington, D.C. 20007
          </p>
        </div>
      </div>

      <div className="px-7 pb-7 flex flex-wrap gap-3 no-print">
        <a
          href={appt.ics_url}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B1B3B] text-white text-sm font-semibold hover:bg-[#132C60] transition"
        >
          <Download className="h-4 w-4 text-[#E5C65C]" />
          {t('Añadir a Calendario (.ics)', 'Add to Calendar (.ics)')}
        </a>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-slate-300 text-slate-800 text-sm font-semibold hover:bg-slate-50 cursor-pointer"
        >
          <Printer className="h-4 w-4" />
          {t('Imprimir pase', 'Print pass')}
        </button>
      </div>
    </motion.div>
  );

  const firstDayOffset = useMemo(() => {
    const [y, m] = month.split('-').map(Number);
    const jsDay = new Date(y, m - 1, 1).getDay(); // 0=Sun..6=Sat
    return jsDay === 0 ? 6 : jsDay - 1; // convert to Mon=0..Sun=6
  }, [month]);

  return (
    <div>
      <section className="ambient-mesh text-white py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E5C65C]">
            {t('Agenda Consular · Washington, D.C. (ET)', 'Consular Scheduler · Washington, D.C. (ET)')}
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold">
            {t('Sistema de Citas Consulares', 'Consular Appointment System')}
          </h1>
          <div className="inline-flex rounded-full glass-dark p-1">
            <button
              type="button"
              onClick={() => setTab('book')}
              className={cn(
                'px-5 py-2 rounded-full text-sm font-semibold transition cursor-pointer',
                tab === 'book' ? 'bg-[#C9A227] text-[#061024]' : 'text-slate-200 hover:text-white',
              )}
            >
              {t('Agendar Nueva Cita', 'Book New Appointment')}
            </button>
            <button
              type="button"
              onClick={() => setTab('manage')}
              className={cn(
                'px-5 py-2 rounded-full text-sm font-semibold transition cursor-pointer',
                tab === 'manage' ? 'bg-[#C9A227] text-[#061024]' : 'text-slate-200 hover:text-white',
              )}
            >
              {t('Consultar / Gestionar', 'Manage My Appointment')}
            </button>
          </div>
        </div>
      </section>

      <CitizenGate
        titleEs="Acceso Verificado para Citas Consulares"
        titleEn="Verified Access for Consular Appointments"
        subtitleEs="Para garantizar la identidad de cada solicitante y evitar suplantaciones, debe iniciar sesión y verificar su correo electrónico con código OTP antes de agendar o gestionar citas."
        subtitleEn="To verify every applicant's identity and prevent impersonation, please sign in and confirm your email address with an OTP code before booking or managing appointments."
      >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {tab === 'manage' ? (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="bg-white rounded-3xl p-7 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-2xl font-bold text-slate-900">
                  {t('Mis Citas Programadas', 'My Scheduled Appointments')}
                </h2>
                <span className="text-xs font-semibold text-slate-500">
                  {citizen?.email}
                </span>
              </div>
              {lookupError && <p className="text-sm text-rose-600">{lookupError}</p>}
              {appointments.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">
                  {t('Aún no tiene citas registradas en su cuenta.', 'You have no appointments registered in your account yet.')}
                </p>
              ) : (
                <div className="space-y-6">
                  {appointments.map((appt) => (
                    <div key={appt.id} className="space-y-3">
                      {renderPass(appt)}
                      {appt.status !== 'cancelled' && (
                        <div className="text-right">
                          <button
                            type="button"
                            disabled={lookupBusy}
                            onClick={() => handleCancelByCode(appt.confirmation_code)}
                            className="text-sm font-semibold text-rose-600 hover:text-rose-800 underline cursor-pointer disabled:opacity-50"
                          >
                            {t('Cancelar esta cita', 'Cancel this appointment')}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : confirmed ? (
          <div className="max-w-3xl mx-auto space-y-6">
            {renderPass(confirmed)}
            <div className="text-center">
              <button
                type="button"
                onClick={() => setConfirmed(null)}
                className="text-sm font-semibold text-[#0B1B3B] hover:underline cursor-pointer"
              >
                {t('Agendar otra cita', 'Book another appointment')}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleBook} className="grid lg:grid-cols-12 gap-7">
            <div className="lg:col-span-7 space-y-6">
              {/* 1. Procedure Selector & Gatekeeper */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                <h2 className="text-xl font-bold text-slate-900">
                  {t('1. Seleccione el trámite', '1. Select your service')}
                </h2>
                <select
                  value={selectedProcId ?? ''}
                  onChange={(e) => setSelectedProcId(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-900 outline-none focus:border-[#0B1B3B]"
                >
                  {procedures.map((p) => (
                    <option key={p.id} value={p.id}>
                      {pickLang(p, 'title', lang)} — {formatFee(p.is_free, p.fee_usd, lang)}
                    </option>
                  ))}
                </select>

                {/* RCU Verification */}
                {selectedProc?.requires_consular_registration && (
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs font-semibold text-amber-900">
                      <span className="inline-flex items-center gap-1.5">
                        <UserCheck className="h-4 w-4" />
                        {t('Código de Registro Consular (RCU)', 'Consular Registration Code (RCU)')}
                      </span>
                      <Link to="/registro-consular" className="underline hover:text-[#0B1B3B]">
                        {t('¿No tienes RCU?', 'Need an RCU?')}
                      </Link>
                    </div>
                    <div className="flex gap-2">
                      <input
                        value={rcuCode}
                        onChange={(e) => {
                          setRcuCode(e.target.value);
                          setRcuCheck({ state: 'idle' });
                        }}
                        placeholder="RCU-DC-2026-XXXXXX"
                        className="flex-1 rounded-xl border border-amber-300 bg-white px-3 py-2 text-sm font-mono-code outline-none"
                      />
                      <button
                        type="button"
                        onClick={verifyRcu}
                        className="px-4 py-2 rounded-xl bg-[#0B1B3B] text-white text-xs font-semibold cursor-pointer"
                      >
                        {t('Verificar', 'Verify')}
                      </button>
                    </div>
                    {rcuCheck.state === 'ok' && (
                      <p className="text-xs font-semibold text-emerald-700">✓ {t('Verificado:', 'Verified:')} {rcuCheck.label}</p>
                    )}
                    {rcuCheck.state === 'missing' && (
                      <p className="text-xs text-rose-700">{t('Código no encontrado. Puede verificarlo o completarlo en el Registro Consular.', 'Code not found. Double-check or complete Consular Registration.')}</p>
                    )}
                  </div>
                )}

                <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={checklistConfirmed}
                    onChange={(e) => setChecklistConfirmed(e.target.checked)}
                    className="mt-0.5 h-4 w-4 accent-[#0B1B3B]"
                  />
                  <span>
                    {t(
                      'Confirmo que he leído la lista de recaudos de este trámite y llevaré todos los documentos originales y copias el día de mi cita.',
                      'I confirm I have reviewed the required document checklist and will bring all originals and copies to my appointment.',
                    )}
                  </span>
                </label>
              </div>

              {/* 2. Smart Calendar */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <CalendarIcon className="h-5 w-5 text-[#C9A227]" />
                    {t('2. Fecha y Horario', '2. Date & Time Slot')}
                  </h2>
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                    <Globe className="h-3.5 w-3.5 text-[#C9A227]" />
                    {getShortTzName(dcTz)} {userTz !== dcTz && `· ${t('Tu hora:', 'Your tz:')} ${getShortTzName(userTz)}`}
                  </div>
                </div>

                <div className="flex items-center justify-between px-2">
                  <button type="button" onClick={() => shiftMonth(-1)} className="p-2 rounded-xl hover:bg-slate-100 cursor-pointer">
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="font-bold text-slate-900 capitalize">{monthLabel}</span>
                  <button type="button" onClick={() => shiftMonth(1)} className="p-2 rounded-xl hover:bg-slate-100 cursor-pointer">
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-400">
                  {[t('Lu', 'Mo'), t('Ma', 'Tu'), t('Mi', 'We'), t('Ju', 'Th'), t('Vi', 'Fr'), t('Sá', 'Sa'), t('Do', 'Su')].map((d) => (
                    <div key={d} className="py-1">{d}</div>
                  ))}
                </div>

                {loadingDays ? (
                  <div className="h-48 flex items-center justify-center text-slate-400">
                    <Loader2 className="h-6 w-6 animate-spin" />
                  </div>
                ) : (
                  <div className="grid grid-cols-7 gap-1.5">
                    {Array.from({ length: firstDayOffset }).map((_, i) => (
                      <div key={`pad-${i}`} />
                    ))}
                    {days.map((d) => {
                      const dayNum = Number(d.date.split('-')[2]);
                      const isAvail = d.status === 'available';
                      const isSel = d.date === selectedDate;
                      return (
                        <button
                          key={d.date}
                          type="button"
                          disabled={!isAvail}
                          title={d.status === 'holiday' ? (lang === 'es' ? d.holiday_name_es : d.holiday_name_en) : d.status}
                          onClick={() => {
                            setSelectedDate(d.date);
                            setSelectedSlot('');
                          }}
                          className={cn(
                            'h-10 rounded-xl text-xs font-semibold transition border',
                            isSel && 'bg-[#0B1B3B] text-[#E5C65C] border-[#0B1B3B] shadow-md',
                            !isSel && isAvail && 'bg-emerald-50 text-emerald-900 border-emerald-200 hover:border-[#C9A227] cursor-pointer',
                            d.status === 'holiday' && 'bg-amber-50 text-amber-500 border-amber-100 cursor-not-allowed line-through',
                            !isAvail && d.status !== 'holiday' && 'bg-slate-50 text-slate-300 border-transparent cursor-not-allowed',
                          )}
                        >
                          {dayNum}
                        </button>
                      );
                    })}
                  </div>
                )}

                {activeDay && activeDay.slots.length > 0 && (
                  <div className="pt-4 border-t border-slate-100 space-y-2.5">
                    <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#C9A227]" />
                      {t('Horarios disponibles para', 'Available times for')} {activeDay.date}
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {activeDay.slots.map((slot) => {
                        const open = slot.available > 0;
                        const active = selectedSlot === slot.start_time;
                        return (
                          <button
                            key={slot.start_time}
                            type="button"
                            disabled={!open}
                            onClick={() => setSelectedSlot(slot.start_time)}
                            className={cn(
                              'p-2.5 rounded-xl border text-left transition',
                              active && 'bg-[#0B1B3B] text-white border-[#0B1B3B]',
                              !active && open && 'bg-white border-slate-200 hover:border-[#C9A227] cursor-pointer',
                              !open && 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed',
                            )}
                          >
                            <div className="font-mono-code text-xs font-bold">{slot.start_time} ET</div>
                            {userTz !== dcTz && (
                              <div className={cn('text-[10px]', active ? 'text-amber-200' : 'text-slate-500')}>
                                {formatTimeInZone(slot.start_iso, userTz)} {getShortTzName(userTz)}
                              </div>
                            )}
                            <div className={cn('text-[10px] mt-0.5', active ? 'text-emerald-300' : 'text-emerald-600')}>
                              {open ? `${slot.available} ${t('cupos', 'left')}` : t('Lleno', 'Full')}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 3. Applicant Details */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4 sticky top-24">
                <h2 className="text-xl font-bold text-slate-900">
                  {t('3. Datos del solicitante', '3. Applicant Details')}
                </h2>

                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{t('Nombre(s) *', 'First Name(s) *')}</label>
                    <input required className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B1B3B]" value={applicant.applicant_first_names} onChange={(e) => setApplicant({ ...applicant, applicant_first_names: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{t('Apellido(s) *', 'Last Name(s) *')}</label>
                    <input required className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B1B3B]" value={applicant.applicant_last_names} onChange={(e) => setApplicant({ ...applicant, applicant_last_names: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{t('Correo electrónico verificado *', 'Verified Email *')}</label>
                    <input required readOnly type="email" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-600 outline-none" value={applicant.applicant_email} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{t('Teléfono en EE. UU. *', 'U.S. Phone *')}</label>
                    <input required className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B1B3B]" value={applicant.applicant_phone} onChange={(e) => setApplicant({ ...applicant, applicant_phone: e.target.value })} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">{t('Cédula', 'Cédula')}</label>
                      <input className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0B1B3B]" value={applicant.applicant_cedula} onChange={(e) => setApplicant({ ...applicant, applicant_cedula: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">{t('Pasaporte', 'Passport')}</label>
                      <input className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#0B1B3B]" value={applicant.applicant_passport} onChange={(e) => setApplicant({ ...applicant, applicant_passport: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">{t('Notas adicionales', 'Additional notes')}</label>
                    <textarea rows={2} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-[#0B1B3B]" value={applicant.notes} onChange={(e) => setApplicant({ ...applicant, notes: e.target.value })} />
                  </div>
                </div>

                {selectedDate && selectedSlot && (
                  <div className="p-3.5 rounded-2xl bg-[#0B1B3B] text-white text-xs space-y-1">
                    <p className="text-[#E5C65C] font-semibold">{t('Resumen de cita:', 'Selected slot:')}</p>
                    <p className="font-mono-code font-bold">{selectedDate} · {selectedSlot} ET</p>
                  </div>
                )}

                {bookingError && (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 flex items-center gap-2 text-xs text-rose-800">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{bookingError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#C9A227] via-[#E5C65C] to-[#C9A227] text-[#061024] font-bold text-sm hover:brightness-105 disabled:opacity-60 transition cursor-pointer shadow-xl"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {t('Confirmar Cita en Washington, D.C.', 'Confirm Washington, D.C. Appointment')}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
      </CitizenGate>
    </div>
  );
};
