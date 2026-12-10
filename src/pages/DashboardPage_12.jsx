import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client_12';
import { useAuth } from '../context/AuthContext_12';

export default function DashboardPage() {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/reports')
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : res?.data || [];
        setReports(list);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const total = reports.length;
  const segera = reports.filter((r) => r.status_penanganan === 'Segera Ditangani').length;
  const perlu = reports.filter((r) => r.status_penanganan === 'Perlu Penanganan').length;
  const monitoring = reports.filter((r) => r.status_penanganan === 'Dalam Monitoring').length;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="glass-card rounded-3xl p-8">
        <h1 className="text-3xl font-bold">
          Halo, {user?.name || user?.username || 'Pengunjung'}!
        </h1>
        <p className="text-white/80 text-sm mt-1">
          Ringkasan laporan pencemaran Sungai Citarum.
        </p>

        {error && (
          <div className="mt-5 p-4 rounded-xl bg-rose-500/25 border border-rose-300/40 text-sm text-rose-100">
            {error}
          </div>
        )}

        {loading ? (
          <p className="mt-6 text-white/80">Memuat ringkasan data...</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
            <div className="rounded-2xl bg-white/10 border border-white/20 p-5">
              <p className="text-sm text-white/85 font-medium">Total Laporan</p>
              <p className="text-3xl font-bold mt-2">{total}</p>
            </div>
            <div className="rounded-2xl bg-white/10 border-t-2 border-t-rose-400 border border-white/20 p-5">
              <p className="text-sm text-white/85 font-medium">Segera Ditangani</p>
              <p className="text-3xl font-bold text-rose-300 mt-2">{segera}</p>
            </div>
            <div className="rounded-2xl bg-white/10 border-t-2 border-t-amber-300 border border-white/20 p-5">
              <p className="text-sm text-white/85 font-medium">Perlu Penanganan</p>
              <p className="text-3xl font-bold text-amber-300 mt-2">{perlu}</p>
            </div>
            <div className="rounded-2xl bg-white/10 border-t-2 border-t-sky-300 border border-white/20 p-5">
              <p className="text-sm text-white/85 font-medium">Dalam Monitoring</p>
              <p className="text-3xl font-bold text-sky-300 mt-2">{monitoring}</p>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/reports"
            className="px-6 py-2.5 rounded-xl font-semibold bg-cyan-400 text-slate-950 hover:bg-cyan-300 transition"
          >
            Lihat Semua Laporan
          </Link>
          <Link
            to="/reporters"
            className="px-6 py-2.5 rounded-xl font-semibold bg-white/20 hover:bg-white/30 text-white transition"
          >
            Lihat Rekap Pelapor (Relasi User)
          </Link>
        </div>
      </div>
    </div>
  );
}