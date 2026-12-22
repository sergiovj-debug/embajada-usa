import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, FileText, History, Loader2, Scale, UserCheck } from 'lucide-react';
import { apiRequest } from '../../lib/api';

export const AdminDashboardPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/admin/dashboard', { auth: true })
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-[#0B1B3B]" />
      </div>
    );
  }

  const m = data?.metrics ?? {};
  const cards = [
    { label: 'Trámites activos', value: m.active_procedures, sub: `${m.inactive_procedures} ocultos`, icon: FileText, to: '/admin/tramites', color: 'text-blue-700 bg-blue-50' },
    { label: 'Registros RCU', value: m.total_registrations, sub: `${m.pending_registrations} pendientes`, icon: UserCheck, to: '/admin/registros', color: 'text-emerald-700 bg-emerald-50' },
    { label: 'Citas próximas', value: m.upcoming_appointments, sub: `${m.today_appointments} hoy`, icon: Calendar, to: '/admin/citas', color: 'text-amber-700 bg-amber-50' },
    { label: 'Bases legales / FAQs', value: m.active_legal_bases, sub: `${m.active_faqs} FAQs activas`, icon: Scale, to: '/admin/bases-legales', color: 'text-purple-700 bg-purple-50' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Panel de Control Consular</h1>
        <p className="text-sm text-slate-500 mt-1">
          Gestión en tiempo real de trámites, recaudos, registros consulares, citas y marco legal (Washington, D.C.).
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.label}
              to={c.to}
              className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-[#C9A227] transition shadow-sm space-y-3"
            >
              <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${c.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-3xl font-bold text-slate-900">{c.value ?? 0}</p>
                <p className="text-sm font-semibold text-slate-700">{c.label}</p>
                <p className="text-xs text-slate-400">{c.sub}</p>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 font-sans">Próximas citas</h2>
            <Link to="/admin/citas" className="text-xs font-semibold text-[#9A7A12] hover:underline">Ver todas</Link>
          </div>
          {data?.upcoming_list?.length === 0 ? (
            <p className="text-sm text-slate-500">No hay citas próximas registradas.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {data?.upcoming_list?.map((a: any) => (
                <div key={a.id} className="py-3 flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-slate-900">{a.applicant_first_names} {a.applicant_last_names}</p>
                    <p className="text-xs text-slate-500">{a.procedure?.title_es}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono-code text-xs font-bold text-[#0B1B3B]">{a.appointment_date}</p>
                    <p className="text-[11px] text-slate-400">{String(a.start_time).slice(0, 5)} ET</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 font-sans flex items-center gap-2">
              <History className="h-4 w-4 text-[#C9A227]" />
              Auditoría reciente
            </h2>
            <Link to="/admin/configuracion" className="text-xs font-semibold text-[#9A7A12] hover:underline">Ver historial</Link>
          </div>
          <div className="divide-y divide-slate-100">
            {data?.recent_logs?.map((log: any) => (
              <div key={log.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-bold uppercase text-[#0B1B3B]">{log.action}</span>{' '}
                  <span className="text-slate-600">{log.entity_type} #{log.entity_id ?? '-'}</span>
                  <p className="text-slate-400">{log.user?.email || 'sistema'}</p>
                </div>
                <span className="text-slate-400 font-mono-code whitespace-nowrap">
                  {new Date(log.created_at).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
