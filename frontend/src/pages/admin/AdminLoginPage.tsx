import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Lock } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { VenezuelaCrest } from '../../components/PublicLayout';

export const AdminLoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@embajadavenezuela-us.org');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await login(email, password);
      navigate('/admin');
    } catch (err: any) {
      setError(err?.message || 'Credenciales inválidas.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen ambient-mesh subtle-grid flex items-center justify-center p-4">
      <div className="w-full max-w-md glass-dark-strong rounded-3xl p-8 text-white shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <VenezuelaCrest className="h-12 w-12 mx-auto" />
          <h1 className="text-2xl font-bold">Panel CMS Consular</h1>
          <p className="text-xs text-slate-300">
            Embajada de Venezuela en EE. UU. · Washington, D.C.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Correo institucional</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#E5C65C]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Contraseña</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#E5C65C]"
            />
          </div>
          {error && <p className="text-xs text-rose-300 bg-rose-500/15 border border-rose-400/30 rounded-xl px-3 py-2">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-gradient-to-r from-[#C9A227] via-[#E5C65C] to-[#C9A227] text-[#061024] font-bold text-sm hover:brightness-105 disabled:opacity-60 cursor-pointer"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            Ingresar al Panel CMS
          </button>
        </form>

        <div className="pt-2 border-t border-white/10 text-center">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-[#E5C65C]">
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver al portal público
          </Link>
        </div>
      </div>
    </div>
  );
};
