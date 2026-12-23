import React, { useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  MapPin,
  Plus,
  Trash2,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useCitizenAuth } from '../contexts/CitizenAuthContext';
import { CitizenGate } from '../components/CitizenGate';
import { SignaturePad } from '../components/SignaturePad';
import { apiRequest } from '../lib/api';
import type { CivilRegistryApplicationSummary } from '../types';

const inputCls =
  'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B1B3B] focus:ring-2 focus:ring-[#C9A227]/30 outline-none transition';
const labelCls = 'block text-xs font-semibold text-slate-700 mb-1';
const secCls = 'bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-4';

type CivilSlug = 'nacimiento' | 'matrimonio' | 'defuncion';

interface DescendantRow {
  full_name: string;
  id_number: string;
  age: string;
  alive: string;
}

const SLUG_TO_TYPE: Record<CivilSlug, 'birth' | 'marriage' | 'death'> = {
  nacimiento: 'birth',
  matrimonio: 'marriage',
  defuncion: 'death',
};

const SLUG_TO_PROCEDURE: Record<CivilSlug, string> = {
  nacimiento: 'acta-consular-nacimiento',
  matrimonio: 'registro-matrimonio',
  defuncion: 'registro-defuncion',
};

export const CivilRegistryFormPage: React.FC = () => {
  const { type } = useParams<{ type: string }>();
  const { t } = useLanguage();
  const { citizen, refreshProfile } = useCitizenAuth();

  if (!type || !(type in SLUG_TO_TYPE)) {
    return <Navigate to="/tramites?category=registro-civil" replace />;
  }

  const slug = type as CivilSlug;
  const apiType = SLUG_TO_TYPE[slug];

  const [formData, setFormData] = useState<Record<string, any>>({
    child_birth_country: 'Estados Unidos',
    apostille_type: 'Apostilla',
    apostille_country: 'Estados Unidos',
    mother_alive: 'Sí',
    father_alive: 'Sí',
    mother_nationality: 'Venezolana',
    father_nationality: 'Venezolana',
    mother_nationality_type: 'Originaria',
    father_nationality_type: 'Originaria',
    marriage_country: 'Estados Unidos',
    death_country: 'Estados Unidos',
    spouse_alive: 'Sí',
    contact_email: citizen?.email || '',
    contact_phone: citizen?.phone || '',
    ine: {
      birth_facility: 'Hospital',
      birth_type: 'Sencillo',
      birth_attendant: 'Médico',
      mother_ext_country: 'Estados Unidos',
      mother_literate: 'Sí',
      father_literate: 'Sí',
      mother_children_born_alive: '1',
      mother_children_alive_now: '1',
      mother_children_deceased: '0',
      mother_fetal_deaths: '0',
    },
  });

  const [descendants, setDescendants] = useState<DescendantRow[]>([]);
  const [signatureData, setSignatureData] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<CivilRegistryApplicationSummary | null>(null);

  const setField = (key: string, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const setIne = (key: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      ine: { ...(prev.ine || {}), [key]: value },
    }));
  };

  const meta = useMemo(() => {
    if (slug === 'nacimiento') {
      return {
        titleEs: 'Planilla de Registro de Nacimiento + Formulario INE',
        titleEn: 'Birth Registration Form + INE Vital Statistics Form',
        descEs:
          'Exclusivo para menores de 18 años nacidos en EE. UU., hijos de padre o madre venezolanos. Exento de aranceles consulares. Al enviar obtendrá ambos PDFs oficiales listos para imprimir.',
        descEn:
          'Exclusively for minors under 18 born in the U.S. to Venezuelan parent(s). Exempt from consular fees. Submitting generates both official printable PDFs.',
      };
    }
    if (slug === 'matrimonio') {
      return {
        titleEs: 'Planilla de Extracto / Registro de Matrimonio',
        titleEn: 'Consular Marriage Extract Application Form',
        descEs:
          'Para inserción en Venezuela de matrimonios celebrados en EE. UU. (Art. 92 y 103 del Código Civil). No genera aranceles consulares.',
        descEn:
          'For Venezuelan civil transcription of marriages celebrated in the U.S. (Art. 92 & 103 Civil Code). No consular fees apply.',
      };
    }
    return {
      titleEs: 'Planilla de Solicitud de Registro de Defunción',
      titleEn: 'Consular Death Registration Application Form',
      descEs:
        'Para ciudadanos venezolanos por nacimiento o naturalización fallecidos en EE. UU. Exento de arancel consular.',
      descEn:
        'For Venezuelan citizens by birth or naturalization who passed away in the U.S. Exempt from consular fees.',
    };
  }, [slug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const payloadData =
        apiType === 'death' ? { ...formData, descendants } : formData;

      const res = await apiRequest<{ data: CivilRegistryApplicationSummary }>(
        '/civil-registry',
        {
          method: 'POST',
          auth: 'citizen',
          body: JSON.stringify({
            type: apiType,
            form_data: payloadData,
            signature_data: signatureData || null,
          }),
        },
      );
      setSubmitted(res.data);
      await refreshProfile().catch(() => {});
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      setError(
        err?.message ||
          t('No se pudo guardar la planilla.', 'Could not submit the form.'),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="ambient-mesh text-white py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <Link
            to={`/tramites/${SLUG_TO_PROCEDURE[slug]}`}
            className="inline-flex items-center gap-1.5 text-xs text-[#E5C65C] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t('Ver lista oficial de recaudos y requisitos', 'View official requirements checklist')}
          </Link>
          <h1 className="text-3xl sm:text-4xl font-bold">
            {t(meta.titleEs, meta.titleEn)}
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-3xl">
            {t(meta.descEs, meta.descEn)}
          </p>
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl glass-dark text-xs text-slate-200">
            <MapPin className="h-4 w-4 text-[#E5C65C] shrink-0" />
            <span>
              <strong>{t('Envío postal oficial:', 'Official mailing address:')}</strong>{' '}
              Embajada de la República Bolivariana de Venezuela, 1099 30th St NW, Washington, DC 20007, Estados Unidos.
            </span>
          </div>
        </div>
      </section>

      <CitizenGate
        titleEs="Acceso Verificado con OTP para Registro Civil"
        titleEn="OTP-Verified Access for Civil Registry"
        subtitleEs="Para llenar y generar sus planillas oficiales de Registro Civil, inicie sesión o cree su cuenta y verifique su correo electrónico mediante código OTP."
        subtitleEn="To complete and generate your official Civil Registry forms, sign in or create an account and verify your email with an OTP code."
      >
        {submitted ? (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
            <div className="rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
              <div className="ambient-mesh text-white p-8 text-center space-y-3">
                <div className="h-14 w-14 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h2 className="text-3xl font-bold">
                  {t('¡Planilla Oficial Generada!', 'Official Form Generated!')}
                </h2>
                <p className="text-sm text-slate-300 max-w-lg mx-auto">
                  {t(
                    'Descargue e imprima sus planillas oficiales en PDF para adjuntarlas con sus recaudos apostillados y enviarlos a la Embajada en Washington, D.C.',
                    'Download and print your official PDF forms to mail along with your apostilled supporting documents to the Embassy in Washington, D.C.',
                  )}
                </p>
              </div>

              <div className="p-8 space-y-6">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-6 p-5 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="space-y-1 text-center sm:text-left">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {t('Código de Solicitud', 'Application Code')}
                    </p>
                    <p className="font-mono-code text-2xl font-bold text-[#0B1B3B]">
                      {submitted.application_code}
                    </p>
                    <p className="text-xs text-slate-600">{submitted.subject_name}</p>
                  </div>
                  <div className="p-3 bg-white rounded-2xl border border-slate-200">
                    <QRCodeSVG
                      value={`${window.location.origin}/verificar/${submitted.application_code}`}
                      size={96}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap justify-center gap-3">
                  <a
                    href={submitted.pdf_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#0B1B3B] text-white font-semibold text-sm hover:bg-[#132C60] shadow-lg"
                  >
                    <Download className="h-4 w-4 text-[#E5C65C]" />
                    {t('Descargar Planilla Oficial PDF', 'Download Official Form PDF')}
                  </a>
                  {submitted.ine_pdf_url && (
                    <a
                      href={submitted.ine_pdf_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#C9A227] via-[#E5C65C] to-[#C9A227] text-[#061024] font-bold text-sm hover:brightness-105 shadow-lg"
                    >
                      <Download className="h-4 w-4" />
                      {t('Descargar Formulario INE PDF', 'Download INE Form PDF')}
                    </a>
                  )}
                </div>

                <div className="text-center pt-2">
                  <Link
                    to="/mi-cuenta"
                    className="text-xs font-semibold text-[#0B1B3B] hover:underline"
                  >
                    {t('Ir a Mi Cuenta Consular', 'Go to My Consular Account')}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6"
          >
            {/* ===================== 1. REGISTRO DE NACIMIENTO ===================== */}
            {slug === 'nacimiento' && (
              <>
                <div className={secCls}>
                  <h2 className="text-lg font-bold text-[#0B1B3B]">
                    B.- Datos del Presentado o Presentada (Menor de 18 años)
                  </h2>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className={labelCls}>Nombres *</label>
                      <input required className={inputCls} value={formData.child_first_names || ''} onChange={(e) => setField('child_first_names', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Apellidos *</label>
                      <input required className={inputCls} value={formData.child_last_names || ''} onChange={(e) => setField('child_last_names', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Fecha de nacimiento *</label>
                      <input required type="date" className={inputCls} value={formData.child_birth_date || ''} onChange={(e) => setField('child_birth_date', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Sexo *</label>
                      <select required className={inputCls} value={formData.child_sex || ''} onChange={(e) => setField('child_sex', e.target.value)}>
                        <option value="">Seleccione...</option>
                        <option value="Masculino">Masculino</option>
                        <option value="Femenino">Femenino</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Hora de nacimiento (AM/PM) *</label>
                      <input required placeholder="Ej. 09:45 AM" className={inputCls} value={formData.child_birth_time || ''} onChange={(e) => setField('child_birth_time', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Lugar de nacimiento (Ciudad / Estado) *</label>
                      <input required className={inputCls} value={formData.child_birth_place || ''} onChange={(e) => setField('child_birth_place', e.target.value)} />
                    </div>
                  </div>
                </div>

                <div className={secCls}>
                  <h2 className="text-lg font-bold text-[#0B1B3B]">
                    C.- Datos del Acta Local o Certificado Local de Nacimiento y Apostilla
                  </h2>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className={labelCls}>N° del Acta o Certificado *</label>
                      <input required className={inputCls} value={formData.local_cert_number || ''} onChange={(e) => setField('local_cert_number', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Fecha del Acta *</label>
                      <input required type="date" className={inputCls} value={formData.local_cert_date || ''} onChange={(e) => setField('local_cert_date', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Autoridad que expide el acta (Nombres y Apellidos) *</label>
                      <input required className={inputCls} value={formData.local_cert_authority || ''} onChange={(e) => setField('local_cert_authority', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Tipo</label>
                      <select className={inputCls} value={formData.apostille_type || 'Apostilla'} onChange={(e) => setField('apostille_type', e.target.value)}>
                        <option value="Apostilla">Apostilla de La Haya</option>
                        <option value="Legalización">Legalización</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>N° de Apostilla o Legalización *</label>
                      <input required className={inputCls} value={formData.apostille_number || ''} onChange={(e) => setField('apostille_number', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Fecha de Apostilla *</label>
                      <input required type="date" className={inputCls} value={formData.apostille_date || ''} onChange={(e) => setField('apostille_date', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Firmado por (Apostilla)</label>
                      <input className={inputCls} value={formData.apostille_signed_by || ''} onChange={(e) => setField('apostille_signed_by', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Carácter con que actúa</label>
                      <input placeholder="Ej. Secretary of State" className={inputCls} value={formData.apostille_role || ''} onChange={(e) => setField('apostille_role', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Datos del Traductor(a) Público</label>
                      <input className={inputCls} value={formData.translator_info || ''} onChange={(e) => setField('translator_info', e.target.value)} />
                    </div>
                  </div>
                </div>

                {/* D. Madre & E. Padre */}
                {(['mother', 'father'] as const).map((parent) => {
                  const title =
                    parent === 'mother'
                      ? 'D.- Hijo o Hija de (Datos de la Madre)'
                      : 'E.- Hijo o Hija de (Datos del Padre)';
                  return (
                    <div key={parent} className={secCls}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-lg font-bold text-[#0B1B3B]">{title}</h2>
                        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(formData[`${parent}_is_declarant`])}
                            onChange={(e) => setField(`${parent}_is_declarant`, e.target.checked)}
                          />
                          Es el/la declarante
                        </label>
                      </div>
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                          <label className={labelCls}>Nombres *</label>
                          <input required className={inputCls} value={formData[`${parent}_first_names`] || ''} onChange={(e) => setField(`${parent}_first_names`, e.target.value)} />
                        </div>
                        <div>
                          <label className={labelCls}>Apellidos *</label>
                          <input required className={inputCls} value={formData[`${parent}_last_names`] || ''} onChange={(e) => setField(`${parent}_last_names`, e.target.value)} />
                        </div>
                        <div>
                          <label className={labelCls}>Documento de identidad / Pasaporte *</label>
                          <input required className={inputCls} value={formData[`${parent}_id_number`] || ''} onChange={(e) => setField(`${parent}_id_number`, e.target.value)} />
                        </div>
                        <div>
                          <label className={labelCls}>Edad</label>
                          <input type="number" className={inputCls} value={formData[`${parent}_age`] || ''} onChange={(e) => setField(`${parent}_age`, e.target.value)} />
                        </div>
                        <div>
                          <label className={labelCls}>¿Vive?</label>
                          <select className={inputCls} value={formData[`${parent}_alive`] || 'Sí'} onChange={(e) => setField(`${parent}_alive`, e.target.value)}>
                            <option value="Sí">Sí</option>
                            <option value="No">No</option>
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>Nacionalidad</label>
                          <input className={inputCls} value={formData[`${parent}_nationality`] || ''} onChange={(e) => setField(`${parent}_nationality`, e.target.value)} />
                        </div>
                        <div>
                          <label className={labelCls}>Tipo de Nacionalidad</label>
                          <select className={inputCls} value={formData[`${parent}_nationality_type`] || 'Originaria'} onChange={(e) => setField(`${parent}_nationality_type`, e.target.value)}>
                            <option value="Originaria">Originaria (Nacimiento)</option>
                            <option value="Adquirida">Adquirida (Naturalización)</option>
                            <option value="Extranjera">Extranjera</option>
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>Profesión u Ocupación</label>
                          <input className={inputCls} value={formData[`${parent}_profession`] || ''} onChange={(e) => setField(`${parent}_profession`, e.target.value)} />
                        </div>
                        <div>
                          <label className={labelCls}>Teléfono</label>
                          <input className={inputCls} value={formData[`${parent}_phone`] || ''} onChange={(e) => setField(`${parent}_phone`, e.target.value)} />
                        </div>
                        <div>
                          <label className={labelCls}>Correo electrónico</label>
                          <input type="email" className={inputCls} value={formData[`${parent}_email`] || ''} onChange={(e) => setField(`${parent}_email`, e.target.value)} />
                        </div>
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Residencia actual</label>
                          <input className={inputCls} value={formData[`${parent}_residence`] || ''} onChange={(e) => setField(`${parent}_residence`, e.target.value)} />
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* F. Último domicilio en Venezuela */}
                <div className={secCls}>
                  <h2 className="text-lg font-bold text-[#0B1B3B]">
                    F.- Datos del Último Domicilio de los Padres en Venezuela
                  </h2>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="sm:col-span-2">
                      <label className={labelCls}>Residencia / Dirección *</label>
                      <input required className={inputCls} value={formData.ve_last_residence || ''} onChange={(e) => setField('ve_last_residence', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Parroquia *</label>
                      <input required className={inputCls} value={formData.ve_last_parish || ''} onChange={(e) => setField('ve_last_parish', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Municipio *</label>
                      <input required className={inputCls} value={formData.ve_last_municipality || ''} onChange={(e) => setField('ve_last_municipality', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Estado *</label>
                      <input required className={inputCls} value={formData.ve_last_state || ''} onChange={(e) => setField('ve_last_state', e.target.value)} />
                    </div>
                  </div>
                </div>

                {/* H. Dos Testigos */}
                <div className={secCls}>
                  <h2 className="text-lg font-bold text-[#0B1B3B]">
                    H.- Datos de los Dos (2) Testigos (Obligatorio · Mayores de edad, no familiares hasta 3.er grado)
                  </h2>
                  {([1, 2] as const).map((idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        {idx === 1 ? 'Primer Testigo' : 'Segundo Testigo'}
                      </p>
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        <input required placeholder="Nombres *" className={inputCls} value={formData[`witness${idx}_first_names`] || ''} onChange={(e) => setField(`witness${idx}_first_names`, e.target.value)} />
                        <input required placeholder="Apellidos *" className={inputCls} value={formData[`witness${idx}_last_names`] || ''} onChange={(e) => setField(`witness${idx}_last_names`, e.target.value)} />
                        <input required placeholder="Cédula / Pasaporte *" className={inputCls} value={formData[`witness${idx}_id_number`] || ''} onChange={(e) => setField(`witness${idx}_id_number`, e.target.value)} />
                        <input required placeholder="Edad *" type="number" className={inputCls} value={formData[`witness${idx}_age`] || ''} onChange={(e) => setField(`witness${idx}_age`, e.target.value)} />
                        <input required placeholder="Nacionalidad *" className={inputCls} value={formData[`witness${idx}_nationality`] || ''} onChange={(e) => setField(`witness${idx}_nationality`, e.target.value)} />
                        <input required placeholder="Profesión u Ocupación *" className={inputCls} value={formData[`witness${idx}_profession`] || ''} onChange={(e) => setField(`witness${idx}_profession`, e.target.value)} />
                        <input required placeholder="Residencia / Domicilio *" className={`${inputCls} sm:col-span-2 lg:col-span-3`} value={formData[`witness${idx}_residence`] || ''} onChange={(e) => setField(`witness${idx}_residence`, e.target.value)} />
                      </div>
                    </div>
                  ))}
                </div>

                {/* G & I Opcionales: Declarante distinto / Mandatario */}
                <div className={secCls}>
                  <h2 className="text-lg font-bold text-[#0B1B3B]">
                    G / I.- Declarante distinto a los padres o Mandatario / Apoderado (Opcional)
                  </h2>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    <input placeholder="Mandatario: Nombres" className={inputCls} value={formData.mandatary_first_names || ''} onChange={(e) => setField('mandatary_first_names', e.target.value)} />
                    <input placeholder="Mandatario: Apellidos" className={inputCls} value={formData.mandatary_last_names || ''} onChange={(e) => setField('mandatary_last_names', e.target.value)} />
                    <input placeholder="Mandatario: Documento ID" className={inputCls} value={formData.mandatary_id_number || ''} onChange={(e) => setField('mandatary_id_number', e.target.value)} />
                    <input placeholder="N° del Poder" className={inputCls} value={formData.mandatary_poa_number || ''} onChange={(e) => setField('mandatary_poa_number', e.target.value)} />
                    <input type="date" placeholder="Fecha del Poder" className={inputCls} value={formData.mandatary_poa_date || ''} onChange={(e) => setField('mandatary_poa_date', e.target.value)} />
                    <input placeholder="Autoridad que registró el poder" className={inputCls} value={formData.mandatary_poa_authority || ''} onChange={(e) => setField('mandatary_poa_authority', e.target.value)} />
                  </div>
                </div>

                {/* Formulario INE Estadística de Nacimiento Vivo */}
                <div className={secCls}>
                  <h2 className="text-lg font-bold text-[#0B1B3B] flex items-center gap-2">
                    <FileText className="h-5 w-5 text-[#C9A227]" />
                    Formulario INE · Estadística de Nacimiento Vivo Ocurrido en el Exterior
                  </h2>
                  <p className="text-xs text-slate-500">
                    Estos campos generan automáticamente el Formulario Oficial del Instituto Nacional de Estadística (INE) requerido como recaudo #7.
                  </p>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className={labelCls}>Peso al nacer (Kgs.) *</label>
                      <input required placeholder="Ej. 3.25" className={inputCls} value={formData.ine?.birth_weight_kg || ''} onChange={(e) => setIne('birth_weight_kg', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Nacimiento ocurrido en</label>
                      <select className={inputCls} value={formData.ine?.birth_facility || 'Hospital'} onChange={(e) => setIne('birth_facility', e.target.value)}>
                        <option value="Hospital">1. Hospital</option>
                        <option value="Clínica particular">2. Clínica particular</option>
                        <option value="Casa particular">3. Casa particular</option>
                        <option value="Otros">4. Otros</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Tipo de parto</label>
                      <select className={inputCls} value={formData.ine?.birth_type || 'Sencillo'} onChange={(e) => setIne('birth_type', e.target.value)}>
                        <option value="Sencillo">1. Sencillo</option>
                        <option value="Doble">2. Doble</option>
                        <option value="Triple">3. Triple</option>
                        <option value="Cuádruples o más">4. Cuádruples o más</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Asistente del parto</label>
                      <select className={inputCls} value={formData.ine?.birth_attendant || 'Médico'} onChange={(e) => setIne('birth_attendant', e.target.value)}>
                        <option value="Médico">1. Médico</option>
                        <option value="Comadrona">2. Comadrona</option>
                        <option value="Otros">3. Otros</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Madre: Lugar de nacimiento</label>
                      <input placeholder="Ej. Caracas, Distrito Capital" className={inputCls} value={formData.ine?.mother_birth_place || ''} onChange={(e) => setIne('mother_birth_place', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Madre: Fecha de nacimiento</label>
                      <input type="date" className={inputCls} value={formData.ine?.mother_birth_date || ''} onChange={(e) => setIne('mother_birth_date', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Madre: Situación Conyugal</label>
                      <select className={inputCls} value={formData.ine?.mother_marital_status || 'Casada'} onChange={(e) => setIne('mother_marital_status', e.target.value)}>
                        <option value="Soltera">1. Soltera</option>
                        <option value="Casada">2. Casada</option>
                        <option value="Divorciada">3. Divorciada</option>
                        <option value="Viuda">4. Viuda</option>
                        <option value="Unida">5. Unida</option>
                        <option value="Separada">6. Separada</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Madre: Años de matrimonio/unión</label>
                      <input placeholder="Ej. 4 años" className={inputCls} value={formData.ine?.mother_union_years || ''} onChange={(e) => setIne('mother_union_years', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Madre: Nivel educativo</label>
                      <select className={inputCls} value={formData.ine?.mother_education_level || 'Superior'} onChange={(e) => setIne('mother_education_level', e.target.value)}>
                        <option value="Ninguno">1. Ninguno</option>
                        <option value="Pre-escolar">2. Pre-escolar</option>
                        <option value="Primaria / Básica">3. Primaria (1-6) / Básica (7-9)</option>
                        <option value="Media Diversificada y Profesional">4. Media Diversificada y Profesional</option>
                        <option value="Superior">5. Superior / Universitario</option>
                        <option value="Ignorado">6. Ignorado</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Madre: Hijos nacidos vivos (incl. actual)</label>
                      <input type="number" min={1} className={inputCls} value={formData.ine?.mother_children_born_alive || '1'} onChange={(e) => setIne('mother_children_born_alive', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Padre: Lugar de nacimiento</label>
                      <input placeholder="Ej. Maracaibo, Zulia" className={inputCls} value={formData.ine?.father_birth_place || ''} onChange={(e) => setIne('father_birth_place', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Padre: Fecha de nacimiento</label>
                      <input type="date" className={inputCls} value={formData.ine?.father_birth_date || ''} onChange={(e) => setIne('father_birth_date', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Padre: Nivel educativo</label>
                      <select className={inputCls} value={formData.ine?.father_education_level || 'Superior'} onChange={(e) => setIne('father_education_level', e.target.value)}>
                        <option value="Ninguno">1. Ninguno</option>
                        <option value="Pre-escolar">2. Pre-escolar</option>
                        <option value="Primaria / Básica">3. Primaria (1-6) / Básica (7-9)</option>
                        <option value="Media Diversificada y Profesional">4. Media Diversificada y Profesional</option>
                        <option value="Superior">5. Superior / Universitario</option>
                        <option value="Ignorado">6. Ignorado</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelCls}>Madre: Localidad y tiempo de residencia en EE. UU.</label>
                      <input placeholder="Ej. Arlington, VA · 5 años" className={inputCls} value={formData.ine?.mother_ext_city || ''} onChange={(e) => setIne('mother_ext_city', e.target.value)} />
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* ===================== 2. REGISTRO DE MATRIMONIO ===================== */}
            {slug === 'matrimonio' && (
              <>
                {([1, 2] as const).map((n) => (
                  <div key={n} className={secCls}>
                    <h2 className="text-lg font-bold text-[#0B1B3B]">
                      {n === 1 ? 'Datos del Cónyuge (1)' : 'Datos de la Cónyuge (2)'}
                    </h2>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div>
                        <label className={labelCls}>Nombres *</label>
                        <input required className={inputCls} value={formData[`spouse${n}_first_names`] || ''} onChange={(e) => setField(`spouse${n}_first_names`, e.target.value)} />
                      </div>
                      <div>
                        <label className={labelCls}>Apellidos *</label>
                        <input required className={inputCls} value={formData[`spouse${n}_last_names`] || ''} onChange={(e) => setField(`spouse${n}_last_names`, e.target.value)} />
                      </div>
                      <div>
                        <label className={labelCls}>Fecha de nacimiento *</label>
                        <input required type="date" className={inputCls} value={formData[`spouse${n}_birth_date`] || ''} onChange={(e) => setField(`spouse${n}_birth_date`, e.target.value)} />
                      </div>
                      <div>
                        <label className={labelCls}>Edad</label>
                        <input type="number" className={inputCls} value={formData[`spouse${n}_age`] || ''} onChange={(e) => setField(`spouse${n}_age`, e.target.value)} />
                      </div>
                      <div>
                        <label className={labelCls}>Documento de identidad / Pasaporte *</label>
                        <input required className={inputCls} value={formData[`spouse${n}_id_number`] || ''} onChange={(e) => setField(`spouse${n}_id_number`, e.target.value)} />
                      </div>
                      <div>
                        <label className={labelCls}>Lugar de nacimiento</label>
                        <input className={inputCls} value={formData[`spouse${n}_birth_place`] || ''} onChange={(e) => setField(`spouse${n}_birth_place`, e.target.value)} />
                      </div>
                      <div>
                        <label className={labelCls}>Estado / País de nacimiento</label>
                        <input className={inputCls} value={formData[`spouse${n}_birth_country`] || ''} onChange={(e) => setField(`spouse${n}_birth_country`, e.target.value)} />
                      </div>
                      <div>
                        <label className={labelCls}>Profesión u ocupación</label>
                        <input className={inputCls} value={formData[`spouse${n}_profession`] || ''} onChange={(e) => setField(`spouse${n}_profession`, e.target.value)} />
                      </div>
                      <div>
                        <label className={labelCls}>Estado Civil anterior</label>
                        <select className={inputCls} value={formData[`spouse${n}_marital_status`] || 'Soltero/a'} onChange={(e) => setField(`spouse${n}_marital_status`, e.target.value)}>
                          <option value="Soltero/a">Soltero/a</option>
                          <option value="Divorciado/a">Divorciado/a</option>
                          <option value="Viudo/a">Viudo/a</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelCls}>Nacionalidad *</label>
                        <input required className={inputCls} value={formData[`spouse${n}_nationality`] || ''} onChange={(e) => setField(`spouse${n}_nationality`, e.target.value)} />
                      </div>
                      <div>
                        <label className={labelCls}>Originaria / Adquirida</label>
                        <select className={inputCls} value={formData[`spouse${n}_nationality_type`] || 'Originaria'} onChange={(e) => setField(`spouse${n}_nationality_type`, e.target.value)}>
                          <option value="Originaria">Originaria</option>
                          <option value="Adquirida">Adquirida</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelCls}>Residencia actual *</label>
                        <input required className={inputCls} value={formData[`spouse${n}_residence`] || ''} onChange={(e) => setField(`spouse${n}_residence`, e.target.value)} />
                      </div>
                    </div>
                  </div>
                ))}

                <div className={secCls}>
                  <h2 className="text-lg font-bold text-[#0B1B3B]">
                    D.- Datos del Acta Local de Matrimonio y Apostilla
                  </h2>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className={labelCls}>Fecha del Matrimonio *</label>
                      <input required type="date" className={inputCls} value={formData.marriage_date || ''} onChange={(e) => setField('marriage_date', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Lugar / Ciudad del Matrimonio *</label>
                      <input required className={inputCls} value={formData.marriage_place || ''} onChange={(e) => setField('marriage_place', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Estado *</label>
                      <input required className={inputCls} value={formData.marriage_state || ''} onChange={(e) => setField('marriage_state', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>N° del Acta *</label>
                      <input required className={inputCls} value={formData.local_cert_number || ''} onChange={(e) => setField('local_cert_number', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Fecha del Acta *</label>
                      <input required type="date" className={inputCls} value={formData.local_cert_date || ''} onChange={(e) => setField('local_cert_date', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Autoridad que celebró el matrimonio *</label>
                      <input required className={inputCls} value={formData.marriage_authority || ''} onChange={(e) => setField('marriage_authority', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>N° de Apostilla *</label>
                      <input required className={inputCls} value={formData.apostille_number || ''} onChange={(e) => setField('apostille_number', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Fecha de Apostilla *</label>
                      <input required type="date" className={inputCls} value={formData.apostille_date || ''} onChange={(e) => setField('apostille_date', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Firmado por / Carácter (Apostilla)</label>
                      <input className={inputCls} value={formData.apostille_signed_by || ''} onChange={(e) => setField('apostille_signed_by', e.target.value)} />
                    </div>
                    <div className="sm:col-span-2 lg:col-span-3">
                      <label className={labelCls}>Datos del Traductor(a) Público</label>
                      <input className={inputCls} value={formData.translator_info || ''} onChange={(e) => setField('translator_info', e.target.value)} />
                    </div>
                  </div>
                </div>

                <div className={secCls}>
                  <h2 className="text-lg font-bold text-[#0B1B3B]">
                    E.- Datos del Último Domicilio de los Cónyuges en Venezuela y Contacto
                  </h2>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="sm:col-span-2">
                      <label className={labelCls}>Residencia *</label>
                      <input required className={inputCls} value={formData.ve_last_residence || ''} onChange={(e) => setField('ve_last_residence', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Parroquia *</label>
                      <input required className={inputCls} value={formData.ve_last_parish || ''} onChange={(e) => setField('ve_last_parish', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Municipio *</label>
                      <input required className={inputCls} value={formData.ve_last_municipality || ''} onChange={(e) => setField('ve_last_municipality', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Estado *</label>
                      <input required className={inputCls} value={formData.ve_last_state || ''} onChange={(e) => setField('ve_last_state', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Teléfono de contacto *</label>
                      <input required className={inputCls} value={formData.contact_phone || ''} onChange={(e) => setField('contact_phone', e.target.value)} />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={labelCls}>Correo electrónico *</label>
                      <input required type="email" className={inputCls} value={formData.contact_email || ''} onChange={(e) => setField('contact_email', e.target.value)} />
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* ===================== 3. REGISTRO DE DEFUNCIÓN ===================== */}
            {slug === 'defuncion' && (
              <>
                <div className={secCls}>
                  <h2 className="text-lg font-bold text-[#0B1B3B]">A.- Datos del Fallecido(a)</h2>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className={labelCls}>Nombres *</label>
                      <input required className={inputCls} value={formData.deceased_first_names || ''} onChange={(e) => setField('deceased_first_names', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Apellidos *</label>
                      <input required className={inputCls} value={formData.deceased_last_names || ''} onChange={(e) => setField('deceased_last_names', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Fecha de nacimiento *</label>
                      <input required type="date" className={inputCls} value={formData.deceased_birth_date || ''} onChange={(e) => setField('deceased_birth_date', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Edad</label>
                      <input type="number" className={inputCls} value={formData.deceased_age || ''} onChange={(e) => setField('deceased_age', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Documento de identidad (Cédula / Pasaporte) *</label>
                      <input required className={inputCls} value={formData.deceased_id_number || ''} onChange={(e) => setField('deceased_id_number', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Sexo *</label>
                      <select required className={inputCls} value={formData.deceased_sex || ''} onChange={(e) => setField('deceased_sex', e.target.value)}>
                        <option value="">Seleccione...</option>
                        <option value="Masculino">Masculino</option>
                        <option value="Femenino">Femenino</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Estado Civil *</label>
                      <select required className={inputCls} value={formData.deceased_marital_status || ''} onChange={(e) => setField('deceased_marital_status', e.target.value)}>
                        <option value="">Seleccione...</option>
                        <option value="Soltero/a">Soltero/a</option>
                        <option value="Casado/a">Casado/a</option>
                        <option value="Divorciado/a">Divorciado/a</option>
                        <option value="Viudo/a">Viudo/a</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Lugar / Estado / País de nacimiento</label>
                      <input className={inputCls} value={formData.deceased_birth_place || ''} onChange={(e) => setField('deceased_birth_place', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Profesión u ocupación</label>
                      <input className={inputCls} value={formData.deceased_profession || ''} onChange={(e) => setField('deceased_profession', e.target.value)} />
                    </div>
                    <div className="sm:col-span-2 lg:col-span-3">
                      <label className={labelCls}>Residencia del fallecido(a) en el exterior *</label>
                      <input required className={inputCls} value={formData.deceased_foreign_residence || ''} onChange={(e) => setField('deceased_foreign_residence', e.target.value)} />
                    </div>
                  </div>
                </div>

                <div className={secCls}>
                  <h2 className="text-lg font-bold text-[#0B1B3B]">B.- Datos de la Defunción</h2>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className={labelCls}>Fecha de la Defunción *</label>
                      <input required type="date" className={inputCls} value={formData.death_date || ''} onChange={(e) => setField('death_date', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Hora de Defunción (AM/PM) *</label>
                      <input required placeholder="Ej. 03:20 PM" className={inputCls} value={formData.death_time || ''} onChange={(e) => setField('death_time', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Lugar / Ciudad *</label>
                      <input required className={inputCls} value={formData.death_place || ''} onChange={(e) => setField('death_place', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Estado *</label>
                      <input required className={inputCls} value={formData.death_state || ''} onChange={(e) => setField('death_state', e.target.value)} />
                    </div>
                    <div className="sm:col-span-2 lg:col-span-4">
                      <label className={labelCls}>Causas del fallecimiento (según Certificado Médico) *</label>
                      <textarea required rows={2} className={inputCls} value={formData.death_causes || ''} onChange={(e) => setField('death_causes', e.target.value)} />
                    </div>
                  </div>
                </div>

                <div className={secCls}>
                  <h2 className="text-lg font-bold text-[#0B1B3B]">C.- Datos del Acta Local de Defunción y Apostilla</h2>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className={labelCls}>N° del Acta *</label>
                      <input required className={inputCls} value={formData.local_cert_number || ''} onChange={(e) => setField('local_cert_number', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Fecha del Acta *</label>
                      <input required type="date" className={inputCls} value={formData.local_cert_date || ''} onChange={(e) => setField('local_cert_date', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Autoridad que certifica la defunción *</label>
                      <input required className={inputCls} value={formData.local_cert_authority || ''} onChange={(e) => setField('local_cert_authority', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>N° de Apostilla *</label>
                      <input required className={inputCls} value={formData.apostille_number || ''} onChange={(e) => setField('apostille_number', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Fecha de Apostilla *</label>
                      <input required type="date" className={inputCls} value={formData.apostille_date || ''} onChange={(e) => setField('apostille_date', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Datos del Traductor(a) Público</label>
                      <input className={inputCls} value={formData.translator_info || ''} onChange={(e) => setField('translator_info', e.target.value)} />
                    </div>
                  </div>
                </div>

                <div className={secCls}>
                  <h2 className="text-lg font-bold text-[#0B1B3B]">D.- Último Domicilio del Fallecido en Venezuela</h2>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="sm:col-span-2">
                      <label className={labelCls}>Residencia *</label>
                      <input required className={inputCls} value={formData.ve_last_residence || ''} onChange={(e) => setField('ve_last_residence', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Parroquia *</label>
                      <input required className={inputCls} value={formData.ve_last_parish || ''} onChange={(e) => setField('ve_last_parish', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Municipio *</label>
                      <input required className={inputCls} value={formData.ve_last_municipality || ''} onChange={(e) => setField('ve_last_municipality', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>Estado *</label>
                      <input required className={inputCls} value={formData.ve_last_state || ''} onChange={(e) => setField('ve_last_state', e.target.value)} />
                    </div>
                  </div>
                </div>

                <div className={secCls}>
                  <h2 className="text-lg font-bold text-[#0B1B3B]">E.- Datos Familiares (Cónyuge, Padres y Descendientes)</h2>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <input placeholder="Cónyuge: Nombres y Apellidos" className={`${inputCls} sm:col-span-2`} value={formData.spouse_first_names || ''} onChange={(e) => setField('spouse_first_names', e.target.value)} />
                    <input placeholder="Cónyuge: Documento ID" className={inputCls} value={formData.spouse_id_number || ''} onChange={(e) => setField('spouse_id_number', e.target.value)} />
                    <select className={inputCls} value={formData.spouse_alive || 'Sí'} onChange={(e) => setField('spouse_alive', e.target.value)}>
                      <option value="Sí">Cónyuge vive: Sí</option>
                      <option value="No">Cónyuge vive: No</option>
                      <option value="N/A">No aplica</option>
                    </select>
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <input required placeholder="Madre del difunto: Nombre completo *" className={`${inputCls} sm:col-span-2`} value={formData.mother_first_names || ''} onChange={(e) => setField('mother_first_names', e.target.value)} />
                    <input placeholder="Madre: Documento ID" className={inputCls} value={formData.mother_id_number || ''} onChange={(e) => setField('mother_id_number', e.target.value)} />
                    <select className={inputCls} value={formData.mother_alive || 'Sí'} onChange={(e) => setField('mother_alive', e.target.value)}>
                      <option value="Sí">Madre vive: Sí</option>
                      <option value="No">Madre vive: No</option>
                    </select>
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <input required placeholder="Padre del difunto: Nombre completo *" className={`${inputCls} sm:col-span-2`} value={formData.father_first_names || ''} onChange={(e) => setField('father_first_names', e.target.value)} />
                    <input placeholder="Padre: Documento ID" className={inputCls} value={formData.father_id_number || ''} onChange={(e) => setField('father_id_number', e.target.value)} />
                    <select className={inputCls} value={formData.father_alive || 'Sí'} onChange={(e) => setField('father_alive', e.target.value)}>
                      <option value="Sí">Padre vive: Sí</option>
                      <option value="No">Padre vive: No</option>
                    </select>
                  </div>

                  {/* Repeatable Descendants */}
                  <div className="pt-2 space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        Descendientes / Hijos del Fallecido
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setDescendants((prev) => [
                            ...prev,
                            { full_name: '', id_number: '', age: '', alive: 'Sí' },
                          ])
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-slate-100 text-xs font-semibold text-[#0B1B3B] hover:bg-slate-200 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Agregar descendiente
                      </button>
                    </div>
                    {descendants.map((row, idx) => (
                      <div key={idx} className="grid sm:grid-cols-12 gap-2 items-center">
                        <input
                          placeholder="Nombres y Apellidos"
                          className={`${inputCls} sm:col-span-5`}
                          value={row.full_name}
                          onChange={(e) =>
                            setDescendants((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, full_name: e.target.value } : r)),
                            )
                          }
                        />
                        <input
                          placeholder="Documento ID"
                          className={`${inputCls} sm:col-span-3`}
                          value={row.id_number}
                          onChange={(e) =>
                            setDescendants((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, id_number: e.target.value } : r)),
                            )
                          }
                        />
                        <input
                          placeholder="Edad"
                          className={`${inputCls} sm:col-span-2`}
                          value={row.age}
                          onChange={(e) =>
                            setDescendants((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, age: e.target.value } : r)),
                            )
                          }
                        />
                        <button
                          type="button"
                          onClick={() => setDescendants((prev) => prev.filter((_, i) => i !== idx))}
                          className="sm:col-span-2 inline-flex items-center justify-center p-2.5 rounded-xl text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className={secCls}>
                  <h2 className="text-lg font-bold text-[#0B1B3B]">F.- Datos de la Persona que Declara la Defunción</h2>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <input required placeholder="Nombres *" className={inputCls} value={formData.declarant_first_names || ''} onChange={(e) => setField('declarant_first_names', e.target.value)} />
                    <input required placeholder="Apellidos *" className={inputCls} value={formData.declarant_last_names || ''} onChange={(e) => setField('declarant_last_names', e.target.value)} />
                    <input required placeholder="Carácter con que actúa (Ej. Hijo, Cónyuge) *" className={inputCls} value={formData.declarant_role || ''} onChange={(e) => setField('declarant_role', e.target.value)} />
                    <input required placeholder="Documento de identidad *" className={inputCls} value={formData.declarant_id_number || ''} onChange={(e) => setField('declarant_id_number', e.target.value)} />
                    <input required placeholder="Edad *" type="number" className={inputCls} value={formData.declarant_age || ''} onChange={(e) => setField('declarant_age', e.target.value)} />
                    <input required placeholder="Nacionalidad *" className={inputCls} value={formData.declarant_nationality || ''} onChange={(e) => setField('declarant_nationality', e.target.value)} />
                    <input placeholder="Profesión u ocupación" className={inputCls} value={formData.declarant_profession || ''} onChange={(e) => setField('declarant_profession', e.target.value)} />
                    <input required placeholder="Dirección actual del declarante *" className={`${inputCls} sm:col-span-2`} value={formData.declarant_address || ''} onChange={(e) => setField('declarant_address', e.target.value)} />
                  </div>
                </div>
              </>
            )}

            {/* Signature */}
            <div className={secCls}>
              <h2 className="text-lg font-bold text-[#0B1B3B]">
                {t('Firma del Solicitante', 'Applicant Signature')}
              </h2>
              <SignaturePad value={signatureData} onChange={setSignatureData} />
            </div>

            {error && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 flex items-center gap-2 text-sm text-rose-800">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-r from-[#C9A227] via-[#E5C65C] to-[#C9A227] text-[#061024] font-bold text-sm hover:brightness-105 disabled:opacity-60 transition cursor-pointer shadow-xl"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {t('Guardar y Generar Planilla Oficial PDF', 'Submit & Generate Official PDF')}
              </button>
            </div>
          </form>
        )}
      </CitizenGate>
    </div>
  );
};
