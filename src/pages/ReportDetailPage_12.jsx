import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from '../api/client_12';
import { useAuth } from '../context/AuthContext_12';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/$/, '');

export default function ReportDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest(`/reports/${id}`)
      .then((res) => {
        if (!active) return;
        setReport(res?.data || res);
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
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Hapus laporan pencemaran ini?')) return;
    try {
      await apiRequest(`/reports/${id}`, { method: 'DELETE' });
      navigate('/reports');
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return <div className="max-w-3xl mx-auto px-4 py-10">Memuat detail laporan...</div>;
  }

  if (error || !report) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="glass-card rounded-2xl p-6 text-rose-100">
          {error || 'Laporan tidak ditemukan.'}
        </div>
      </div>
    );
  }

  const isOwner = isAuthenticated && Number(user?.id) === Number(report.user_id);
  const reporterName = report.user?.name || report.user?.username || `Pelapor #${report.user_id}`;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Link to="/reports" className="text-sm text-cyan-200 hover:underline">
        ← Kembali ke Daftar Laporan
      </Link>

      <div className="glass-card rounded-3xl p-8 mt-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-cyan-400/25 text-cyan-100 border border-cyan-300/30">
              {report.status_penanganan}
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold mt-2">{report.lokasi_sungai}</h1>
            <p className="text-sm text-white/80 mt-1">
              Kategori: <strong>{report.kategori_pencemaran}</strong> • Waktu: {report.waktu_laporan}
            </p>
            <p className="text-sm text-cyan-100 mt-1">
              Dilaporkan oleh:{' '}
              <Link to={`/reports?user_id=${report.user_id}`} className="underline font-semibold">
                {reporterName}
              </Link>
            </p>
          </div>

          {isOwner && (
            <div className="flex gap-2">
              <Link
                to={`/reports/${report.id}/edit`}
                className="px-4 py-2 rounded-xl bg-blue-500 hover:bg-blue-400 text-sm font-semibold"
              >
                Edit Laporan
              </Link>
              <button
                onClick={handleDelete}
                className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-sm font-semibold cursor-pointer"
              >
                Hapus Laporan
              </button>
            </div>
          )}
        </div>

        <div className="mt-6 pt-6 border-t border-white/15">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white/75 mb-2">
            Deskripsi Kejadian
          </h2>
          <p className="text-white/95 leading-relaxed whitespace-pre-line">{report.deskripsi}</p>
        </div>

        {report.bukti_path && (
          <div className="mt-6 pt-6 border-t border-white/15">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white/75 mb-3">
              Foto Bukti Lapangan
            </h2>
            <img
              src={`${API_BASE}/reports/${report.id}/bukti`}
              alt="Foto bukti pencemaran"
              className="w-full max-h-96 object-cover rounded-2xl border border-white/25"
            />
            <a
              href={`${API_BASE}/reports/${report.id}/bukti`}
              target="_blank"
              rel="noreferrer"
              className="inline-block mt-3 text-sm text-cyan-200 underline"
            >
              Buka / unduh foto bukti ukuran penuh
            </a>
          </div>
        )}
      </div>
    </div>
  );
}