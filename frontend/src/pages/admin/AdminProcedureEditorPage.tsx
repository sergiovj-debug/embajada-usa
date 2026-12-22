import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useBootstrap } from '../../contexts/BootstrapContext';
import type { LegalBasis, ProcedureCategory, ProcedureRequirement } from '../../types';
import { RichTextEditor } from '../../components/RichTextEditor';
import { cn } from '../../lib/utils';

const inputCls =
  'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#0B1B3B] focus:ring-2 focus:ring-[#C9A227]/30';
const labelCls = 'block text-xs font-semibold text-slate-700 mb-1';

export const AdminProcedureEditorPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isNew = !id || id === 'nuevo';
  const navigate = useNavigate();
  const { refresh: refreshPublicBootstrap } = useBootstrap();

  const [categories, setCategories] = useState<ProcedureCategory[]>([]);
  const [legalBases, setLegalBases] = useState<LegalBasis[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [langTab, setLangTab] = useState<'es' | 'en'>('es');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [form, setForm] = useState({
    category_id: 1,
    slug: '',
    title_es: '',
    title_en: '',
    short_description_es: '',
    short_description_en: '',
    full_content_es: '<p></p>',
    full_content_en: '<p></p>',
    important_notes_es: '',
    important_notes_en: '',
    status: 'available',
    is_active: true,
    requires_appointment: false,
    requires_consular_registration: false,
    is_free: false,
    fee_usd: '' as string | number,
    fee_notes_es: '',
    fee_notes_en: '',
    processing_time_es: '',
    processing_time_en: '',
    delivery_method: 'in_person',
    external_url: '',
    external_label_es: '',
    external_label_en: '',
    internal_route: '',
    icon: 'FileText',
    sort_order: 1,
  });
  const [requirements, setRequirements] = useState<ProcedureRequirement[]>([]);
  const [legalIds, setLegalIds] = useState<number[]>([]);

  useEffect(() => {
    const loaders: Promise<any>[] = [
      apiRequest<{ data: ProcedureCategory[] }>('/admin/categories', { auth: true }),
      apiRequest<{ data: LegalBasis[] }>('/admin/legal-bases', { auth: true }),
    ];
    if (!isNew) {
      loaders.push(apiRequest<{ data: any }>(`/admin/procedures/${id}`, { auth: true }));
    }

    Promise.all(loaders)
      .then(([catsRes, legalRes, procRes]) => {
        setCategories(catsRes.data);
        setLegalBases(legalRes.data);
        if (procRes?.data) {
          const p = procRes.data;
          setForm({
            category_id: p.category_id,
            slug: p.slug,
            title_es: p.title_es || '',
            title_en: p.title_en || '',
            short_description_es: p.short_description_es || '',
            short_description_en: p.short_description_en || '',
            full_content_es: p.full_content_es || '<p></p>',
            full_content_en: p.full_content_en || '<p></p>',
            important_notes_es: p.important_notes_es || '',
            important_notes_en: p.important_notes_en || '',
            status: p.status,
            is_active: p.is_active,
            requires_appointment: p.requires_appointment,
            requires_consular_registration: p.requires_consular_registration,
            is_free: p.is_free,
            fee_usd: p.fee_usd ?? '',
            fee_notes_es: p.fee_notes_es || '',
            fee_notes_en: p.fee_notes_en || '',
            processing_time_es: p.processing_time_es || '',
            processing_time_en: p.processing_time_en || '',
            delivery_method: p.delivery_method,
            external_url: p.external_url || '',
            external_label_es: p.external_label_es || '',
            external_label_en: p.external_label_en || '',
            internal_route: p.internal_route || '',
            icon: p.icon || 'FileText',
            sort_order: p.sort_order ?? 1,
          });
          setRequirements(p.requirements || []);
          setLegalIds((p.legal_bases || []).map((lb: LegalBasis) => lb.id));
        } else if (catsRes.data[0]) {
          setForm((prev) => ({ ...prev, category_id: catsRes.data[0].id }));
        }
      })
      .finally(() => setLoading(false));
  }, [id, isNew]);

  const addRequirement = () => {
    setRequirements((prev) => [
      ...prev,
      {
        title_es: '',
        title_en: '',
        description_es: '',
        description_en: '',
        is_mandatory: true,
        condition_label_es: '',
        condition_label_en: '',
        accepted_formats: 'PDF',
        max_size_mb: 15,
        is_active: true,
      },
    ]);
  };

  const updateReq = (idx: number, patch: Partial<ProcedureRequirement>) => {
    setRequirements((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  };

  const removeReq = (idx: number) => {
    setRequirements((prev) => prev.filter((_, i) => i !== idx));
  };

  const toggleLegal = (lbId: number) => {
    setLegalIds((prev) => (prev.includes(lbId) ? prev.filter((x) => x !== lbId) : [...prev, lbId]));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const payload = {
        ...form,
        fee_usd: form.is_free || form.fee_usd === '' ? null : Number(form.fee_usd),
        external_url: form.external_url.trim() || null,
        internal_route: form.internal_route.trim() || null,
        requirements: requirements.filter((r) => r.title_es.trim() && r.title_en.trim()),
        legal_basis_ids: legalIds,
      };
      if (isNew) {
        const res = await apiRequest<{ data: any }>('/admin/procedures', {
          method: 'POST',
          auth: true,
          body: JSON.stringify(payload),
        });
        refreshPublicBootstrap();
        navigate(`/admin/tramites/${res.data.id}`);
      } else {
        await apiRequest(`/admin/procedures/${id}`, {
          method: 'PUT',
          auth: true,
          body: JSON.stringify(payload),
        });
        refreshPublicBootstrap();
        setFeedback({ type: 'ok', text: 'Cambios guardados y publicados en el portal.' });
      }
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.message || 'Error guardando cambios.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-[#0B1B3B]" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Link to="/admin/tramites" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0B1B3B]">
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver a trámites
          </Link>
          <h1 className="text-3xl font-bold text-slate-900">
            {isNew ? 'Crear Nuevo Trámite' : `Editar: ${form.title_es}`}
          </h1>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0B1B3B] text-white text-sm font-semibold hover:bg-[#132C60] disabled:opacity-60 cursor-pointer shadow-lg"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4 text-[#E5C65C]" />}
          Guardar Cambios
        </button>
      </div>

      {feedback && (
        <div className={cn('rounded-xl px-4 py-3 text-sm font-medium', feedback.type === 'ok' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200')}>
          {feedback.text}
        </div>
      )}

      {/* General Settings */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 font-sans">Configuración general</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className={labelCls}>Categoría</label>
            <select className={inputCls} value={form.category_id} onChange={(e) => setForm({ ...form, category_id: Number(e.target.value) })}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name_es}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Estado del trámite</label>
            <select className={inputCls} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="available">Disponible</option>
              <option value="external_online">Solo en línea (Externo)</option>
              <option value="coming_soon">Próximamente</option>
              <option value="suspended">Suspendido temporalmente</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Modalidad de entrega</label>
            <select className={inputCls} value={form.delivery_method} onChange={(e) => setForm({ ...form, delivery_method: e.target.value })}>
              <option value="in_person">Presencial</option>
              <option value="mail">Correo postal (USPS/FedEx)</option>
              <option value="online">100% en línea</option>
              <option value="hybrid">Híbrido</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Slug (URL)</label>
            <input className={cn(inputCls, 'font-mono-code')} placeholder="auto-generado" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Arancel USD</label>
            <input type="number" step="0.01" disabled={form.is_free} className={cn(inputCls, form.is_free && 'bg-slate-100')} value={form.fee_usd} onChange={(e) => setForm({ ...form, fee_usd: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Orden</label>
            <input type="number" className={inputCls} value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>URL externa oficial (opcional: SAIME, SAREN, Cancillería Digital)</label>
            <input className={inputCls} value={form.external_url} onChange={(e) => setForm({ ...form, external_url: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Ruta interna (opcional: /registro-consular)</label>
            <input className={inputCls} value={form.internal_route} onChange={(e) => setForm({ ...form, internal_route: e.target.value })} />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-2 text-sm">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="h-4 w-4 accent-emerald-600" />
            <span className="font-semibold text-slate-800">Visible en el portal público (ON)</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.is_free} onChange={(e) => setForm({ ...form, is_free: e.target.checked })} className="h-4 w-4 accent-[#0B1B3B]" />
            <span>Trámite gratuito</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.requires_appointment} onChange={(e) => setForm({ ...form, requires_appointment: e.target.checked })} className="h-4 w-4 accent-[#0B1B3B]" />
            <span>Requiere cita presencial</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.requires_consular_registration} onChange={(e) => setForm({ ...form, requires_consular_registration: e.target.checked })} className="h-4 w-4 accent-[#0B1B3B]" />
            <span>Requiere Registro Consular (RCU)</span>
          </label>
        </div>
      </div>

      {/* Bilingual Rich Text Content (TipTap) */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-5 shadow-sm">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
          <h2 className="text-lg font-bold text-slate-900 font-sans">Textos del Trámite (Editor Visual Bilingüe)</h2>
          <div className="inline-flex rounded-full bg-slate-100 p-1">
            <button type="button" onClick={() => setLangTab('es')} className={cn('px-4 py-1 rounded-full text-xs font-bold cursor-pointer', langTab === 'es' ? 'bg-[#0B1B3B] text-white' : 'text-slate-600')}>
              Español (ES)
            </button>
            <button type="button" onClick={() => setLangTab('en')} className={cn('px-4 py-1 rounded-full text-xs font-bold cursor-pointer', langTab === 'en' ? 'bg-[#0B1B3B] text-white' : 'text-slate-600')}>
              English (EN)
            </button>
          </div>
        </div>

        {langTab === 'es' ? (
          <div className="space-y-4">
            <div>
              <label className={labelCls}>Título (ES) *</label>
              <input required className={inputCls} value={form.title_es} onChange={(e) => setForm({ ...form, title_es: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Resumen corto (ES) *</label>
              <textarea rows={2} required className={inputCls} value={form.short_description_es} onChange={(e) => setForm({ ...form, short_description_es: e.target.value })} />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Tiempo estimado (ES)</label>
                <input className={inputCls} value={form.processing_time_es} onChange={(e) => setForm({ ...form, processing_time_es: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Nota de aranceles (ES)</label>
                <input className={inputCls} value={form.fee_notes_es} onChange={(e) => setForm({ ...form, fee_notes_es: e.target.value })} />
              </div>
            </div>
            <div>
              <label className={labelCls}>Contenido detallado (ES)</label>
              <RichTextEditor value={form.full_content_es} onChange={(html) => setForm({ ...form, full_content_es: html })} />
            </div>
            <div>
              <label className={labelCls}>Notas importantes / advertencias (ES)</label>
              <RichTextEditor value={form.important_notes_es} onChange={(html) => setForm({ ...form, important_notes_es: html })} />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className={labelCls}>Title (EN) *</label>
              <input required className={inputCls} value={form.title_en} onChange={(e) => setForm({ ...form, title_en: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Short Summary (EN) *</label>
              <textarea rows={2} required className={inputCls} value={form.short_description_en} onChange={(e) => setForm({ ...form, short_description_en: e.target.value })} />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Processing Time (EN)</label>
                <input className={inputCls} value={form.processing_time_en} onChange={(e) => setForm({ ...form, processing_time_en: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>Fee Notes (EN)</label>
                <input className={inputCls} value={form.fee_notes_en} onChange={(e) => setForm({ ...form, fee_notes_en: e.target.value })} />
              </div>
            </div>
            <div>
              <label className={labelCls}>Full Content (EN)</label>
              <RichTextEditor value={form.full_content_en} onChange={(html) => setForm({ ...form, full_content_en: html })} />
            </div>
            <div>
              <label className={labelCls}>Important Notes (EN)</label>
              <RichTextEditor value={form.important_notes_en} onChange={(html) => setForm({ ...form, important_notes_en: html })} />
            </div>
          </div>
        )}
      </div>

      {/* Dynamic Requirements Manager */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-slate-900 font-sans">Lista dinámica de recaudos ({requirements.length})</h2>
          <button
            type="button"
            onClick={addRequirement}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-100 hover:bg-[#0B1B3B] hover:text-white text-xs font-semibold transition cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Agregar recaudo
          </button>
        </div>

        <div className="space-y-3">
          {requirements.map((req, idx) => (
            <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-500">Recaudo #{idx + 1}</span>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                    <input type="checkbox" checked={req.is_mandatory} onChange={(e) => updateReq(idx, { is_mandatory: e.target.checked })} />
                    Obligatorio
                  </label>
                  <button type="button" onClick={() => removeReq(idx)} className="text-rose-500 hover:text-rose-700 cursor-pointer">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <input className={inputCls} placeholder="Título en español *" value={req.title_es} onChange={(e) => updateReq(idx, { title_es: e.target.value })} />
                <input className={inputCls} placeholder="Title in English *" value={req.title_en} onChange={(e) => updateReq(idx, { title_en: e.target.value })} />
                <input className={inputCls} placeholder="Descripción ES (opcional)" value={req.description_es || ''} onChange={(e) => updateReq(idx, { description_es: e.target.value })} />
                <input className={inputCls} placeholder="Description EN (optional)" value={req.description_en || ''} onChange={(e) => updateReq(idx, { description_en: e.target.value })} />
                <input className={inputCls} placeholder="Formatos aceptados (ej. PDF, JPG)" value={req.accepted_formats || ''} onChange={(e) => updateReq(idx, { accepted_formats: e.target.value })} />
                <input className={inputCls} placeholder="Condición si es opcional (ej. Solo menores)" value={req.condition_label_es || ''} onChange={(e) => updateReq(idx, { condition_label_es: e.target.value })} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Legal Bases Multi-Select */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900 font-sans">Bases legales vinculadas</h2>
        <div className="grid sm:grid-cols-2 gap-2.5">
          {legalBases.map((lb) => {
            const checked = legalIds.includes(lb.id);
            return (
              <label
                key={lb.id}
                className={cn(
                  'flex items-start gap-2.5 p-3 rounded-xl border text-xs cursor-pointer transition',
                  checked ? 'bg-[#0B1B3B]/5 border-[#0B1B3B]' : 'bg-white border-slate-200',
                )}
              >
                <input type="checkbox" checked={checked} onChange={() => toggleLegal(lb.id)} className="mt-0.5 accent-[#0B1B3B]" />
                <div>
                  <p className="font-bold text-slate-900">{lb.title_es}</p>
                  <p className="text-slate-500">{lb.jurisdiction.toUpperCase()} · {lb.code}</p>
                </div>
              </label>
            );
          })}
        </div>
      </div>
    </form>
  );
};
