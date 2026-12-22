import React, { useEffect, useState } from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { cn } from '../../lib/utils';
import type { Faq, LegalBasis } from '../../types';

export const AdminFaqsPage: React.FC = () => {
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState({ question_es: '', question_en: '', answer_es: '', answer_en: '', category_slug: 'general', is_featured: false });

  const load = () => {
    setLoading(true);
    apiRequest<{ data: Faq[] }>('/admin/faqs', { auth: true })
      .then((res) => setFaqs(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const createFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/admin/faqs', {
      method: 'POST',
      auth: true,
      body: JSON.stringify({
        ...draft,
        answer_es: `<p>${draft.answer_es}</p>`,
        answer_en: `<p>${draft.answer_en}</p>`,
      }),
    });
    setDraft({ question_es: '', question_en: '', answer_es: '', answer_en: '', category_slug: 'general', is_featured: false });
    load();
  };

  const toggle = async (id: number) => {
    const res = await apiRequest<{ data: Faq }>(`/admin/faqs/${id}/toggle`, { method: 'PATCH', auth: true });
    setFaqs((prev) => prev.map((f) => (f.id === id ? { ...f, is_active: res.data.is_active } : f)));
  };

  const remove = async (id: number) => {
    await apiRequest(`/admin/faqs/${id}`, { method: 'DELETE', auth: true });
    setFaqs((prev) => prev.filter((f) => f.id !== id));
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-slate-900">Preguntas Frecuentes (FAQ)</h1>

      <form onSubmit={createFaq} className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3">
        <h2 className="text-sm font-bold text-slate-800 font-sans">Nueva pregunta frecuente</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <input required placeholder="Pregunta (ES)" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" value={draft.question_es} onChange={(e) => setDraft({ ...draft, question_es: e.target.value })} />
          <input required placeholder="Question (EN)" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" value={draft.question_en} onChange={(e) => setDraft({ ...draft, question_en: e.target.value })} />
          <textarea required rows={2} placeholder="Respuesta (ES)" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" value={draft.answer_es} onChange={(e) => setDraft({ ...draft, answer_es: e.target.value })} />
          <textarea required rows={2} placeholder="Answer (EN)" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" value={draft.answer_en} onChange={(e) => setDraft({ ...draft, answer_en: e.target.value })} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-semibold">
            <input type="checkbox" checked={draft.is_featured} onChange={(e) => setDraft({ ...draft, is_featured: e.target.checked })} />
            Destacar en portada
          </label>
          <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0B1B3B] text-white text-xs font-semibold cursor-pointer">
            <Plus className="h-3.5 w-3.5" />
            Crear FAQ
          </button>
        </div>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
        {loading ? (
          <div className="p-12 flex justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>
        ) : (
          faqs.map((f) => (
            <div key={f.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-semibold text-sm text-slate-900 truncate">{f.question_es}</p>
                <p className="text-xs text-slate-400 truncate">{f.question_en}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => toggle(f.id)}
                  className={cn('px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer', f.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600')}
                >
                  {f.is_active ? 'ON' : 'OFF'}
                </button>
                <button type="button" onClick={() => remove(f.id)} className="text-rose-500 hover:text-rose-700 cursor-pointer"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export const AdminLegalBasesPage: React.FC = () => {
  const [items, setItems] = useState<LegalBasis[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState({ code: '', jurisdiction: 'usa', title_es: '', title_en: '', citation_es: '', citation_en: '', summary_es: '', summary_en: '' });

  const load = () => {
    setLoading(true);
    apiRequest<{ data: LegalBasis[] }>('/admin/legal-bases', { auth: true })
      .then((res) => setItems(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const createBasis = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/admin/legal-bases', { method: 'POST', auth: true, body: JSON.stringify(draft) });
    setDraft({ code: '', jurisdiction: 'usa', title_es: '', title_en: '', citation_es: '', citation_en: '', summary_es: '', summary_en: '' });
    load();
  };

  const toggle = async (id: number) => {
    const res = await apiRequest<{ data: LegalBasis }>(`/admin/legal-bases/${id}/toggle`, { method: 'PATCH', auth: true });
    setItems((prev) => prev.map((b) => (b.id === id ? { ...b, is_active: res.data.is_active } : b)));
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-slate-900">Bases Legales (VE · EE. UU. · Internacional)</h1>

      <form onSubmit={createBasis} className="bg-white rounded-2xl p-5 border border-slate-200 space-y-3">
        <div className="grid sm:grid-cols-3 gap-3">
          <input required placeholder="Código (ej. US-STATE-XYZ)" className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-mono-code" value={draft.code} onChange={(e) => setDraft({ ...draft, code: e.target.value })} />
          <select className="rounded-xl border border-slate-300 px-3 py-2 text-xs" value={draft.jurisdiction} onChange={(e) => setDraft({ ...draft, jurisdiction: e.target.value })}>
            <option value="venezuela">Venezuela</option>
            <option value="usa">Estados Unidos</option>
            <option value="international">Internacional</option>
          </select>
          <input placeholder="Cita ES (G.O. / CFR)" className="rounded-xl border border-slate-300 px-3 py-2 text-xs" value={draft.citation_es} onChange={(e) => setDraft({ ...draft, citation_es: e.target.value })} />
          <input required placeholder="Título ES" className="rounded-xl border border-slate-300 px-3 py-2 text-xs" value={draft.title_es} onChange={(e) => setDraft({ ...draft, title_es: e.target.value })} />
          <input required placeholder="Title EN" className="rounded-xl border border-slate-300 px-3 py-2 text-xs" value={draft.title_en} onChange={(e) => setDraft({ ...draft, title_en: e.target.value })} />
          <input placeholder="Citation EN" className="rounded-xl border border-slate-300 px-3 py-2 text-xs" value={draft.citation_en} onChange={(e) => setDraft({ ...draft, citation_en: e.target.value })} />
          <textarea required rows={2} placeholder="Resumen ES" className="rounded-xl border border-slate-300 px-3 py-2 text-xs sm:col-span-2" value={draft.summary_es} onChange={(e) => setDraft({ ...draft, summary_es: e.target.value })} />
          <textarea required rows={2} placeholder="Summary EN" className="rounded-xl border border-slate-300 px-3 py-2 text-xs" value={draft.summary_en} onChange={(e) => setDraft({ ...draft, summary_en: e.target.value })} />
        </div>
        <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0B1B3B] text-white text-xs font-semibold cursor-pointer">
          <Plus className="h-3.5 w-3.5" />
          Añadir Base Legal
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
        {loading ? (
          <div className="p-12 flex justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>
        ) : (
          items.map((b) => (
            <div key={b.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-sm text-slate-900">{b.title_es}</p>
                <p className="text-xs text-slate-500">{b.jurisdiction.toUpperCase()} · {b.code} · {b.citation_es}</p>
              </div>
              <button
                type="button"
                onClick={() => toggle(b.id)}
                className={cn('px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer', b.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600')}
              >
                {b.is_active ? 'ON' : 'OFF'}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
