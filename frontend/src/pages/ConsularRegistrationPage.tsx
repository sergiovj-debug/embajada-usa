import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Camera,
  CheckCircle2,
  Download,
  FileCheck2,
  FileUp,
  Info,
  Loader2,
  RotateCcw,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useCitizenAuth } from '../contexts/CitizenAuthContext';
import { API_BASE_URL, ApiError, apiRequest, getCitizenToken } from '../lib/api';
import { US_STATES, VENEZUELA_STATES } from '../lib/geoData';
import { calculateAgeFromBirthDate, cn } from '../lib/utils';
import { SignaturePad } from '../components/SignaturePad';
import { CitizenGate } from '../components/CitizenGate';

const DRAFT_KEY = 've_usa_rcu_draft_v1';

interface RcuFormState {
  first_names: string;
  last_names: string;
  birth_place: string;
  birth_date: string;
  age: number;
  marital_status: string;
  phones: string;
  email: string;
  cedula_number: string;
  passport_number: string;
  passport_issuing_country: string;
  passport_issue_date: string;
  passport_expiry_date: string;
  is_ivss_pensioner: boolean;
  venezuelan_status: 'birth' | 'naturalization';
  naturalization_date: string;
  gaceta_number: string;
  migratory_status: 'tourist' | 'temporary_resident' | 'permanent_resident' | 'us_citizen_dual';
  other_nationality: string;
  academic_level: string;
  profession: string;
  current_occupation: string;
  has_children: boolean;
  daughters_count: number;
  sons_count: number;
  workplace: string;
  face_shape: 'oval' | 'round' | 'square';
  hair_color: string;
  eye_color: string;
  distinguishing_marks: string;
  us_entry_date: string;
  us_state: string;
  us_region: string;
  us_county: string;
  us_city: string;
  us_address: string;
  us_zip_code: string;
  us_landline: string;
  us_mobile: string;
  us_emergency_name: string;
  us_emergency_relationship: string;
  us_emergency_id: string;
  us_emergency_landline: string;
  us_emergency_mobile: string;
  ve_state: string;
  ve_city: string;
  ve_address: string;
  ve_zip_code: string;
  ve_landline: string;
  ve_mobile: string;
  ve_emergency_name: string;
  ve_emergency_relationship: string;
  ve_emergency_id: string;
  ve_emergency_landline: string;
  ve_emergency_mobile: string;
  born_abroad_without_cedula: boolean;
  has_us_residence_doc: boolean;
  signature_data: string;
}

const INITIAL_FORM: RcuFormState = {
  first_names: '',
  last_names: '',
  birth_place: '',
  birth_date: '',
  age: 0,
  marital_status: 'Soltero/a',
  phones: '',
  email: '',
  cedula_number: '',
  passport_number: '',
  passport_issuing_country: 'Venezuela',
  passport_issue_date: '',
  passport_expiry_date: '',
  is_ivss_pensioner: false,
  venezuelan_status: 'birth',
  naturalization_date: '',
  gaceta_number: '',
  migratory_status: 'temporary_resident',
  other_nationality: '',
  academic_level: 'Universitario',
  profession: '',
  current_occupation: '',
  has_children: false,
  daughters_count: 0,
  sons_count: 0,
  workplace: '',
  face_shape: 'oval',
  hair_color: '',
  eye_color: '',
  distinguishing_marks: '',
  us_entry_date: '',
  us_state: 'District of Columbia',
  us_region: 'Capital Region (HQ)',
  us_county: '',
  us_city: '',
  us_address: '',
  us_zip_code: '',
  us_landline: '',
  us_mobile: '',
  us_emergency_name: '',
  us_emergency_relationship: '',
  us_emergency_id: '',
  us_emergency_landline: '',
  us_emergency_mobile: '',
  ve_state: 'Distrito Capital',
  ve_city: '',
  ve_address: '',
  ve_zip_code: '',
  ve_landline: '',
  ve_mobile: '',
  ve_emergency_name: '',
  ve_emergency_relationship: '',
  ve_emergency_id: '',
  ve_emergency_landline: '',
  ve_emergency_mobile: '',
  born_abroad_without_cedula: false,
  has_us_residence_doc: false,
  signature_data: '',
};

const inputCls =
  'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B1B3B] focus:ring-2 focus:ring-[#C9A227]/30 outline-none transition';
const labelCls = 'block text-xs font-semibold text-slate-700 mb-1.5';

export const ConsularRegistrationPage: React.FC = () => {
  const { t } = useLanguage();
  const { citizen, registration, refreshProfile } = useCitizenAuth();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<RcuFormState>(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) return { ...INITIAL_FORM, ...JSON.parse(saved) };
    } catch {
      // ignore
    }
    return INITIAL_FORM;
  });
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [docs, setDocs] = useState<Record<string, File | null>>({});
  const [stepError, setStepError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [existingSig, setExistingSig] = useState('');
  const [savingSig, setSavingSig] = useState(false);
  const [sigSavedMsg, setSigSavedMsg] = useState<string | null>(null);

  // Normalized Geo Catalogs from PostgreSQL
  const [usStatesGeo, setUsStatesGeo] = useState<Array<{ id: number; code: string; name: string; region: string }>>([]);
  const [usCountiesGeo, setUsCountiesGeo] = useState<Array<{ id: number; name: string }>>([]);
  const [usCitiesGeo, setUsCitiesGeo] = useState<Array<{ id: number; name: string; us_county_id: number | null }>>([]);
  const [veStatesGeo, setVeStatesGeo] = useState<Array<{ id: number; code: string; name: string }>>([]);
  const [veCitiesGeo, setVeCitiesGeo] = useState<Array<{ id: number; name: string }>>([]);
  const [customUsCity, setCustomUsCity] = useState(false);
  const [customVeCity, setCustomVeCity] = useState(false);

  useEffect(() => {
    apiRequest<{ data: Array<{ id: number; code: string; name: string; region: string }> }>('/geo/us-states')
      .then((res) => setUsStatesGeo(res.data || []))
      .catch(() => {});
    apiRequest<{ data: Array<{ id: number; code: string; name: string }> }>('/geo/ve-states')
      .then((res) => setVeStatesGeo(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!form.us_state) return;
    apiRequest<{ data: Array<{ id: number; name: string }> }>(
      `/geo/us-counties?state=${encodeURIComponent(form.us_state)}`,
    )
      .then((res) => setUsCountiesGeo(res.data || []))
      .catch(() => setUsCountiesGeo([]));
  }, [form.us_state]);

  useEffect(() => {
    if (!form.us_state) return;
    const countyParam = form.us_county ? `&county=${encodeURIComponent(form.us_county)}` : '';
    apiRequest<{ data: Array<{ id: number; name: string; us_county_id: number | null }> }>(
      `/geo/us-cities?state=${encodeURIComponent(form.us_state)}${countyParam}`,
    )
      .then((res) => setUsCitiesGeo(res.data || []))
      .catch(() => setUsCitiesGeo([]));
  }, [form.us_state, form.us_county]);

  useEffect(() => {
    if (!form.ve_state) return;
    apiRequest<{ data: Array<{ id: number; name: string }> }>(
      `/geo/ve-cities?state=${encodeURIComponent(form.ve_state)}`,
    )
      .then((res) => setVeCitiesGeo(res.data || []))
      .catch(() => setVeCitiesGeo([]));
  }, [form.ve_state]);
  const [result, setResult] = useState<{
    registration_code: string;
    verification_token: string;
    registered_at: string;
    pdf_url: string;
  } | null>(null);

  // Sync verified citizen account identity into form
  useEffect(() => {
    if (!citizen) return;
    setForm((prev) => ({
      ...prev,
      first_names: prev.first_names || citizen.first_names || '',
      last_names: prev.last_names || citizen.last_names || '',
      email: citizen.email,
      phones: prev.phones || citizen.phone || '',
      us_mobile: prev.us_mobile || citizen.phone || '',
      cedula_number: prev.cedula_number || citizen.document_number || '',
    }));
  }, [citizen]);

  // Autosave draft (excluding large base64 signature)
  useEffect(() => {
    try {
      const { signature_data, ...draft } = form;
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // ignore quota errors
    }
  }, [form]);

  const setField = <K extends keyof RcuFormState>(key: K, value: RcuFormState[K]) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'birth_date' && typeof value === 'string') {
        next.age = calculateAgeFromBirthDate(value);
      }
      if (key === 'us_state' && typeof value === 'string') {
        const match = usStatesGeo.find((s) => s.name === value) || US_STATES.find((s) => s.name === value);
        if (match) next.us_region = match.region;
        next.us_county = '';
        next.us_city = '';
        setCustomUsCity(false);
      }
      if (key === 'us_county') {
        next.us_city = '';
        setCustomUsCity(false);
      }
      if (key === 've_state') {
        next.ve_city = '';
        setCustomVeCity(false);
      }
      return next;
    });
    setStepError(null);
  };

  const isMinor = form.birth_date ? form.age < 18 : false;

  const steps = [
    { num: 1, title: t('Identidad y Foto', 'Identity & Photo') },
    { num: 2, title: t('Documentos y Estatus', 'Docs & Status') },
    { num: 3, title: t('Perfil y Rasgos', 'Profile & Traits') },
    { num: 4, title: t('Dirección en EE. UU.', 'U.S. Address') },
    { num: 5, title: t('Dirección en Venezuela', 'Venezuela Address') },
    { num: 6, title: t('Recaudos y Firma', 'Uploads & Signature') },
  ];

  // Conditional 7 PDF requirements
  const docChecklist = useMemo(() => {
    return [
      {
        key: 'cedula',
        show: true,
        required: false,
        title: t('1. Copia legible de la Cédula de Identidad', '1. Legible copy of Venezuelan Cédula'),
        desc: t('Si la posee (vigente o vencida).', 'If available (valid or expired).'),
      },
      {
        key: 'passport_bio',
        show: true,
        required: true,
        title: t('2. Copia legible del Pasaporte (datos personales)', '2. Legible copy of Passport (bio data page)'),
        desc: t('Únicamente la página donde se encuentran los datos personales.', 'Only the page displaying personal data and photo.'),
      },
      {
        key: 'minor_birth_and_parents',
        show: isMinor,
        required: isMinor,
        title: t('3. Acta de nacimiento y cédula/pasaporte de ambos padres', '3. Birth certificate & ID/passport of both parents'),
        desc: t('Obligatorio para niños, niñas y adolescentes (menores de 18 años).', 'Required for minors under 18 years old.'),
      },
      {
        key: 'foreign_born_birth_cert',
        show: form.born_abroad_without_cedula,
        required: form.born_abroad_without_cedula,
        title: t('4. Partida de nacimiento (nacido fuera sin cédula)', '4. Birth certificate (born abroad without cédula)'),
        desc: t('Para venezolanos nacidos fuera del país sin cédula de identidad.', 'For citizens born outside Venezuela without a cédula.'),
      },
      {
        key: 'naturalization_gaceta',
        show: form.venezuelan_status === 'naturalization',
        required: form.venezuelan_status === 'naturalization',
        title: t('5. Gaceta Oficial o Constancia de Naturalización', '5. Official Gazette or Naturalization Certificate'),
        desc: t('Primera página (número y fecha) y página donde aparece el interesado.', 'First page (number and date) plus the page listing the applicant.'),
      },
      {
        key: 'us_residence_doc',
        show: true,
        required: false,
        title: t('6. Documento de Residencia por ambas caras', '6. U.S. Residence document (front and back)'),
        desc: t('Green Card, EAD, visa o permiso de estadía (si lo posee).', 'Green Card, EAD, visa, or status document (if applicable).'),
      },
      {
        key: 'proof_of_address',
        show: true,
        required: true,
        title: t('7. Comprobante de domicilio o residencia en EE. UU.', '7. Proof of domicile or residence in the U.S.'),
        desc: t('Factura de servicios, contrato de alquiler, banco o licencia estatal.', 'Utility bill, lease agreement, bank statement, or state ID.'),
      },
    ];
  }, [isMinor, form.born_abroad_without_cedula, form.venezuelan_status, t]);

  const validateStep = (s: number): string | null => {
    if (s === 1) {
      if (!form.first_names.trim() || !form.last_names.trim()) return t('Ingrese nombres y apellidos.', 'Enter first and last names.');
      if (!form.birth_place.trim() || !form.birth_date) return t('Complete lugar y fecha de nacimiento.', 'Complete birth place and date.');
      if (!form.phones.trim() || !form.email.includes('@')) return t('Ingrese teléfono y un correo electrónico válido.', 'Enter phone and a valid email address.');
    }
    if (s === 2) {
      if (!form.passport_number.trim() || !form.passport_issuing_country.trim()) return t('Ingrese número y país emisor del pasaporte.', 'Enter passport number and issuing country.');
      if (!form.passport_issue_date || !form.passport_expiry_date) return t('Ingrese fechas de expedición y caducidad del pasaporte.', 'Enter passport issue and expiry dates.');
      if (form.venezuelan_status === 'naturalization' && (!form.naturalization_date || !form.gaceta_number.trim())) {
        return t('Para naturalizados, indique fecha de naturalización y número de Gaceta Oficial.', 'For naturalized citizens, provide naturalization date and Gazette number.');
      }
    }
    if (s === 3) {
      if (!form.academic_level.trim() || !form.profession.trim() || !form.current_occupation.trim()) {
        return t('Complete nivel académico, profesión y ocupación actual.', 'Complete academic level, profession, and current occupation.');
      }
      if (!form.hair_color.trim() || !form.eye_color.trim()) {
        return t('Indique color de cabello y color de ojos.', 'Indicate hair color and eye color.');
      }
    }
    if (s === 4) {
      if (!form.us_entry_date || !form.us_city.trim() || !form.us_address.trim() || !form.us_zip_code.trim() || !form.us_mobile.trim()) {
        return t('Complete todos los campos obligatorios de su dirección en EE. UU.', 'Complete all required U.S. address fields.');
      }
      if (!form.us_emergency_name.trim() || !form.us_emergency_relationship.trim() || !form.us_emergency_mobile.trim()) {
        return t('Complete los datos del contacto de emergencia en EE. UU.', 'Complete your U.S. emergency contact details.');
      }
    }
    if (s === 5) {
      if (!form.ve_city.trim() || !form.ve_address.trim() || !form.ve_mobile.trim()) {
        return t('Complete todos los campos obligatorios de su dirección en Venezuela.', 'Complete all required Venezuela address fields.');
      }
      if (!form.ve_emergency_name.trim() || !form.ve_emergency_relationship.trim() || !form.ve_emergency_mobile.trim()) {
        return t('Complete los datos del contacto de emergencia en Venezuela.', 'Complete your Venezuela emergency contact details.');
      }
    }
    return null;
  };

  const nextStep = () => {
    const err = validateStep(step);
    if (err) {
      setStepError(err);
      return;
    }
    setStepError(null);
    setStep((s) => Math.min(6, s + 1));
    window.scrollTo({ top: 180, behavior: 'smooth' });
  };

  const handlePhotoChange = (file: File | null) => {
    setPhoto(file);
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setPhotoPreview(reader.result as string);
      reader.readAsDataURL(file);
    } else {
      setPhotoPreview(null);
    }
  };

  const handleSaveExistingSignature = async () => {
    if (!existingSig) return;
    setSavingSig(true);
    setSigSavedMsg(null);
    try {
      await apiRequest('/consular-registrations/mine/signature', {
        method: 'PATCH',
        auth: 'citizen',
        body: JSON.stringify({ signature_data: existingSig }),
      });
      await refreshProfile();
      setSigSavedMsg(
        t(
          '¡Firma guardada! Vuelve a descargar tu Planilla Oficial PDF para verla incluida.',
          'Signature saved! Download your Official PDF Form again to see it included.',
        ),
      );
    } finally {
      setSavingSig(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    for (let s = 1; s <= 5; s++) {
      const err = validateStep(s);
      if (err) {
        setStep(s);
        setStepError(err);
        return;
      }
    }
    if (!form.signature_data) {
      setStep(6);
      setStepError(
        t(
          'Por favor dibuje su firma digital en el recuadro antes de enviar y generar la planilla PDF.',
          'Please draw your digital signature in the box before submitting and generating the PDF form.',
        ),
      );
      return;
    }

    setSubmitting(true);
    setStepError(null);

    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (typeof v === 'boolean') fd.append(k, v ? '1' : '0');
        else fd.append(k, String(v ?? ''));
      });
      fd.append('is_minor', isMinor ? '1' : '0');
      if (photo) fd.append('photo', photo);
      Object.entries(docs).forEach(([docKey, file]) => {
        if (file) fd.append(`documents[${docKey}]`, file);
      });

      const token = getCitizenToken();
      const res = await fetch(`${API_BASE_URL}/consular-registrations`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: fd,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const firstErr = json?.errors ? (Object.values(json.errors)[0] as string[])?.[0] : null;
        throw new ApiError(firstErr || json?.message || 'Error al enviar el registro', res.status);
      }

      localStorage.removeItem(DRAFT_KEY);
      setResult(json.data);
      await refreshProfile().catch(() => {});
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setStepError(err?.message || t('Error al procesar el formulario.', 'Error submitting the form.'));
    } finally {
      setSubmitting(false);
    }
  };

  const resetDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    setForm(INITIAL_FORM);
    setDocs({});
    setPhoto(null);
    setPhotoPreview(null);
    setStep(1);
    setStepError(null);
  };

  const activeSummary =
    result ||
    (registration && registration.status !== 'needs_correction'
      ? {
          registration_code: registration.registration_code,
          verification_token: registration.verification_token,
          registered_at: registration.registered_at,
          pdf_url: registration.pdf_url,
        }
      : null);

  if (citizen?.email_verified && activeSummary) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden"
        >
          <div className="ambient-mesh text-white p-8 text-center space-y-3">
            <div className="h-14 w-14 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h1 className="text-3xl font-bold">
              {t('¡Registro Consular Completado!', 'Consular Registration Complete!')}
            </h1>
            <p className="text-slate-300 text-sm max-w-lg mx-auto">
              {t(
                'Guarde su código oficial RCU y descargue su planilla en PDF con código QR para futuras citas en Washington, D.C.',
                'Save your official RCU code and download your QR-verified PDF form for future appointments in Washington, D.C.',
              )}
            </p>
          </div>

          <div className="p-8 space-y-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6 p-5 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="space-y-1 text-center sm:text-left">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {t('Código Oficial RCU', 'Official RCU Code')}
                </p>
                <p className="font-mono-code text-2xl font-bold text-[#0B1B3B]">
                  {activeSummary.registration_code}
                </p>
                <p className="text-xs text-slate-500">
                  {t('Fecha de registro:', 'Registration date:')} {activeSummary.registered_at}
                </p>
              </div>
              <div className="p-3 bg-white rounded-2xl border border-slate-200 shadow-sm">
                <QRCodeSVG
                  value={`${window.location.origin}/verificar/${activeSummary.registration_code}`}
                  size={104}
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              <a
                href={activeSummary.pdf_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#0B1B3B] text-white font-semibold text-sm hover:bg-[#132C60] transition shadow-lg"
              >
                <Download className="h-4 w-4 text-[#E5C65C]" />
                {t('Descargar Planilla Oficial PDF', 'Download Official PDF Form')}
              </a>
              <Link
                to={`/citas?rcu=${activeSummary.registration_code}`}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#C9A227] via-[#E5C65C] to-[#C9A227] text-[#061024] font-bold text-sm hover:brightness-105 transition"
              >
                <Calendar className="h-4 w-4" />
                {t('Agendar Cita Ahora', 'Book Appointment Now')}
              </Link>
            </div>

            <div className="pt-5 border-t border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#0B1B3B]">
                  {t('Firma del Solicitante en la Planilla PDF', 'Applicant Signature on Official PDF')}
                </h2>
                <span className="text-xs font-semibold text-slate-500">
                  {registration?.has_signature
                    ? t('Firma registrada (puede actualizarla)', 'Signature on file (you may update it)')
                    : t('Falta firma digital — dibújela abajo', 'Signature missing — draw below')}
                </span>
              </div>
              <SignaturePad value={existingSig} onChange={setExistingSig} />
              {sigSavedMsg && (
                <p className="text-xs font-semibold text-emerald-700">{sigSavedMsg}</p>
              )}
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!existingSig || savingSig}
                  onClick={handleSaveExistingSignature}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B1B3B] text-white text-xs font-semibold hover:bg-[#132C60] disabled:opacity-50 transition cursor-pointer"
                >
                  {savingSig && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {t('Guardar Firma en mi Planilla PDF', 'Save Signature to My PDF Form')}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <section className="ambient-mesh text-white py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-dark text-xs font-semibold text-[#E5C65C]">
              <UserCheck className="h-3.5 w-3.5" />
              {t('Trámite Gratuito · Verificado con OTP', 'Free Service · OTP Verified')}
            </span>
            {citizen?.email_verified && (
              <button
                type="button"
                onClick={resetDraft}
                className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t('Reiniciar borrador', 'Reset draft')}
              </button>
            )}
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold">
            {t('Registro Consular Único (RCU)', 'Single Consular Registration (RCU)')}
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-3xl">
            {t(
              'Complete los 6 pasos del formulario oficial. Sus datos se guardan automáticamente como borrador local mientras llena la planilla. Al finalizar obtendrá su PDF oficial con QR listo para huella dactilar presencial.',
              'Complete all 6 steps of the official form. Your progress auto-saves locally as a draft. Upon submission you will receive your official QR-coded PDF ready for in-person fingerprinting.',
            )}
          </p>
        </div>
      </section>

      <CitizenGate
        titleEs="Cree su cuenta y verifique su correo (OTP)"
        titleEn="Create Your Account & Verify Your Email (OTP)"
        subtitleEs="Por seguridad consular, para llenar el Censo / Registro Consular Único (RCU) primero debe registrarse y confirmar que su correo electrónico es real mediante un código OTP de 6 dígitos."
        subtitleEn="For consular security, you must first create an account and confirm your real email address with a 6-digit OTP code before filling out the Consular Registration (RCU)."
      >

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        {/* Progress Stepper */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200 shadow-sm">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {steps.map((s) => {
              const active = step === s.num;
              const done = step > s.num;
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => s.num < step && setStep(s.num)}
                  className={cn(
                    'flex flex-col items-center text-center gap-1.5 p-2 rounded-2xl transition',
                    active && 'bg-[#0B1B3B] text-white',
                    done && 'bg-emerald-50 text-emerald-800 cursor-pointer hover:bg-emerald-100',
                    !active && !done && 'text-slate-400 cursor-default',
                  )}
                >
                  <span
                    className={cn(
                      'h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold',
                      active && 'bg-[#C9A227] text-[#061024]',
                      done && 'bg-emerald-600 text-white',
                      !active && !done && 'bg-slate-200 text-slate-500',
                    )}
                  >
                    {done ? '✓' : s.num}
                  </span>
                  <span className="text-[11px] font-semibold leading-tight">{s.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Form Card */}
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-9 border border-slate-200 shadow-sm space-y-6">
          {stepError && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-center gap-2.5 text-sm text-rose-800">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{stepError}</span>
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.22 }}
              className="space-y-6"
            >
              {/* STEP 1: Identity & Photo */}
              {step === 1 && (
                <div className="space-y-5">
                  <h2 className="text-2xl font-bold text-slate-900">
                    {t('Paso 1 — Datos Personales y Fotografía', 'Step 1 — Personal Information & Photo')}
                  </h2>

                  <div className="grid md:grid-cols-12 gap-6 items-start">
                    <div className="md:col-span-3 flex flex-col items-center gap-3">
                      <div className="w-32 h-40 rounded-2xl border-2 border-dashed border-[#C9A227] bg-slate-50 flex flex-col items-center justify-center overflow-hidden text-slate-400">
                        {photoPreview ? (
                          <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                          <>
                            <Camera className="h-7 w-7 mb-1.5 text-[#C9A227]" />
                            <span className="text-[11px] font-medium text-center px-2">
                              {t('Foto reciente fondo blanco', 'Recent photo white bg')}
                            </span>
                          </>
                        )}
                      </div>
                      <label className="px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 cursor-pointer transition">
                        {t('Subir foto (JPG/PNG)', 'Upload photo (JPG/PNG)')}
                        <input
                          type="file"
                          accept="image/jpeg,image/png"
                          className="hidden"
                          onChange={(e) => handlePhotoChange(e.target.files?.[0] || null)}
                        />
                      </label>
                    </div>

                    <div className="md:col-span-9 grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelCls}>{t('Nombre(s) *', 'First Name(s) *')}</label>
                        <input className={inputCls} value={form.first_names} onChange={(e) => setField('first_names', e.target.value)} />
                      </div>
                      <div>
                        <label className={labelCls}>{t('Apellido(s) *', 'Last Name(s) *')}</label>
                        <input className={inputCls} value={form.last_names} onChange={(e) => setField('last_names', e.target.value)} />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelCls}>{t('Lugar de Nacimiento *', 'Place of Birth *')}</label>
                        <input className={inputCls} placeholder={t('Ej. Caracas, Distrito Capital, Venezuela', 'e.g. Caracas, Distrito Capital, Venezuela')} value={form.birth_place} onChange={(e) => setField('birth_place', e.target.value)} />
                      </div>
                      <div>
                        <label className={labelCls}>{t('Fecha de Nacimiento *', 'Date of Birth *')}</label>
                        <input type="date" className={inputCls} value={form.birth_date} onChange={(e) => setField('birth_date', e.target.value)} />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className={labelCls}>{t('Edad (auto)', 'Age (auto)')}</label>
                          <input type="number" readOnly className={cn(inputCls, 'bg-slate-100')} value={form.age} />
                        </div>
                        <div>
                          <label className={labelCls}>{t('Estado civil *', 'Marital Status *')}</label>
                          <select className={inputCls} value={form.marital_status} onChange={(e) => setField('marital_status', e.target.value)}>
                            <option value="Soltero/a">{t('Soltero/a', 'Single')}</option>
                            <option value="Casado/a">{t('Casado/a', 'Married')}</option>
                            <option value="Divorciado/a">{t('Divorciado/a', 'Divorced')}</option>
                            <option value="Viudo/a">{t('Viudo/a', 'Widowed')}</option>
                          </select>
                        </div>
                      </div>
                      <div>
                        <label className={labelCls}>{t('Teléfono(s) *', 'Phone Number(s) *')}</label>
                        <input className={inputCls} placeholder="+1 (202) 555-0100" value={form.phones} onChange={(e) => setField('phones', e.target.value)} />
                      </div>
                      <div>
                        <label className={labelCls}>{t('Correo electrónico *', 'Email Address *')}</label>
                        <input type="email" className={inputCls} placeholder="nombre@correo.com" value={form.email} onChange={(e) => setField('email', e.target.value)} />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: Documents, IVSS, Nationality & Migration */}
              {step === 2 && (
                <div className="space-y-5">
                  <h2 className="text-2xl font-bold text-slate-900">
                    {t('Paso 2 — Documentación, Nacionalidad y Estatus Migratorio', 'Step 2 — Documents, Nationality & Migration Status')}
                  </h2>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>{t('Cédula de Identidad N° (si posee)', 'Venezuelan ID / Cédula (if available)')}</label>
                      <input className={inputCls} placeholder="V-12.345.678" value={form.cedula_number} onChange={(e) => setField('cedula_number', e.target.value)} />
                    </div>
                    <div className="flex items-end pb-2">
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={form.born_abroad_without_cedula}
                          onChange={(e) => setField('born_abroad_without_cedula', e.target.checked)}
                          className="h-4 w-4 accent-[#0B1B3B]"
                        />
                        {t('Nacido(a) fuera de Venezuela sin cédula', 'Born abroad without Venezuelan cédula')}
                      </label>
                    </div>
                    <div>
                      <label className={labelCls}>{t('Pasaporte N° *', 'Passport No. *')}</label>
                      <input className={inputCls} value={form.passport_number} onChange={(e) => setField('passport_number', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>{t('País emisor *', 'Issuing Country *')}</label>
                      <input className={inputCls} value={form.passport_issuing_country} onChange={(e) => setField('passport_issuing_country', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>{t('Fecha de expedición *', 'Issue Date *')}</label>
                      <input type="date" className={inputCls} value={form.passport_issue_date} onChange={(e) => setField('passport_issue_date', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>{t('Fecha de caducidad *', 'Expiry Date *')}</label>
                      <input type="date" className={inputCls} value={form.passport_expiry_date} onChange={(e) => setField('passport_expiry_date', e.target.value)} />
                    </div>
                  </div>

                  {/* IVSS Pensioner */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-4">
                    <span className="text-sm font-semibold text-slate-800">
                      {t('¿Es usted pensionado del IVSS?', 'Are you an IVSS pensioner?')}
                    </span>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => setField('is_ivss_pensioner', true)}
                        className={cn('px-4 py-1.5 rounded-full text-xs font-bold border cursor-pointer', form.is_ivss_pensioner ? 'bg-[#0B1B3B] text-white border-[#0B1B3B]' : 'bg-white text-slate-600 border-slate-300')}
                      >
                        {t('SÍ', 'YES')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setField('is_ivss_pensioner', false)}
                        className={cn('px-4 py-1.5 rounded-full text-xs font-bold border cursor-pointer', !form.is_ivss_pensioner ? 'bg-[#0B1B3B] text-white border-[#0B1B3B]' : 'bg-white text-slate-600 border-slate-300')}
                      >
                        NO
                      </button>
                    </div>
                  </div>

                  {/* Venezuelan Status */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                    <span className="text-sm font-semibold text-slate-800 block">
                      {t('Estatus Venezolano *', 'Venezuelan Nationality Status *')}
                    </span>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setField('venezuelan_status', 'birth')}
                        className={cn('p-3 rounded-xl border text-sm font-semibold cursor-pointer transition', form.venezuelan_status === 'birth' ? 'bg-[#0B1B3B] text-white border-[#0B1B3B]' : 'bg-white text-slate-700 border-slate-300')}
                      >
                        {t('Venezolano por Nacimiento', 'Venezuelan by Birth')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setField('venezuelan_status', 'naturalization')}
                        className={cn('p-3 rounded-xl border text-sm font-semibold cursor-pointer transition', form.venezuelan_status === 'naturalization' ? 'bg-[#0B1B3B] text-white border-[#0B1B3B]' : 'bg-white text-slate-700 border-slate-300')}
                      >
                        {t('Venezolano por Naturalización', 'Venezuelan by Naturalization')}
                      </button>
                    </div>

                    {form.venezuelan_status === 'naturalization' && (
                      <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
                        <div>
                          <label className={labelCls}>{t('Fecha de Naturalización *', 'Naturalization Date *')}</label>
                          <input type="date" className={inputCls} value={form.naturalization_date} onChange={(e) => setField('naturalization_date', e.target.value)} />
                        </div>
                        <div>
                          <label className={labelCls}>{t('Número de Gaceta Oficial *', 'Official Gazette Number *')}</label>
                          <input className={inputCls} placeholder="Ej. 39.492" value={form.gaceta_number} onChange={(e) => setField('gaceta_number', e.target.value)} />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Migratory Status */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>{t('Estatus Migratorio en EE. UU. *', 'U.S. Migratory Status *')}</label>
                      <select className={inputCls} value={form.migratory_status} onChange={(e) => setField('migratory_status', e.target.value as any)}>
                        <option value="tourist">{t('Turista', 'Tourist')}</option>
                        <option value="temporary_resident">{t('Residente Temporal', 'Temporary Resident')}</option>
                        <option value="permanent_resident">{t('Residente Permanente (Green Card)', 'Permanent Resident (Green Card)')}</option>
                        <option value="us_citizen_dual">{t('Ciudadano EE. UU. (Doble nacionalidad)', 'U.S. Citizen (Dual nationality)')}</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>{t('Otra nacionalidad (si aplica)', 'Other nationality (if applicable)')}</label>
                      <input className={inputCls} value={form.other_nationality} onChange={(e) => setField('other_nationality', e.target.value)} />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: Profile, Children & Physical Traits */}
              {step === 3 && (
                <div className="space-y-5">
                  <h2 className="text-2xl font-bold text-slate-900">
                    {t('Paso 3 — Perfil Socio-Académico, Hijos y Rasgos Físicos', 'Step 3 — Profile, Children & Physical Traits')}
                  </h2>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>{t('Nivel Académico *', 'Academic Level *')}</label>
                      <select className={inputCls} value={form.academic_level} onChange={(e) => setField('academic_level', e.target.value)}>
                        <option value="Primaria">{t('Primaria', 'Elementary')}</option>
                        <option value="Bachillerato / High School">{t('Bachillerato / High School', 'High School')}</option>
                        <option value="Técnico Superior">{t('Técnico Superior', 'Associate / Technical')}</option>
                        <option value="Universitario">{t('Universitario', 'Bachelor’s Degree')}</option>
                        <option value="Postgrado / Maestría / PhD">{t('Postgrado / Maestría / PhD', 'Graduate / PhD')}</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>{t('Profesión *', 'Profession *')}</label>
                      <input className={inputCls} value={form.profession} onChange={(e) => setField('profession', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>{t('Ocupación actual *', 'Current Occupation *')}</label>
                      <input className={inputCls} value={form.current_occupation} onChange={(e) => setField('current_occupation', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>{t('Empresa o Institución donde trabaja (si aplica)', 'Employer / Institution (if applicable)')}</label>
                      <input className={inputCls} value={form.workplace} onChange={(e) => setField('workplace', e.target.value)} />
                    </div>
                  </div>

                  {/* Children */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-sm font-semibold text-slate-800">{t('¿Posee hijos?', 'Do you have children?')}</span>
                      <div className="flex gap-3">
                        <button type="button" onClick={() => setField('has_children', true)} className={cn('px-4 py-1.5 rounded-full text-xs font-bold border cursor-pointer', form.has_children ? 'bg-[#0B1B3B] text-white border-[#0B1B3B]' : 'bg-white text-slate-600 border-slate-300')}>
                          {t('SÍ', 'YES')}
                        </button>
                        <button type="button" onClick={() => setField('has_children', false)} className={cn('px-4 py-1.5 rounded-full text-xs font-bold border cursor-pointer', !form.has_children ? 'bg-[#0B1B3B] text-white border-[#0B1B3B]' : 'bg-white text-slate-600 border-slate-300')}>
                          NO
                        </button>
                      </div>
                    </div>
                    {form.has_children && (
                      <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-200">
                        <div>
                          <label className={labelCls}>{t('N° Hijos Hembras', 'Number of Daughters')}</label>
                          <input type="number" min={0} className={inputCls} value={form.daughters_count} onChange={(e) => setField('daughters_count', Number(e.target.value))} />
                        </div>
                        <div>
                          <label className={labelCls}>{t('N° Hijos Varones', 'Number of Sons')}</label>
                          <input type="number" min={0} className={inputCls} value={form.sons_count} onChange={(e) => setField('sons_count', Number(e.target.value))} />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Physical traits */}
                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <label className={labelCls}>{t('Forma del rostro *', 'Face Shape *')}</label>
                      <select className={inputCls} value={form.face_shape} onChange={(e) => setField('face_shape', e.target.value as any)}>
                        <option value="oval">{t('Ovalado', 'Oval')}</option>
                        <option value="round">{t('Redondo', 'Round')}</option>
                        <option value="square">{t('Cuadrado', 'Square')}</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>{t('Color de cabello *', 'Hair Color *')}</label>
                      <input className={inputCls} value={form.hair_color} onChange={(e) => setField('hair_color', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>{t('Color de ojos *', 'Eye Color *')}</label>
                      <input className={inputCls} value={form.eye_color} onChange={(e) => setField('eye_color', e.target.value)} />
                    </div>
                    <div className="sm:col-span-3">
                      <label className={labelCls}>{t('Señas particulares', 'Distinguishing Marks')}</label>
                      <input className={inputCls} placeholder={t('Lunares, cicatrices, tatuajes visibles o Ninguna', 'Scars, birthmarks, tattoos, or None')} value={form.distinguishing_marks} onChange={(e) => setField('distinguishing_marks', e.target.value)} />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 4: U.S. Address & Emergency Contact */}
              {step === 4 && (
                <div className="space-y-5">
                  <h2 className="text-2xl font-bold text-slate-900">
                    {t('Paso 4 — Dirección y Emergencia en los Estados Unidos', 'Step 4 — U.S. Address & Emergency Contact')}
                  </h2>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <label className={labelCls}>{t('Fecha de ingreso a EE. UU. *', 'Date of U.S. Entry *')}</label>
                      <input type="date" className={inputCls} value={form.us_entry_date} onChange={(e) => setField('us_entry_date', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>{t('Estado / Territorio *', 'State / Territory *')}</label>
                      <select className={inputCls} value={form.us_state} onChange={(e) => setField('us_state', e.target.value)}>
                        {(usStatesGeo.length > 0 ? usStatesGeo : US_STATES).map((st) => (
                          <option key={st.code} value={st.name}>{st.name} ({st.code})</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>{t('Región (auto)', 'Region (auto)')}</label>
                      <input readOnly className={cn(inputCls, 'bg-slate-100 text-slate-600')} value={form.us_region} />
                    </div>
                    <div>
                      <label className={labelCls}>{t('Condado (County) *', 'County *')}</label>
                      <select className={inputCls} value={form.us_county} onChange={(e) => setField('us_county', e.target.value)}>
                        <option value="">{t('Seleccione condado...', 'Select county...')}</option>
                        {usCountiesGeo.map((c) => (
                          <option key={c.id} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>{t('Ciudad *', 'City *')}</label>
                      {!customUsCity && usCitiesGeo.length > 0 ? (
                        <select
                          className={inputCls}
                          value={usCitiesGeo.some((c) => c.name === form.us_city) ? form.us_city : ''}
                          onChange={(e) => {
                            if (e.target.value === '__OTHER__') {
                              setCustomUsCity(true);
                              setField('us_city', '');
                            } else {
                              setField('us_city', e.target.value);
                            }
                          }}
                        >
                          <option value="">{t('Seleccione ciudad...', 'Select city...')}</option>
                          {usCitiesGeo.map((c) => (
                            <option key={c.id} value={c.name}>{c.name}</option>
                          ))}
                          <option value="__OTHER__">{t('Otra ciudad (escribir manualmente)...', 'Other city (type manually)...')}</option>
                        </select>
                      ) : (
                        <div className="space-y-1">
                          <input className={inputCls} value={form.us_city} onChange={(e) => setField('us_city', e.target.value)} placeholder={t('Nombre de la ciudad', 'City name')} />
                          {usCitiesGeo.length > 0 && (
                            <button type="button" onClick={() => setCustomUsCity(false)} className="text-[11px] font-semibold text-[#0B1B3B] underline cursor-pointer">
                              {t('Volver a la lista oficial', 'Back to official list')}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                    <div>
                      <label className={labelCls}>{t('Dirección completa *', 'Street Address *')}</label>
                      <input className={inputCls} value={form.us_address} onChange={(e) => setField('us_address', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>{t('Código Postal (ZIP) *', 'ZIP Code *')}</label>
                      <input className={inputCls} value={form.us_zip_code} onChange={(e) => setField('us_zip_code', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>{t('Teléfono fijo', 'Landline')}</label>
                      <input className={inputCls} value={form.us_landline} onChange={(e) => setField('us_landline', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>{t('Móvil *', 'Mobile Phone *')}</label>
                      <input className={inputCls} value={form.us_mobile} onChange={(e) => setField('us_mobile', e.target.value)} />
                    </div>
                  </div>

                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                    <h3 className="font-bold text-slate-900 text-sm font-sans">
                      {t('En caso de emergencia en EE. UU., llamar a:', 'In case of emergency in the U.S., contact:')}
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelCls}>{t('Nombre completo *', 'Full Name *')}</label>
                        <input className={inputCls} value={form.us_emergency_name} onChange={(e) => setField('us_emergency_name', e.target.value)} />
                      </div>
                      <div>
                        <label className={labelCls}>{t('Vínculo *', 'Relationship *')}</label>
                        <input className={inputCls} value={form.us_emergency_relationship} onChange={(e) => setField('us_emergency_relationship', e.target.value)} />
                      </div>
                      <div>
                        <label className={labelCls}>{t('C.I. / ID', 'National ID / License')}</label>
                        <input className={inputCls} value={form.us_emergency_id} onChange={(e) => setField('us_emergency_id', e.target.value)} />
                      </div>
                      <div>
                        <label className={labelCls}>{t('Tel. fijo', 'Landline')}</label>
                        <input className={inputCls} value={form.us_emergency_landline} onChange={(e) => setField('us_emergency_landline', e.target.value)} />
                      </div>
                      <div>
                        <label className={labelCls}>{t('Móvil *', 'Mobile Phone *')}</label>
                        <input className={inputCls} value={form.us_emergency_mobile} onChange={(e) => setField('us_emergency_mobile', e.target.value)} />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 5: Venezuela Address & Emergency Contact */}
              {step === 5 && (
                <div className="space-y-5">
                  <h2 className="text-2xl font-bold text-slate-900">
                    {t('Paso 5 — Dirección y Emergencia en Venezuela', 'Step 5 — Venezuela Address & Emergency Contact')}
                  </h2>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>{t('Estado *', 'State *')}</label>
                      <select className={inputCls} value={form.ve_state} onChange={(e) => setField('ve_state', e.target.value)}>
                        {(veStatesGeo.length > 0 ? veStatesGeo.map((s) => s.name) : VENEZUELA_STATES).map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>{t('Ciudad *', 'City *')}</label>
                      {!customVeCity && veCitiesGeo.length > 0 ? (
                        <select
                          className={inputCls}
                          value={veCitiesGeo.some((c) => c.name === form.ve_city) ? form.ve_city : ''}
                          onChange={(e) => {
                            if (e.target.value === '__OTHER__') {
                              setCustomVeCity(true);
                              setField('ve_city', '');
                            } else {
                              setField('ve_city', e.target.value);
                            }
                          }}
                        >
                          <option value="">{t('Seleccione ciudad...', 'Select city...')}</option>
                          {veCitiesGeo.map((c) => (
                            <option key={c.id} value={c.name}>{c.name}</option>
                          ))}
                          <option value="__OTHER__">{t('Otra ciudad (escribir manualmente)...', 'Other city (type manually)...')}</option>
                        </select>
                      ) : (
                        <div className="space-y-1">
                          <input className={inputCls} value={form.ve_city} onChange={(e) => setField('ve_city', e.target.value)} placeholder={t('Nombre de la ciudad', 'City name')} />
                          {veCitiesGeo.length > 0 && (
                            <button type="button" onClick={() => setCustomVeCity(false)} className="text-[11px] font-semibold text-[#0B1B3B] underline cursor-pointer">
                              {t('Volver a la lista oficial', 'Back to official list')}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelCls}>{t('Dirección en Venezuela *', 'Address in Venezuela *')}</label>
                      <input className={inputCls} value={form.ve_address} onChange={(e) => setField('ve_address', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>{t('Código Postal', 'Postal Code')}</label>
                      <input className={inputCls} value={form.ve_zip_code} onChange={(e) => setField('ve_zip_code', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>{t('Teléfono fijo', 'Landline')}</label>
                      <input className={inputCls} value={form.ve_landline} onChange={(e) => setField('ve_landline', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>{t('Móvil *', 'Mobile Phone *')}</label>
                      <input className={inputCls} value={form.ve_mobile} onChange={(e) => setField('ve_mobile', e.target.value)} />
                    </div>
                  </div>

                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                    <h3 className="font-bold text-slate-900 text-sm font-sans">
                      {t('En caso de emergencia en Venezuela, llamar a:', 'In case of emergency in Venezuela, contact:')}
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelCls}>{t('Nombre completo *', 'Full Name *')}</label>
                        <input className={inputCls} value={form.ve_emergency_name} onChange={(e) => setField('ve_emergency_name', e.target.value)} />
                      </div>
                      <div>
                        <label className={labelCls}>{t('Vínculo *', 'Relationship *')}</label>
                        <input className={inputCls} value={form.ve_emergency_relationship} onChange={(e) => setField('ve_emergency_relationship', e.target.value)} />
                      </div>
                      <div>
                        <label className={labelCls}>{t('C.I.', 'National ID (C.I.)')}</label>
                        <input className={inputCls} value={form.ve_emergency_id} onChange={(e) => setField('ve_emergency_id', e.target.value)} />
                      </div>
                      <div>
                        <label className={labelCls}>{t('Tel. fijo', 'Landline')}</label>
                        <input className={inputCls} value={form.ve_emergency_landline} onChange={(e) => setField('ve_emergency_landline', e.target.value)} />
                      </div>
                      <div>
                        <label className={labelCls}>{t('Móvil *', 'Mobile Phone *')}</label>
                        <input className={inputCls} value={form.ve_emergency_mobile} onChange={(e) => setField('ve_emergency_mobile', e.target.value)} />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 6: Conditional 7 PDF Requirements + Signature */}
              {step === 6 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">
                      {t('Paso 6 — Recaudos Digitales y Firma', 'Step 6 — Supporting Documents & Signature')}
                    </h2>
                    <p className="text-sm text-slate-600 mt-1 flex items-center gap-1.5">
                      <Info className="h-4 w-4 text-[#C9A227]" />
                      {t(
                        'Mostramos dinámicamente los requisitos que aplican a su perfil (PDF, JPG o PNG, máx. 15 MB por archivo).',
                        'Only requirements applicable to your profile are highlighted (PDF, JPG, or PNG, max 15 MB per file).',
                      )}
                    </p>
                  </div>

                  <div className="space-y-3">
                    {docChecklist
                      .filter((item) => item.show)
                      .map((item) => {
                        const file = docs[item.key];
                        return (
                          <div
                            key={item.key}
                            className={cn(
                              'p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition',
                              file ? 'bg-emerald-50/70 border-emerald-300' : 'bg-slate-50 border-slate-200',
                            )}
                          >
                            <div className="space-y-0.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-semibold text-sm text-slate-900">{item.title}</span>
                                <span
                                  className={cn(
                                    'px-2 py-0.5 rounded-full text-[10px] font-bold uppercase',
                                    item.required ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-600',
                                  )}
                                >
                                  {item.required ? t('Recomendado / Oblig.', 'Required') : t('Si aplica', 'Optional')}
                                </span>
                              </div>
                              <p className="text-xs text-slate-600">{item.desc}</p>
                              {file && (
                                <p className="text-xs font-medium text-emerald-700 flex items-center gap-1 pt-0.5">
                                  <FileCheck2 className="h-3.5 w-3.5" />
                                  {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                                </p>
                              )}
                            </div>

                            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-300 hover:border-[#0B1B3B] text-xs font-semibold text-slate-800 cursor-pointer shrink-0 transition">
                              <FileUp className="h-4 w-4 text-[#C9A227]" />
                              {file ? t('Cambiar archivo', 'Replace file') : t('Adjuntar archivo', 'Attach file')}
                              <input
                                type="file"
                                accept=".pdf,image/jpeg,image/png"
                                className="hidden"
                                onChange={(e) => {
                                  const picked = e.target.files?.[0] || null;
                                  setDocs((prev) => ({ ...prev, [item.key]: picked }));
                                  if (item.key === 'us_residence_doc') setField('has_us_residence_doc', Boolean(picked));
                                }}
                              />
                            </label>
                          </div>
                        );
                      })}
                  </div>

                  <div className="pt-4 border-t border-slate-200 space-y-2">
                    <h3 className="text-base font-bold text-[#0B1B3B]">
                      {t('Firma del Solicitante * (se imprimirá en su planilla PDF)', 'Applicant Signature * (printed on your PDF form)')}
                    </h3>
                    <SignaturePad
                      value={form.signature_data}
                      onChange={(val) => setField('signature_data', val)}
                    />
                  </div>

                  <div className="rounded-2xl bg-[#0B1B3B]/5 border border-[#0B1B3B]/10 p-4 flex gap-3 text-xs text-slate-600">
                    <ShieldCheck className="h-5 w-5 text-[#0B1B3B] shrink-0 mt-0.5" />
                    <p>
                      {t(
                        'Declaro bajo fe de juramento que los datos suministrados son veraces. El espacio reservado para la huella dactilar en la planilla PDF se estampará de forma presencial en la Sección Consular en Washington, D.C.',
                        'I certify that all information provided is true and accurate. The fingerprint circle on the official PDF form will be stamped in person at the Washington, D.C. Consular Section.',
                      )}
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between pt-6 border-t border-slate-200">
            <button
              type="button"
              onClick={() => {
                setStepError(null);
                setStep((s) => Math.max(1, s - 1));
              }}
              disabled={step === 1}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              {t('Anterior', 'Previous')}
            </button>

            {step < 6 ? (
              <button
                type="button"
                onClick={nextStep}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0B1B3B] text-white text-sm font-semibold hover:bg-[#132C60] transition cursor-pointer shadow-lg"
              >
                {t('Siguiente paso', 'Next step')}
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-[#C9A227] via-[#E5C65C] to-[#C9A227] text-[#061024] text-sm font-bold hover:brightness-105 disabled:opacity-60 transition cursor-pointer shadow-xl"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {t('Enviar y Generar Planilla PDF', 'Submit & Generate PDF Form')}
              </button>
            )}
          </div>
        </form>
      </div>
      </CitizenGate>
    </div>
  );
};
