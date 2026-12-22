import React, { useEffect, useState } from 'react';
import { Loader2, Megaphone, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useBootstrap } from '../../contexts/BootstrapContext';
import { cn } from '../../lib/utils';
import type { Announcement } from '../../types';

export const AdminSettingsPage: React.FC = () => {
  const { refresh: refreshPublicBootstrap } = useBootstrap();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState({
    title_es: '',
    title_en: '',
    body_es: '',
    body_en: '',
    type: 'info',
    link_url: '/citas',
    link_label_es: 'Ver más',
    link_label_en: 'Learn more',
  });

  const load = async () => {
    setLoading(true);
    try {
      const [annRes, logRes] = await Promise.all([
        apiRequest<{ data: Announcement[] }>('/admin/announcements', { auth: true }),
        apiRequest('/admin/audit-logs', { auth: true }),
      ]);
      setAnnouncements(annRes.data || []);
      setLogs(logRes.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const addAnn = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/admin/announcements', {
      method: 'POST',
      auth: true,
      body: JSON.stringify({ ...draft, is_active: true, priority: 5 }),
    });
    setDraft({ title_es: '', title_en: '', body_es: '', body_en: '', type: 'info', link_url: '/citas', link_label_es: 'Ver más', link_label_en: 'Learn more' });
    refreshPublicBootstrap();
    load();
  };

  const toggleAnn = async (id: number) => {
    await apiRequest(`/admin/announcements/${id}/toggle`, { method: 'PATCH', auth: true });
    refreshPublicBootstrap();
    load();
  };

  const removeAnn = async (id: number) => {
    await apiRequest(`/admin/announcements/${id}`, { method: 'DELETE', auth: true });
    refreshPublicBootstrap();
    load();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Anuncios Globales y Auditoría</h1>
        <p className="text-sm text-slate-500 mt-1">Publique alertas superiores (jornadas móviles, feriados, avisos urgentes) y supervise el historial de cambios.</p>
      </div>

      <form onSubmit={addAnn} className="bg-white rounded-2xl p-6 border border-slate-200 space-y-3 shadow-sm">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 font-sans">
          <Megaphone className="h-4 w-4 text-[#C9A227]" />
          Publicar nuevo anuncio
        </h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <input required placeholder="Título ES" className="rounded-xl border border-slate-300 px-3 py-2 text-xs" value={draft.title_es} onChange={(e) => setDraft({ ...draft, title_es: e.target.value })} />
          <input required placeholder="Title EN" className="rounded-xl border border-slate-300 px-3 py-2 text-xs" value={draft.title_en} onChange={(e) => setDraft({ ...draft, title_en: e.target.value })} />
          <input required placeholder="Mensaje ES" className="rounded-xl border border-slate-300 px-3 py-2 text-xs" value={draft.body_es} onChange={(e) => setDraft({ ...draft, body_es: e.target.value })} />
          <input required placeholder="Body EN" className="rounded-xl border border-slate-300 px-3 py-2 text-xs" value={draft.body_en} onChange={(e) => setDraft({ ...draft, body_en: e.target.value })} />
          <select className="rounded-xl border border-slate-300 px-3 py-2 text-xs" value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value })}>
            <option value="info">Información</option>
            <option value="warning">Advertencia</option>
            <option value="urgent">Urgente</option>
            <option value="mobile_consulate">Jornada Consular Móvil</option>
          </select>
          <input placeholder="Enlace (ej. /registro-consular)" className="rounded-xl border border-slate-300 px-3 py-2 text-xs" value={draft.link_url} onChange={(e) => setDraft({ ...draft, link_url: e.target.value })} />
        </div>
        <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0B1B3B] text-white text-xs font-semibold cursor-pointer">
          <Plus className="h-3.5 w-3.5" />
          Publicar anuncio
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
        {loading ? (
          <div className="p-10 flex justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>
        ) : (
          announcements.map((a) => (
            <div key={a.id} className="px-5 py-3.5 flex items-center justify-between gap-4 text-xs">
              <div>
                <p className="font-bold text-slate-900">{a.title_es}</p>
                <p className="text-slate-500">{a.body_es}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button type="button" onClick={() => toggleAnn(a.id)} className={cn('px-3 py-1 rounded-full font-bold cursor-pointer', a.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600')}>
                  {a.is_active ? 'ON' : 'OFF'}
                </button>
                <button type="button" onClick={() => removeAnn(a.id)} className="text-rose-500 hover:text-rose-700 cursor-pointer"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-3 shadow-sm">
        <h2 className="text-base font-bold text-slate-900 font-sans">Historial de Auditoría</h2>
        <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
          {logs.map((l) => (
            <div key={l.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
              <div>
                <span className="font-bold uppercase text-[#0B1B3B]">{l.action}</span>{' '}
                <span>{l.entity_type} #{l.entity_id ?? '-'}</span>{' '}
                <span className="text-slate-400">por {l.user?.email || 'sistema'}</span>
              </div>
              <span className="font-mono-code text-slate-400">{new Date(l.created_at).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
