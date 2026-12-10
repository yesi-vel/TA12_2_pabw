import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext_12';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setSubmitting(true);
    try {
      await login({ email, password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Login gagal.');
      setFieldErrors(err.errors || {});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-120px)] flex items-center justify-center px-4 py-10">
      <div className="glass-card w-full max-w-md rounded-3xl p-8">
        <h1 className="text-3xl font-bold text-center">CitaClean</h1>
        <p className="text-center text-white/80 text-sm mt-1 mb-6">
          Silakan masuk untuk mengakses pelaporan Sungai Citarum
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/25 border border-rose-300/40 text-sm text-rose-100">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="email"
              placeholder="Alamat Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="glass-input w-full px-4 py-3 rounded-xl text-sm"
            />
            {fieldErrors.email && <p className="text-xs text-rose-200 mt-1">{fieldErrors.email[0]}</p>}
          </div>

          <div>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="glass-input w-full px-4 py-3 rounded-xl text-sm"
            />
            {fieldErrors.password && <p className="text-xs text-rose-200 mt-1">{fieldErrors.password[0]}</p>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl font-semibold bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 hover:opacity-95 transition disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <p className="text-center text-sm text-white/85 mt-5">
          Belum punya akun?{' '}
          <Link to="/register" className="text-cyan-200 font-semibold underline">
            Daftar Sekarang
          </Link>
        </p>
      </div>
    </div>
  );
}