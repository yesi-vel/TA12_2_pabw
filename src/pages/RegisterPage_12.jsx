import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext_12';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setSubmitting(true);
    try {
      const res = await register({
        name,
        email,
        password,
        password_confirmation: passwordConfirmation || password,
      });
      if (res?.token || res?.access_token) {
        navigate('/', { replace: true });
      } else {
        navigate('/login', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Registrasi gagal.');
      setFieldErrors(err.errors || {});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-120px)] flex items-center justify-center px-4 py-10">
      <div className="glass-card w-full max-w-md rounded-3xl p-8">
        <h1 className="text-2xl font-bold mb-1">Daftar Akun</h1>
        <p className="text-white/80 text-sm mb-6">Bergabung untuk melaporkan kondisi Sungai Citarum</p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/25 border border-rose-300/40 text-sm text-rose-100">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="text"
              placeholder="Nama Lengkap"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="glass-input w-full px-4 py-3 rounded-xl text-sm"
            />
            {fieldErrors.name && <p className="text-xs text-rose-200 mt-1">{fieldErrors.name[0]}</p>}
          </div>

          <div>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="glass-input w-full px-4 py-3 rounded-xl text-sm"
            />
            {fieldErrors.email && <p className="text-xs text-rose-200 mt-1">{fieldErrors.email[0]}</p>}
          </div>

          <div>
            <input
              type="password"
              placeholder="Password (min 6 karakter)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="glass-input w-full px-4 py-3 rounded-xl text-sm"
            />
            {fieldErrors.password && <p className="text-xs text-rose-200 mt-1">{fieldErrors.password[0]}</p>}
          </div>

          <div>
            <input
              type="password"
              placeholder="Konfirmasi Password"
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              className="glass-input w-full px-4 py-3 rounded-xl text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl font-semibold bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 hover:opacity-95 transition disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Mendaftarkan...' : 'Daftar'}
          </button>
        </form>

        <p className="text-center text-sm text-white/85 mt-5">
          Sudah punya akun?{' '}
          <Link to="/login" className="text-cyan-200 font-semibold underline">
            Login di sini
          </Link>
        </p>
      </div>
    </div>
  );
}