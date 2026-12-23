import React from 'react';
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Calendar,
  ExternalLink,
  FileText,
  HelpCircle,
  LayoutDashboard,
  Loader2,
  LogOut,
  Scale,
  Settings,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { VenezuelaCrest } from './PublicLayout';
import { cn } from '../lib/utils';

export const AdminLayout: React.FC = () => {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#061024] text-white">
        <Loader2 className="h-8 w-8 animate-spin text-[#E5C65C]" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  const menu = [
    { to: '/admin', label: 'Panel Principal', icon: LayoutDashboard, end: true },
    { to: '/admin/reportes', label: 'Inteligencia y Reportes', icon: BarChart3 },
    { to: '/admin/tramites', label: 'Trámites y Módulos', icon: FileText },
    { to: '/admin/registros', label: 'Registros Consulares', icon: UserCheck },
    { to: '/admin/citas', label: 'Citas y Agenda', icon: Calendar },
    { to: '/admin/faqs', label: 'Preguntas Frecuentes', icon: HelpCircle },
    { to: '/admin/bases-legales', label: 'Bases Legales', icon: Scale },
    { to: '/admin/configuracion', label: 'Anuncios y Auditoría', icon: Settings },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen flex bg-slate-100">
      {/* Sidebar */}
      <aside className="w-64 bg-[#061024] text-slate-200 flex flex-col shrink-0 border-r border-white/10">
        <div className="p-5 border-b border-white/10 flex items-center gap-3">
          <VenezuelaCrest className="h-9 w-9 shrink-0" />
          <div className="leading-tight min-w-0">
            <p className="font-display text-white font-semibold text-sm truncate">CMS Consular</p>
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#E5C65C] truncate">Washington, D.C.</p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {menu.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition',
                    isActive
                      ? 'bg-[#C9A227] text-[#061024] font-semibold'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white',
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <Link
            to="/"
            target="_blank"
            className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition"
          >
            <ExternalLink className="h-3.5 w-3.5 text-[#E5C65C]" />
            Ver portal público
          </Link>
          <div className="flex items-center justify-between gap-2 text-xs">
            <div className="min-w-0">
              <p className="font-semibold text-white truncate">{user.name}</p>
              <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="p-2 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 transition cursor-pointer"
              title="Cerrar sesión"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main workspace */}
      <main className="flex-1 min-w-0 overflow-y-auto p-6 lg:p-9">
        <div className="max-w-6xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
