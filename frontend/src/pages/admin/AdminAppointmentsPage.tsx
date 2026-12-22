import React, { useEffect, useState } from 'react';
import { Calendar, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { cn } from '../../lib/utils';

const DAYS = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

export const AdminAppointmentsPage: React.FC = () => {
  const [tab, setTab] = useState<'list' | 'schedules' | 'holidays'>('list');
  const [appointments, setAppointments] = useState<any[]>([]);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [holidays, setHolidays] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newHoliday, setNewHoliday] = useState({ date: '', name_es: '', name_en: '', country: 'usa' });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [aRes, sRes, hRes] = await Promise.all([
        apiRequest('/admin/appointments', { auth: true }),
        apiRequest('/admin/schedules', { auth: true }),
        apiRequest('/admin/holidays', { auth: true }),
      ]);
      setAppointments(aRes.data || []);
      setSchedules(sRes.data || []);
      setHolidays(hRes.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const updateStatus = async (id: number, status: string) => {
    await apiRequest(`/admin/appointments/${id}/status`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({ status }),
    });
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  };

  const saveSchedules = async () => {
    await apiRequest('/admin/schedules', {
      method: 'PUT',
      auth: true,
      body: JSON.stringify({ schedules }),
    });
    alert('Horarios actualizados.');
  };

  const addHoliday = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiRequest('/admin/holidays', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(newHoliday),
    });
    setNewHoliday({ date: '', name_es: '', name_en: '', country: 'usa' });
    loadAll();
  };

  const removeHoliday = async (id: number) => {
    await apiRequest(`/admin/holidays/${id}`, { method: 'DELETE', auth: true });
    setHolidays((prev) => prev.filter((h) => h.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Citas y Agenda Consular</h1>
          <p className="text-sm text-slate-500 mt-1">Gestione reservas, horarios semanales, cupos por bloque y feriados de EE. UU. / Venezuela.</p>
        </div>
        <div className="inline-flex rounded-full bg-white border border-slate-200 p-1">
          {([
            ['list', 'Citas'],
            ['schedules', 'Horarios y Cupos'],
            ['holidays', 'Feriados'],
          ] as const).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setTab(val)}
              className={cn('px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer', tab === val ? 'bg-[#0B1B3B] text-white' : 'text-slate-600')}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center"><Loader2 className="h-6 w-6 animate-spin" /></div>
      ) : tab === 'list' ? (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          {appointments.length === 0 ? (
            <div className="p-14 text-center text-sm text-slate-500">No hay citas registradas aún.</div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Código</th>
                  <th className="px-4 py-3">Solicitante</th>
                  <th className="px-4 py-3">Trámite</th>
                  <th className="px-4 py-3">Fecha / Hora (ET)</th>
                  <th className="px-5 py-3">Estatus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.map((a) => (
                  <tr key={a.id}>
                    <td className="px-5 py-3 font-mono-code text-xs font-bold">{a.confirmation_code}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{a.applicant_first_names} {a.applicant_last_names}</p>
                      <p className="text-xs text-slate-400">{a.applicant_email}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{a.procedure?.title_es}</td>
                    <td className="px-4 py-3 font-mono-code text-xs">{String(a.appointment_date).slice(0, 10)} · {String(a.start_time).slice(0, 5)}</td>
                    <td className="px-5 py-3">
                      <select
                        value={a.status}
                        onChange={(e) => updateStatus(a.id, e.target.value)}
                        className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold"
                      >
                        <option value="confirmed">Confirmada</option>
                        <option value="checked_in">En sede</option>
                        <option value="completed">Completada</option>
                        <option value="no_show">No asistió</option>
                        <option value="cancelled">Cancelada</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : tab === 'schedules' ? (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 space-y-4 shadow-sm">
          <div className="space-y-3">
            {schedules.map((s, idx) => (
              <div key={s.id} className="grid grid-cols-2 sm:grid-cols-6 gap-3 items-center p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <label className="inline-flex items-center gap-2 font-bold text-slate-800">
                  <input
                    type="checkbox"
                    checked={s.is_active}
                    onChange={(e) => setSchedules((prev) => prev.map((x, i) => (i === idx ? { ...x, is_active: e.target.checked } : x)))}
                  />
                  {DAYS[s.day_of_week]}
                </label>
                <input
                  type="time"
                  className="rounded-lg border border-slate-300 bg-white px-2 py-1.5"
                  value={String(s.start_time).slice(0, 5)}
                  onChange={(e) => setSchedules((prev) => prev.map((x, i) => (i === idx ? { ...x, start_time: e.target.value } : x)))}
                />
                <input
                  type="time"
                  className="rounded-lg border border-slate-300 bg-white px-2 py-1.5"
                  value={String(s.end_time).slice(0, 5)}
                  onChange={(e) => setSchedules((prev) => prev.map((x, i) => (i === idx ? { ...x, end_time: e.target.value } : x)))}
                />
                <input
                  type="number"
                  className="rounded-lg border border-slate-300 bg-white px-2 py-1.5"
                  value={s.slot_duration_minutes}
                  onChange={(e) => setSchedules((prev) => prev.map((x, i) => (i === idx ? { ...x, slot_duration_minutes: Number(e.target.value) } : x)))}
                  title="Duración (min)"
                />
                <input
                  type="number"
                  className="rounded-lg border border-slate-300 bg-white px-2 py-1.5"
                  value={s.capacity_per_slot}
                  onChange={(e) => setSchedules((prev) => prev.map((x, i) => (i === idx ? { ...x, capacity_per_slot: Number(e.target.value) } : x)))}
                  title="Cupos por bloque"
                />
                <span className="text-slate-400">min / cupos</span>
              </div>
            ))}
          </div>
          <button type="button" onClick={saveSchedules} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B1B3B] text-white text-sm font-semibold cursor-pointer">
            <Save className="h-4 w-4 text-[#E5C65C]" />
            Guardar Horarios
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <form onSubmit={addHoliday} className="bg-white rounded-2xl p-5 border border-slate-200 grid sm:grid-cols-5 gap-3 items-end">
            <div>
              <label className="block text-xs font-semibold mb-1">Fecha</label>
              <input type="date" required className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" value={newHoliday.date} onChange={(e) => setNewHoliday({ ...newHoliday, date: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Nombre ES</label>
              <input required className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" value={newHoliday.name_es} onChange={(e) => setNewHoliday({ ...newHoliday, name_es: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Name EN</label>
              <input required className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" value={newHoliday.name_en} onChange={(e) => setNewHoliday({ ...newHoliday, name_en: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">País</label>
              <select className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs" value={newHoliday.country} onChange={(e) => setNewHoliday({ ...newHoliday, country: e.target.value })}>
                <option value="usa">EE. UU.</option>
                <option value="venezuela">Venezuela</option>
                <option value="embassy">Embajada</option>
              </select>
            </div>
            <button type="submit" className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1B3B] text-white text-xs font-semibold cursor-pointer">
              <Plus className="h-3.5 w-3.5" />
              Añadir
            </button>
          </form>

          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
            {holidays.map((h) => (
              <div key={h.id} className="px-5 py-3 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-[#C9A227]" />
                  <span className="font-mono-code font-bold">{String(h.date).slice(0, 10)}</span>
                  <span className="font-semibold text-slate-900">{h.name_es}</span>
                  <span className="uppercase text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">{h.country}</span>
                </div>
                <button type="button" onClick={() => removeHoliday(h.id)} className="text-rose-500 hover:text-rose-700 cursor-pointer"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
