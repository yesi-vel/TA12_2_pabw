import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext_12';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navClass = ({ isActive }) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium transition ${
      isActive ? 'bg-white/25 text-white' : 'text-white/85 hover:bg-white/15 hover:text-white'
    }`;

  return (
    <header className="bg-slate-900/35 backdrop-blur-md border-b border-white/15 sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <Link to="/" className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-full bg-cyan-300" />
          CitaClean
        </Link>

        <nav className="flex flex-wrap items-center gap-2">
          <NavLink to="/" end className={navClass}>
            Dashboard
          </NavLink>
          <NavLink to="/reports" className={navClass}>
            Daftar Laporan
          </NavLink>
          <NavLink to="/reporters" className={navClass}>
            Data Pelapor
          </NavLink>

          {isAuthenticated ? (
            <>
              <Link
                to="/reports/create"
                className="px-3.5 py-1.5 rounded-lg text-sm font-semibold bg-cyan-400 text-slate-950 hover:bg-cyan-300 transition"
              >
                + Tambah Laporan
              </Link>
              <span className="text-xs sm:text-sm text-cyan-100 px-2">
                Halo, <strong>{user?.name || user?.username || user?.email}</strong>
              </span>
              <button
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg text-sm font-medium bg-rose-500/85 hover:bg-rose-500 text-white transition cursor-pointer"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navClass}>
                Login
              </NavLink>
              <NavLink
                to="/register"
                className="px-3.5 py-1.5 rounded-lg text-sm font-semibold bg-cyan-400 text-slate-950 hover:bg-cyan-300 transition"
              >
                Daftar
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}