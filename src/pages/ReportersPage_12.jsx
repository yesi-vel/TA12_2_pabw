import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client_12';

export default function ReportersPage() {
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

  // Kelompokkan laporan berdasarkan relasi user_id -> users
  const groupedByUser = Object.values(
    reports.reduce((acc, report) => {
      const uid = report.user_id || 'unknown';
      if (!acc[uid]) {
        acc[uid] = {
          user_id: uid,
          name: report.user?.name || report.user?.username || `Pelapor #${uid}`,
          email: report.user?.email || '-',
          reports: [],
        };
      }
      acc[uid].reports.push(report);
      return acc;
    }, {})
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold">Data Pelapor & Riwayat Kontribusi</h1>
        <p className="text-sm text-white/80 mt-1">
          Relasi tabel <code>users</code> dan <code>reports</code> (berdasarkan <code>user_id</code>)
        </p>
      </div>

      {error && (
        <div className="mb-4 p-4 rounded-xl bg-rose-500/25 border border-rose-300/40 text-rose-100 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="glass-card rounded-2xl p-6 text-white/85">Memuat data relasi pelapor...</div>
      ) : groupedByUser.length === 0 ? (
        <div className="glass-card rounded-2xl p-6 text-white/85">Belum ada data pelapor.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {groupedByUser.map((pelapor) => (
            <div key={pelapor.user_id} className="glass-card rounded-3xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">{pelapor.name}</h2>
                    <p className="text-xs text-white/75">{pelapor.email} (ID: {pelapor.user_id})</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-cyan-400/25 border border-cyan-300/35 text-xs font-semibold text-cyan-100">
                    {pelapor.reports.length} Laporan
                  </span>
                </div>

                <ul className="mt-4 space-y-2 border-t border-white/15 pt-4 text-sm">
                  {pelapor.reports.map((rep) => (
                    <li key={rep.id} className="flex items-center justify-between gap-2">
                      <Link to={`/reports/${rep.id}`} className="text-cyan-200 hover:underline truncate">
                        • {rep.lokasi_sungai} ({rep.kategori_pencemaran})
                      </Link>
                      <span className="text-xs text-white/75 whitespace-nowrap">
                        {rep.status_penanganan}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 pt-4 border-t border-white/15">
                <Link
                  to={`/reports?user_id=${pelapor.user_id}`}
                  className="text-xs font-semibold text-cyan-200 hover:underline"
                >
                  Filter semua laporan milik {pelapor.name} →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}