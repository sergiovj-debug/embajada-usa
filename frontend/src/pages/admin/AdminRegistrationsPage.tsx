import React, { useEffect, useState } from 'react';
import { Download, Eye, Loader2, Search, X } from 'lucide-react';
import { apiRequest, downloadAuthenticatedBlob } from '../../lib/api';
import { cn } from '../../lib/utils';

export const AdminRegistrationsPage: React.FC = () => {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<any | null>(null);
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('pending');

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
    await apiRequest(`/admin/registrations/${selected.id}/status`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({ status, admin_notes: notes }),
    });
    setSelected({ ...selected, status, admin_notes: notes });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Registros Consulares (RCU)</h1>
        <p className="text-sm text-slate-500 mt-1">Revise expedientes enviados, descargue documentos adjuntos y genere la planilla oficial en PDF.</p>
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
                <th className="px-4 py-3">Estado EE. UU.</th>
                <th className="px-4 py-3">Estatus</th>
                <th className="px-5 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-5 py-3 font-mono-code text-xs font-bold text-[#0B1B3B]">{r.registration_code}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{r.first_names} {r.last_names}</p>
                    <p className="text-xs text-slate-400">{r.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">{r.us_city}, {r.us_state}</td>
                  <td className="px-4 py-3">
                    <span className={cn('px-2 py-0.5 rounded-full text-[11px] font-bold uppercase', r.status === 'verified' ? 'bg-emerald-100 text-emerald-800' : r.status === 'needs_correction' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800')}>
                      {r.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right space-x-2">
                    <button type="button" onClick={() => openDetail(r.id)} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-[#0B1B3B] hover:text-white text-xs font-semibold cursor-pointer">
                      <Eye className="h-3.5 w-3.5" />
                      Ver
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

      {/* Modal Detail */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <p className="font-mono-code text-xs font-bold text-[#9A7A12]">{selected.registration_code}</p>
                <h2 className="text-2xl font-bold text-slate-900">{selected.first_names} {selected.last_names}</h2>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"><X className="h-5 w-5" /></button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <p><strong>Pasaporte:</strong> {selected.passport_number} ({selected.passport_issuing_country})</p>
              <p><strong>Cédula:</strong> {selected.cedula_number || 'N/A'}</p>
              <p><strong>Estatus VE:</strong> {selected.venezuelan_status}</p>
              <p><strong>Estatus Migratorio:</strong> {selected.migratory_status}</p>
              <p className="sm:col-span-2"><strong>Dirección EE. UU.:</strong> {selected.us_address}, {selected.us_city}, {selected.us_state} {selected.us_zip_code}</p>
              <p className="sm:col-span-2"><strong>Emergencia EE. UU.:</strong> {selected.us_emergency_name} ({selected.us_emergency_relationship}) · {selected.us_emergency_mobile}</p>
              <p className="sm:col-span-2"><strong>Dirección VE:</strong> {selected.ve_address}, {selected.ve_city}, {selected.ve_state}</p>
            </div>

            {selected.documents?.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase text-slate-500">Documentos adjuntos</p>
                <div className="space-y-1.5">
                  {selected.documents.map((doc: any) => (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => downloadAuthenticatedBlob(`/admin/registrations/${selected.id}/documents/${doc.id}`, doc.original_filename)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 hover:border-[#C9A227] text-xs cursor-pointer"
                    >
                      <span className="font-semibold text-slate-800">{doc.requirement_type}: {doc.original_filename}</span>
                      <Download className="h-3.5 w-3.5 text-[#0B1B3B]" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3 pt-3 border-t border-slate-200">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Estatus</label>
                  <select className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="pending">Pendiente</option>
                    <option value="verified">Verificado</option>
                    <option value="needs_correction">Requiere corrección</option>
                    <option value="archived">Archivado</option>
                  </select>
                </div>
              </div>
              <textarea rows={2} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" placeholder="Notas internas del funcionario..." value={notes} onChange={(e) => setNotes(e.target.value)} />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={saveStatus} className="px-5 py-2 rounded-full bg-[#0B1B3B] text-white text-xs font-semibold cursor-pointer">
                  Actualizar Estatus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
