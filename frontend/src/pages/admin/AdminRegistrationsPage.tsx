import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  CheckCircle2,
  Download,
  Eye,
  FileText,
  Loader2,
  MapPin,
  Search,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { apiRequest, downloadAuthenticatedBlob } from '../../lib/api';
import { cn, formatStatusLabel } from '../../lib/utils';

const MIGRATORY_LABELS: Record<string, string> = {
  tourist: 'Turista / Visitante',
  temporary_resident: 'Residente Temporal',
  permanent_resident: 'Residente Permanente (Green Card)',
  us_citizen_dual: 'Ciudadano EE. UU. (Doble Nacionalidad)',
};

const FACE_LABELS: Record<string, string> = {
  oval: 'Ovalado',
  round: 'Redondo',
  square: 'Cuadrado',
};

const Field: React.FC<{ label: string; value?: string | number | boolean | null; full?: boolean }> = ({
  label,
  value,
  full,
}) => {
  const display =
    typeof value === 'boolean'
      ? value
        ? 'Sí'
        : 'No'
      : value !== null && value !== undefined && String(value).trim() !== ''
        ? String(value)
        : '—';
  return (
    <div className={cn('rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2', full && 'sm:col-span-2 lg:col-span-3')}>
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
      <p className="text-xs font-semibold text-slate-900 mt-0.5 break-words">{display}</p>
    </div>
  );
};

export const AdminRegistrationsPage: React.FC = () => {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<any | null>(null);
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('pending');
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    const q = search.trim() ? `?q=${encodeURIComponent(search.trim())}` : '';
    apiRequest(`/admin/registrations${q}`, { auth: true })
      .then((res) => setRows(res.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [search]);

  const openDetail = async (id: number) => {
    const res = await apiRequest(`/admin/registrations/${id}`, { auth: true });
    setSelected(res.data);
    setStatus(res.data.status);
    setNotes(res.data.admin_notes || '');
  };

  const saveStatus = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await apiRequest(`/admin/registrations/${selected.id}/status`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ status, admin_notes: notes }),
      });
      setSelected({ ...selected, status, admin_notes: notes });
      load();
    } finally {
      setSaving(false);
    }
  };

  const fmtDate = (d?: string | null) => (d ? String(d).slice(0, 10) : '—');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Registros Consulares (RCU)</h1>
          <p className="text-sm text-slate-500 mt-1">
            Revise expedientes completos con todos los datos cargados, descargue recaudos adjuntos y genere la planilla oficial en PDF.
          </p>
        </div>
        <Link
          to="/admin/reportes"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0B1B3B] text-white text-xs font-semibold hover:bg-[#132C60] shadow-md transition"
        >
          <BarChart3 className="h-4 w-4 text-[#E5C65C]" />
          Ver Panel de Inteligencia y Reportes
        </Link>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-200 flex items-center gap-3">
        <Search className="h-4 w-4 text-slate-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por código RCU, nombre, correo o pasaporte..."
          className="w-full text-sm outline-none"
        />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-14 flex justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>
        ) : rows.length === 0 ? (
          <div className="p-14 text-center text-sm text-slate-500">Aún no hay registros consulares recibidos.</div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Código RCU</th>
                <th className="px-4 py-3">Ciudadano</th>
                <th className="px-4 py-3">Ubicación EE. UU.</th>
                <th className="px-4 py-3">Estatus</th>
                <th className="px-5 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70 transition">
                  <td className="px-5 py-3 font-mono-code text-xs font-bold text-[#0B1B3B]">{r.registration_code}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{r.first_names} {r.last_names}</p>
                    <p className="text-xs text-slate-400">{r.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{r.us_city}, {r.us_state}</td>
                  <td className="px-4 py-3">
                    <span className={cn('px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase', r.status === 'verified' ? 'bg-emerald-100 text-emerald-800' : r.status === 'needs_correction' ? 'bg-rose-100 text-rose-800' : r.status === 'archived' ? 'bg-slate-200 text-slate-700' : 'bg-amber-100 text-amber-800')}>
                      {formatStatusLabel(r.status)}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right space-x-2">
                    <button type="button" onClick={() => openDetail(r.id)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-[#0B1B3B] hover:text-white text-xs font-semibold cursor-pointer">
                      <Eye className="h-3.5 w-3.5" />
                      Ver expediente
                    </button>
                    <button type="button" onClick={() => downloadAuthenticatedBlob(`/admin/registrations/${r.id}/pdf`, `${r.registration_code}.pdf`)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0B1B3B] text-white text-xs font-semibold cursor-pointer">
                      <Download className="h-3.5 w-3.5 text-[#E5C65C]" />
                      PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Full Expediente Modal Detail */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white rounded-3xl max-w-5xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200">
            {/* Modal Header */}
            <div className="sticky top-0 z-10 bg-[#061024] text-white px-6 py-5 flex flex-wrap items-center justify-between gap-4 border-b border-white/10">
              <div className="flex items-center gap-4">
                {selected.photo_data_uri ? (
                  <img
                    src={selected.photo_data_uri}
                    alt="Foto"
                    className="h-14 w-14 rounded-2xl object-cover border-2 border-[#C9A227]"
                  />
                ) : (
                  <div className="h-14 w-14 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-[#E5C65C]">
                    <User className="h-7 w-7" />
                  </div>
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-code text-xs font-bold text-[#E5C65C]">
                      {selected.registration_code}
                    </span>
                    {selected.email_verified && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold uppercase">
                        <CheckCircle2 className="h-3 w-3" /> OTP Verificado
                      </span>
                    )}
                    <span className="text-[11px] text-slate-400">
                      Registrado: {fmtDate(selected.registered_at)}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold mt-0.5">
                    {selected.first_names} {selected.last_names}
                  </h2>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    downloadAuthenticatedBlob(
                      `/admin/registrations/${selected.id}/pdf`,
                      `${selected.registration_code}.pdf`,
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#C9A227] text-[#061024] text-xs font-bold hover:brightness-105 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Planilla PDF
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="p-2 rounded-xl hover:bg-white/10 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* 1. Identidad Personal */}
              <section className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B1B3B] flex items-center gap-1.5">
                  <User className="h-4 w-4 text-[#C9A227]" />
                  1. Datos Personales e Identidad
                </h3>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  <Field label="Nombres" value={selected.first_names} />
                  <Field label="Apellidos" value={selected.last_names} />
                  <Field label="Correo electrónico" value={selected.email} />
                  <Field label="Lugar de nacimiento" value={selected.birth_place} />
                  <Field label="Fecha de nacimiento" value={fmtDate(selected.birth_date)} />
                  <Field label="Edad / Menor de edad" value={`${selected.age} años (${selected.is_minor ? 'Menor' : 'Adulto'})`} />
                  <Field label="Estado civil" value={selected.marital_status} />
                  <Field label="Teléfonos" value={selected.phones} />
                  <Field label="Cédula de Identidad" value={selected.cedula_number || 'Sin cédula'} />
                </div>
              </section>

              {/* 2. Pasaporte, Nacionalidad y Estatus Migratorio */}
              <section className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B1B3B] flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#C9A227]" />
                  2. Pasaporte, Nacionalidad y Estatus Migratorio
                </h3>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  <Field label="N° de Pasaporte" value={selected.passport_number} />
                  <Field label="País emisor del pasaporte" value={selected.passport_issuing_country} />
                  <Field label="Expedición / Vencimiento" value={`${fmtDate(selected.passport_issue_date)} → ${fmtDate(selected.passport_expiry_date)}`} />
                  <Field label="Venezolano por" value={selected.venezuelan_status === 'naturalization' ? 'Naturalización' : 'Nacimiento'} />
                  {selected.venezuelan_status === 'naturalization' && (
                    <>
                      <Field label="Fecha de naturalización" value={fmtDate(selected.naturalization_date)} />
                      <Field label="Gaceta Oficial N°" value={selected.gaceta_number} />
                    </>
                  )}
                  <Field label="Estatus migratorio EE. UU." value={MIGRATORY_LABELS[selected.migratory_status] || selected.migratory_status} />
                  <Field label="Otra nacionalidad" value={selected.other_nationality || 'Ninguna'} />
                  <Field label="¿Pensionado IVSS?" value={selected.is_ivss_pensioner} />
                  <Field label="Nacido en exterior sin cédula" value={selected.born_abroad_without_cedula} />
                  <Field label="Posee doc. residencia EE. UU." value={selected.has_us_residence_doc} />
                </div>
              </section>

              {/* 3. Perfil Académico, Laboral, Familiar y Rasgos */}
              <section className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B1B3B] flex items-center gap-1.5">
                  <FileText className="h-4 w-4 text-[#C9A227]" />
                  3. Perfil Académico, Laboral, Familiar y Rasgos Físicos
                </h3>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  <Field label="Nivel académico" value={selected.academic_level} />
                  <Field label="Profesión" value={selected.profession} />
                  <Field label="Ocupación actual" value={selected.current_occupation} />
                  <Field label="Empresa / Institución" value={selected.workplace} />
                  <Field
                    label="Hijos declarados"
                    value={
                      selected.has_children
                        ? `Sí (${selected.daughters_count ?? 0} hembra(s), ${selected.sons_count ?? 0} varón(es))`
                        : 'No'
                    }
                  />
                  <Field label="Forma del rostro" value={FACE_LABELS[selected.face_shape] || selected.face_shape} />
                  <Field label="Color de cabello" value={selected.hair_color} />
                  <Field label="Color de ojos" value={selected.eye_color} />
                  <Field label="Señas particulares" value={selected.distinguishing_marks || 'Ninguna'} />
                </div>
              </section>

              {/* 4. Dirección y Emergencia en EE. UU. */}
              <section className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B1B3B] flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[#C9A227]" />
                  4. Residencia y Contacto de Emergencia en EE. UU.
                </h3>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  <Field label="Fecha de ingreso a EE. UU." value={fmtDate(selected.us_entry_date)} />
                  <Field label="Estado / Región" value={`${selected.us_state}${selected.us_region ? ` (${selected.us_region})` : ''}`} />
                  <Field label="Condado (County)" value={selected.us_county || '—'} />
                  <Field label="Ciudad / ZIP Code" value={`${selected.us_city}, ${selected.us_zip_code}`} />
                  <Field label="Dirección completa EE. UU." value={selected.us_address} full />
                  <Field label="Tel. Fijo EE. UU." value={selected.us_landline} />
                  <Field label="Móvil EE. UU." value={selected.us_mobile} />
                  <Field label="Emergencia EE. UU. (Nombre y Vínculo)" value={`${selected.us_emergency_name} (${selected.us_emergency_relationship})`} />
                  <Field label="Emergencia EE. UU. (ID / C.I.)" value={selected.us_emergency_id} />
                  <Field label="Emergencia EE. UU. (Fijo / Móvil)" value={`${selected.us_emergency_landline || '—'} / ${selected.us_emergency_mobile}`} />
                </div>
              </section>

              {/* 5. Dirección y Emergencia en Venezuela */}
              <section className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B1B3B] flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-sky-600" />
                  5. Domicilio y Contacto de Emergencia en Venezuela
                </h3>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  <Field label="Estado (VE)" value={selected.ve_state} />
                  <Field label="Ciudad (VE)" value={selected.ve_city} />
                  <Field label="Código Postal (VE)" value={selected.ve_zip_code} />
                  <Field label="Dirección completa en Venezuela" value={selected.ve_address} full />
                  <Field label="Tel. Fijo (VE)" value={selected.ve_landline} />
                  <Field label="Móvil (VE)" value={selected.ve_mobile} />
                  <Field label="Emergencia VE (Nombre y Vínculo)" value={`${selected.ve_emergency_name} (${selected.ve_emergency_relationship})`} />
                  <Field label="Emergencia VE (C.I.)" value={selected.ve_emergency_id} />
                  <Field label="Emergencia VE (Fijo / Móvil)" value={`${selected.ve_emergency_landline || '—'} / ${selected.ve_emergency_mobile}`} />
                </div>
              </section>

              {/* 6. Recaudos Digitales y Firma */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-slate-200 p-4 space-y-2.5">
                  <p className="text-xs font-bold uppercase text-slate-600">
                    Recaudos Digitales Adjuntos ({selected.documents?.length || 0})
                  </p>
                  {selected.documents?.length > 0 ? (
                    <div className="space-y-1.5">
                      {selected.documents.map((doc: any) => (
                        <button
                          key={doc.id}
                          type="button"
                          onClick={() =>
                            downloadAuthenticatedBlob(
                              `/admin/registrations/${selected.id}/documents/${doc.id}`,
                              doc.original_filename,
                            )
                          }
                          className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 hover:border-[#C9A227] text-xs cursor-pointer"
                        >
                          <span className="font-semibold text-slate-800 truncate pr-2">
                            {doc.requirement_type}: {doc.original_filename}
                          </span>
                          <Download className="h-3.5 w-3.5 text-[#0B1B3B] shrink-0" />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">Sin documentos adjuntos.</p>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200 p-4 space-y-2.5">
                  <p className="text-xs font-bold uppercase text-slate-600">Firma Digital del Solicitante</p>
                  {selected.signature_data ? (
                    <div className="bg-slate-50 rounded-xl border border-slate-200 p-3 flex items-center justify-center h-28">
                      <img src={selected.signature_data} alt="Firma" className="max-h-20 object-contain" />
                    </div>
                  ) : (
                    <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3">
                      El solicitante aún no ha registrado su firma digital.
                    </p>
                  )}
                </div>
              </div>

              {/* 7. Gestión Consular */}
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Estatus del Expediente</label>
                    <select className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
                      <option value="pending">Pendiente</option>
                      <option value="verified">Verificado</option>
                      <option value="needs_correction">Requiere corrección</option>
                      <option value="archived">Archivado</option>
                    </select>
                  </div>
                </div>
                <textarea
                  rows={2}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  placeholder="Notas internas del funcionario consular..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={saveStatus}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B1B3B] text-white text-xs font-semibold hover:bg-[#132C60] disabled:opacity-50 cursor-pointer"
                  >
                    {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Actualizar Estatus y Notas
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
