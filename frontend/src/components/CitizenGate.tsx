import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Loader2,
  LogIn,
  LogOut,
  MailCheck,
  RefreshCw,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useCitizenAuth } from '../contexts/CitizenAuthContext';
import { ApiError } from '../lib/api';
import { cn } from '../lib/utils';

interface CitizenGateProps {
  titleEs?: string;
  titleEn?: string;
  subtitleEs?: string;
  subtitleEn?: string;
  children: React.ReactNode;
}

const fieldCls =
  'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B1B3B] focus:ring-2 focus:ring-[#C9A227]/30 outline-none transition';

export const CitizenGate: React.FC<CitizenGateProps> = ({
  titleEs = 'Verificación de Identidad Consular',
  titleEn = 'Consular Identity Verification',
  subtitleEs = 'Para llenar el Censo Consular (RCU) y agendar citas de trámites, debe crear su cuenta personal y verificar su correo electrónico con un código OTP de 6 dígitos.',
  subtitleEn = 'To complete the Consular Census (RCU) and book appointments, you must create a personal account and verify your email address with a 6-digit OTP code.',
  children,
}) => {
  const { t } = useLanguage();
  const { citizen, loading, devOtpPreview, register, login, verifyOtp, resendOtp, logout } =
    useCitizenAuth();

  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  // Register fields
  const [regForm, setRegForm] = useState({
    first_names: '',
    last_names: '',
    document_number: '',
    phone: '',
    email: '',
    password: '',
    password_confirmation: '',
  });

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // OTP state
  const [otpCode, setOtpCode] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  if (loading) {
    return (
      <div className="min-h-[45vh] flex flex-col items-center justify-center gap-3 py-20 text-slate-500">
        <Loader2 className="h-7 w-7 animate-spin text-[#C9A227]" />
        <p className="text-sm">{t('Verificando sesión consular...', 'Checking consular session...')}</p>
      </div>
    );
  }

  // Verified citizen -> unlock protected content
  if (citizen && citizen.email_verified) {
    return <>{children}</>;
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (regForm.password !== regForm.password_confirmation) {
      setError(t('Las contraseñas no coinciden.', 'Passwords do not match.'));
      return;
    }
    setBusy(true);
    try {
      const { cooldownSeconds } = await register({
        ...regForm,
        document_number: regForm.document_number.trim() || undefined,
      });
      setCooldown(cooldownSeconds);
      setInfo(
        t(
          'Cuenta creada. Hemos enviado un código OTP de 6 dígitos a su correo electrónico.',
          'Account created. We sent a 6-digit OTP code to your email address.',
        ),
      );
    } catch (err: any) {
      setError(err?.message || t('No se pudo crear la cuenta.', 'Could not create account.'));
    } finally {
      setBusy(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      await login(loginEmail, loginPassword);
    } catch (err: any) {
      setError(err?.message || t('Credenciales inválidas.', 'Invalid credentials.'));
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    const cleaned = otpCode.replace(/\D/g, '');
    if (cleaned.length !== 6) {
      setError(t('Ingrese los 6 dígitos del código OTP.', 'Enter the 6-digit OTP code.'));
      return;
    }
    setBusy(true);
    try {
      await verifyOtp(cleaned);
    } catch (err: any) {
      setError(err?.message || t('Código OTP inválido.', 'Invalid OTP code.'));
    } finally {
      setBusy(false);
    }
  };

  const handleResendOtp = async () => {
    setError(null);
    setInfo(null);
    setBusy(true);
    try {
      const { cooldownSeconds } = await resendOtp();
      setCooldown(cooldownSeconds);
      setInfo(
        t(
          'Hemos enviado un nuevo código OTP a su correo electrónico. Revise también su carpeta de spam.',
          'We sent a new OTP code to your email. Please also check your spam folder.',
        ),
      );
    } catch (err: any) {
      if (err instanceof ApiError && err.retryAfter) {
        setCooldown(err.retryAfter);
      }
      setError(err?.message || t('No se pudo reenviar el código.', 'Could not resend code.'));
    } finally {
      setBusy(false);
    }
  };

  // Logged in, awaiting Email OTP verification
  if (citizen && !citizen.email_verified) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
        >
          <div className="ambient-mesh text-white p-7 space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs font-semibold">
              <MailCheck className="h-3.5 w-3.5" />
              {t('Paso obligatorio · Verificación OTP', 'Required Step · OTP Verification')}
            </div>
            <h2 className="text-2xl font-bold">
              {t('Verifique su correo electrónico', 'Verify Your Email Address')}
            </h2>
            <p className="text-sm text-slate-300">
              {t('Enviamos un código de 6 dígitos a ', 'We sent a 6-digit code to ')}
              <strong className="text-[#E5C65C]">{citizen.email}</strong>
            </p>
          </div>

          <form onSubmit={handleVerifyOtp} className="p-7 space-y-5">
            {devOtpPreview && (
              <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 text-xs text-amber-900">
                <p className="font-semibold">
                  {t('Modo desarrollo local (MAIL_MAILER=log):', 'Local dev mode (MAIL_MAILER=log):')}
                </p>
                <p className="mt-1">
                  {t('Código OTP generado:', 'Generated OTP code:')}{' '}
                  <span className="font-mono-code font-bold text-base tracking-widest">
                    {devOtpPreview}
                  </span>
                </p>
              </div>
            )}

            {info && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 flex items-start gap-2.5 text-xs text-emerald-900">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>{info}</span>
              </div>
            )}

            {error && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 flex items-start gap-2.5 text-xs text-rose-800">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                {t('Código de verificación de 6 dígitos (OTP)', '6-Digit Verification Code (OTP)')}
              </label>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                className="w-full rounded-2xl border-2 border-slate-300 bg-slate-50 px-4 py-4 text-center font-mono-code text-3xl font-extrabold tracking-[0.45em] text-[#0B1B3B] focus:border-[#C9A227] focus:bg-white outline-none transition"
              />
              <p className="text-[11px] text-slate-500 mt-2 text-center">
                {t(
                  'El código expira en 10 minutos. Revise su bandeja de entrada o correo no deseado (Spam).',
                  'The code expires in 10 minutes. Check your inbox or spam folder.',
                )}
              </p>
            </div>

            <button
              type="submit"
              disabled={busy || otpCode.length !== 6}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#C9A227] via-[#E5C65C] to-[#C9A227] text-[#061024] font-bold text-sm hover:brightness-105 disabled:opacity-50 transition cursor-pointer shadow-lg"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
              {t('Verificar código y continuar', 'Verify code & continue')}
            </button>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
              <button
                type="button"
                disabled={busy || cooldown > 0}
                onClick={handleResendOtp}
                className="inline-flex items-center gap-1.5 font-semibold text-[#0B1B3B] hover:text-[#C9A227] disabled:text-slate-400 cursor-pointer disabled:cursor-not-allowed"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {cooldown > 0
                  ? t(`Reenviar en ${cooldown}s`, `Resend in ${cooldown}s`)
                  : t('Reenviar código OTP', 'Resend OTP code')}
              </button>

              <button
                type="button"
                onClick={() => logout()}
                className="inline-flex items-center gap-1.5 text-slate-500 hover:text-rose-600 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                {t('Usar otro correo', 'Use another email')}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    );
  }

  // Unauthenticated -> Login / Register card
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
      >
        <div className="ambient-mesh text-white p-7 sm:p-8 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#E5C65C] text-xs font-semibold">
            <ShieldCheck className="h-3.5 w-3.5" />
            {t('Seguridad e Identidad Verificada', 'Verified Security & Identity')}
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold">{t(titleEs, titleEn)}</h2>
          <p className="text-sm text-slate-300 leading-relaxed">{t(subtitleEs, subtitleEn)}</p>

          <div className="inline-flex rounded-full glass-dark p-1 pt-1 mt-2">
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={cn(
                'inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer',
                mode === 'register' ? 'bg-[#C9A227] text-[#061024]' : 'text-slate-200 hover:text-white',
              )}
            >
              <UserPlus className="h-4 w-4" />
              {t('Crear Cuenta Nueva', 'Create Account')}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={cn(
                'inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer',
                mode === 'login' ? 'bg-[#C9A227] text-[#061024]' : 'text-slate-200 hover:text-white',
              )}
            >
              <LogIn className="h-4 w-4" />
              {t('Ya tengo cuenta', 'Sign In')}
            </button>
          </div>
        </div>

        <div className="p-7 sm:p-8">
          {error && (
            <div className="mb-5 rounded-xl bg-rose-50 border border-rose-200 p-3.5 flex items-start gap-2.5 text-xs text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'register' ? (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t('Nombre(s) *', 'First Name(s) *')}
                  </label>
                  <input
                    required
                    className={fieldCls}
                    placeholder="María Gabriela"
                    value={regForm.first_names}
                    onChange={(e) => setRegForm({ ...regForm, first_names: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t('Apellido(s) *', 'Last Name(s) *')}
                  </label>
                  <input
                    required
                    className={fieldCls}
                    placeholder="Pérez Gómez"
                    value={regForm.last_names}
                    onChange={(e) => setRegForm({ ...regForm, last_names: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t('Cédula o Pasaporte (opcional)', 'Cédula or Passport (optional)')}
                  </label>
                  <input
                    className={fieldCls}
                    placeholder="V-20.123.456"
                    value={regForm.document_number}
                    onChange={(e) => setRegForm({ ...regForm, document_number: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t('Teléfono en EE. UU. *', 'U.S. Phone *')}
                  </label>
                  <input
                    required
                    className={fieldCls}
                    placeholder="+1 (202) 555-0145"
                    value={regForm.phone}
                    onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t('Correo electrónico real * (recibirá código OTP)', 'Real Email Address * (will receive OTP code)')}
                </label>
                <input
                  required
                  type="email"
                  className={fieldCls}
                  placeholder="nombre@correo.com"
                  value={regForm.email}
                  onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t('Contraseña * (mín. 8 caracteres)', 'Password * (min 8 chars)')}
                  </label>
                  <input
                    required
                    type="password"
                    minLength={8}
                    className={fieldCls}
                    value={regForm.password}
                    onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t('Confirmar contraseña *', 'Confirm password *')}
                  </label>
                  <input
                    required
                    type="password"
                    minLength={8}
                    className={fieldCls}
                    value={regForm.password_confirmation}
                    onChange={(e) => setRegForm({ ...regForm, password_confirmation: e.target.value })}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#C9A227] via-[#E5C65C] to-[#C9A227] text-[#061024] font-bold text-sm hover:brightness-105 disabled:opacity-60 transition cursor-pointer shadow-lg"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                {t('Crear cuenta y enviar código OTP', 'Create account & send OTP code')}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t('Correo electrónico *', 'Email Address *')}
                </label>
                <input
                  required
                  type="email"
                  className={fieldCls}
                  placeholder="nombre@correo.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t('Contraseña *', 'Password *')}
                </label>
                <input
                  required
                  type="password"
                  className={fieldCls}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#0B1B3B] text-white font-bold text-sm hover:bg-[#132C60] disabled:opacity-60 transition cursor-pointer shadow-lg"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4 text-[#E5C65C]" />}
                {t('Iniciar Sesión', 'Sign In')}
              </button>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
};
