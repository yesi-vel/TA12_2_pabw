import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../api/client_12';
import { useAuth } from '../context/AuthContext_12';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/$/, '');

export default function ReportsPage() {
  const { user, isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const filterUserId = searchParams.get('user_id');

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const fetchReports = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/reports');
      const list = Array.isArray(res) ? res : res?.data || [];
      setReports(list);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleDelete = async (reportId) => {
    if (!window.confirm('Yakin ingin menghapus laporan ini?')) return;
    setActionError('');
    try {
      await apiRequest(`/reports/${reportId}`, { method: 'DELETE' });
      setReports((prev) => prev.filter((item) => item.id !== reportId));
    } catch (err) {
      setActionError(err.message);
    }
  };

  const displayedReports = filterUserId
    ? reports.filter((r) => String(r.user_id) === String(filterUserId))
    : reports;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Daftar Laporan Pencemaran</h1>
          {filterUserId && (
            <div className="mt-1 flex items-center gap-2 text-sm text-cyan-200">
              <span>Menampilkan laporan milik Pelapor ID #{filterUserId}</span>
              <button
                onClick={() => setSearchParams({})}
                className="underline text-white hover:text-cyan-200 cursor-pointer"
              >
                (Tampilkan Semua)
              </button>
            </div>
          )}
        </div>

        {isAuthenticated && (
          <Link
            to="/reports/create"
            className="px-4 py-2.5 rounded-xl font-semibold bg-cyan-400 text-slate-950 hover:bg-cyan-300 transition text-sm"
          >
            + Tambah Laporan Baru
          </Link>
        )}
      </div>

      {error && (
        <div className="mb-4 p-4 rounded-xl bg-rose-500/25 border border-rose-300/40 text-rose-100 text-sm">
          {error}
        </div>
      )}

      {actionError && (
        <div className="mb-4 p-4 rounded-xl bg-rose-500/25 border border-rose-300/40 text-rose-100 text-sm">
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="glass-card rounded-2xl p-6 text-white/85">Memuat daftar laporan...</div>
      ) : displayedReports.length === 0 ? (
        <div className="glass-card rounded-2xl p-6 text-white/85">Belum ada data laporan.</div>
      ) : (
        <div className="glass-card rounded-3xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-white/15 border-b border-white/20">
                <th className="py-3.5 px-4">Lokasi Sungai</th>
                <th className="py-3.5 px-4">Waktu</th>
                <th className="py-3.5 px-4">Kategori</th>
                <th className="py-3.5 px-4">Pelapor (Relasi User)</th>
                <th className="py-3.5 px-4">Bukti</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/15">
              {displayedReports.map((item) => {
                const isOwner = isAuthenticated && Number(user?.id) === Number(item.user_id);
                const reporterName = item.user?.name || item.user?.username || `User #${item.user_id}`;
                return (
                  <tr key={item.id} className="hover:bg-white/5 transition">
                    <td className="py-3.5 px-4 font-semibold">
                      <Link to={`/reports/${item.id}`} className="hover:underline text-cyan-200">
                        {item.lokasi_sungai}
                      </Link>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">{item.waktu_laporan}</td>
                    <td className="py-3.5 px-4">{item.kategori_pencemaran}</td>
                    <td className="py-3.5 px-4">
                      <Link
                        to={`/reporters`}
                        className="inline-flex items-center px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-medium"
                      >
                        {reporterName}
                      </Link>
                    </td>
                    <td className="py-3.5 px-4">
                      {item.bukti_path ? (
                        <img
                          src={`${API_BASE}/reports/${item.id}/bukti`}
                          alt={`Bukti ${item.lokasi_sungai}`}
                          className="w-20 h-12 object-cover rounded-lg border border-white/25"
                        />
                      ) : (
                        <span className="text-xs text-white/60">Tidak ada foto</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">{item.status_penanganan}</td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                      <Link
                        to={`/reports/${item.id}`}
                        className="inline-block px-3 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-xs font-semibold"
                      >
                        Detail
                      </Link>
                      {isOwner && (
                        <>
                          <Link
                            to={`/reports/${item.id}/edit`}
                            className="inline-block px-3 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-400 text-xs font-semibold"
                          >
                            Edit
                          </Link>
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="px-3 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-xs font-semibold cursor-pointer"
                          >
                            Hapus
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}