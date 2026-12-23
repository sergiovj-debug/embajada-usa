import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, ExternalLink, Loader2, Plus, Search, Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useBootstrap } from '../../contexts/BootstrapContext';
import { cn, formatStatusLabel } from '../../lib/utils';
import type { Procedure } from '../../types';

export const AdminProceduresPage: React.FC = () => {
  const { refresh: refreshPublicBootstrap } = useBootstrap();
  const [items, setItems] = useState<Procedure[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const load = () => {
    setLoading(true);
    const q = search.trim() ? `?q=${encodeURIComponent(search.trim())}` : '';
    apiRequest<{ data: Procedure[] }>(`/admin/procedures${q}`, { auth: true })
      .then((res) => setItems(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [search]);

  const handleToggle = async (proc: Procedure) => {
    setTogglingId(proc.id);
    try {
      const res = await apiRequest<{ data: Procedure }>(`/admin/procedures/${proc.id}/toggle`, {
        method: 'PATCH',
        auth: true,
      });
      setItems((prev) => prev.map((p) => (p.id === proc.id ? { ...p, is_active: res.data.is_active } : p)));
      refreshPublicBootstrap();
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async (proc: Procedure) => {
    if (!window.confirm(`¿Eliminar permanentemente "${proc.title_es}"?`)) return;
    await apiRequest(`/admin/procedures/${proc.id}`, { method: 'DELETE', auth: true });
    setItems((prev) => prev.filter((p) => p.id !== proc.id));
    refreshPublicBootstrap();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Trámites y Módulos</h1>
          <p className="text-sm text-slate-500 mt-1">
            Encienda o apague cualquier trámite con 1 clic, o edite sus textos bilingües, recaudos, aranceles y bases legales.
          </p>
        </div>
        <Link
          to="/admin/tramites/nuevo"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B1B3B] text-white text-sm font-semibold hover:bg-[#132C60] transition shadow"
        >
          <Plus className="h-4 w-4 text-[#E5C65C]" />
          Nuevo Trámite
        </Link>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-slate-200 flex items-center gap-3">
        <Search className="h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar trámite por título o slug..."
          className="w-full text-sm outline-none"
        />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-16 flex justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-[#0B1B3B]" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Trámite</th>
                  <th className="px-4 py-3.5">Categoría</th>
                  <th className="px-4 py-3.5">Estado</th>
                  <th className="px-4 py-3.5">Arancel</th>
                  <th className="px-4 py-3.5 text-center">Visible (ON/OFF)</th>
                  <th className="px-5 py-3.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((proc) => (
                  <tr key={proc.id} className={cn(!proc.is_active && 'bg-slate-50/70 opacity-75')}>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{proc.title_es}</p>
                      <p className="text-xs text-slate-400 font-mono-code">/{proc.slug}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {proc.category?.name_es}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={cn(
                          'px-2 py-0.5 rounded-full text-[11px] font-semibold',
                          proc.status === 'available'
                            ? 'bg-emerald-100 text-emerald-800'
                            : proc.status === 'external_online'
                              ? 'bg-sky-100 text-sky-800'
                              : proc.status === 'coming_soon'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800',
                        )}
                      >
                        {formatStatusLabel(proc.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-700">
                      {proc.is_free ? 'Gratuito' : proc.fee_usd ? `$${Number(proc.fee_usd).toFixed(0)} USD` : '—'}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <button
                        type="button"
                        disabled={togglingId === proc.id}
                        onClick={() => handleToggle(proc)}
                        className={cn(
                          'relative inline-flex h-6 w-11 items-center rounded-full transition cursor-pointer',
                          proc.is_active ? 'bg-emerald-500' : 'bg-slate-300',
                        )}
                        title={proc.is_active ? 'Apagar trámite' : 'Encender trámite'}
                      >
                        <span
                          className={cn(
                            'inline-block h-4 w-4 transform rounded-full bg-white transition',
                            proc.is_active ? 'translate-x-6' : 'translate-x-1',
                          )}
                        />
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-1">
                      <Link
                        to={`/admin/tramites/${proc.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-[#0B1B3B] hover:text-white text-xs font-semibold transition"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Editar
                      </Link>
                      {proc.is_active && (
                        <Link
                          to={`/tramites/${proc.slug}`}
                          target="_blank"
                          className="inline-flex items-center p-1.5 rounded-lg text-slate-500 hover:text-[#0B1B3B] hover:bg-slate-100"
                          title="Ver en portal"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelete(proc)}
                        className="inline-flex items-center p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Eliminar"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
