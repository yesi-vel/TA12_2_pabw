import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from '../api/client_12';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/$/, '');

export default function ReportFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [lokasiSungai, setLokasiSungai] = useState('');
  const [waktuLaporan, setWaktuLaporan] = useState('');
  const [kategoriPencemaran, setKategoriPencemaran] = useState('');
  const [statusPenanganan, setStatusPenanganan] = useState('Perlu Penanganan');
  const [deskripsi, setDeskripsi] = useState('');
  const [buktiFile, setBuktiFile] = useState(null);
  const [existingBukti, setExistingBukti] = useState('');
  const [removeBukti, setRemoveBukti] = useState(false);

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    apiRequest(`/reports/${id}`)
      .then((res) => {
        if (!active) return;
        const item = res?.data || res;
        setLokasiSungai(item.lokasi_sungai || '');
        setWaktuLaporan((item.waktu_laporan || '').replace(' ', 'T').slice(0, 16));
        setKategoriPencemaran(item.kategori_pencemaran || '');
        setStatusPenanganan(item.status_penanganan || 'Perlu Penanganan');
        setDeskripsi(item.deskripsi || '');
        setExistingBukti(item.bukti_path || '');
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
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('lokasi_sungai', lokasiSungai);
      formData.append('waktu_laporan', waktuLaporan.replace('T', ' '));
      formData.append('kategori_pencemaran', kategoriPencemaran);
      formData.append('status_penanganan', statusPenanganan);
      formData.append('deskripsi', deskripsi);

      if (buktiFile) {
        formData.append('bukti', buktiFile);
      }
      if (isEdit) {
        formData.append('_method', 'PATCH');
        if (removeBukti) {
          formData.append('remove_bukti', '1');
          formData.append('remove_file', '1');
        }
      }

      const res = await apiRequest(isEdit ? `/reports/${id}` : '/reports', {
        method: 'POST',
        body: formData,
      });

      const saved = res?.data || res;
      navigate(saved?.id ? `/reports/${saved.id}` : '/reports');
    } catch (err) {
      setError(err.message || 'Gagal menyimpan laporan.');
      setFieldErrors(err.errors || {});
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="max-w-2xl mx-auto px-4 py-10">Memuat data laporan...</div>;
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Link to="/reports" className="text-sm text-cyan-200 hover:underline">
        ← Kembali ke Daftar Laporan
      </Link>

      <div className="glass-card rounded-3xl p-8 mt-4">
        <h1 className="text-2xl font-bold mb-6">
          {isEdit ? 'Edit Data Laporan Pencemaran' : 'Tambah Laporan Baru'}
        </h1>

        {error && (
          <div className="mb-4 p-3.5 rounded-xl bg-rose-500/25 border border-rose-300/40 text-sm text-rose-100">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Lokasi Sungai</label>
            <input
              type="text"
              placeholder="Contoh: Desa Bawan / Dayeuhkolot"
              value={lokasiSungai}
              onChange={(e) => setLokasiSungai(e.target.value)}
              className="glass-input w-full px-4 py-2.5 rounded-xl text-sm"
            />
            {fieldErrors.lokasi_sungai && (
              <p className="text-xs text-rose-200 mt-1">{fieldErrors.lokasi_sungai[0]}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Waktu Kejadian</label>
            <input
              type="datetime-local"
              value={waktuLaporan}
              onChange={(e) => setWaktuLaporan(e.target.value)}
              className="glass-input w-full px-4 py-2.5 rounded-xl text-sm"
            />
            {fieldErrors.waktu_laporan && (
              <p className="text-xs text-rose-200 mt-1">{fieldErrors.waktu_laporan[0]}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Kategori Pencemaran</label>
            <select
              value={kategoriPencemaran}
              onChange={(e) => setKategoriPencemaran(e.target.value)}
              className="glass-input w-full px-4 py-2.5 rounded-xl text-sm"
            >
              <option value="">-- Pilih Kategori --</option>
              <option value="Limbah Industri">Limbah Industri</option>
              <option value="Sampah Rumah Tangga">Sampah Rumah Tangga</option>
              <option value="Limbah Pertanian">Limbah Pertanian</option>
              <option value="Lainnya">Lainnya</option>
            </select>
            {fieldErrors.kategori_pencemaran && (
              <p className="text-xs text-rose-200 mt-1">{fieldErrors.kategori_pencemaran[0]}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Status Penanganan</label>
            <select
              value={statusPenanganan}
              onChange={(e) => setStatusPenanganan(e.target.value)}
              className="glass-input w-full px-4 py-2.5 rounded-xl text-sm"
            >
              <option value="Perlu Penanganan">Perlu Penanganan</option>
              <option value="Segera Ditangani">Segera Ditangani</option>
              <option value="Dalam Monitoring">Dalam Monitoring</option>
              <option value="Selesai">Selesai</option>
            </select>
            {fieldErrors.status_penanganan && (
              <p className="text-xs text-rose-200 mt-1">{fieldErrors.status_penanganan[0]}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Deskripsi</label>
            <textarea
              rows="4"
              placeholder="Jelaskan kondisi pencemaran di lokasi..."
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              className="glass-input w-full px-4 py-2.5 rounded-xl text-sm"
            />
            {fieldErrors.deskripsi && (
              <p className="text-xs text-rose-200 mt-1">{fieldErrors.deskripsi[0]}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Foto Bukti (JPG, JPEG, PNG - Maks 2 MB)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/jpg"
              onChange={(e) => {
                setBuktiFile(e.target.files?.[0] || null);
                if (e.target.files?.[0]) setRemoveBukti(false);
              }}
              className="glass-input w-full px-3 py-2 rounded-xl text-sm file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-cyan-400 file:text-slate-950 file:font-semibold"
            />
            {(fieldErrors.bukti || fieldErrors.bukti_path) && (
              <p className="text-xs text-rose-200 mt-1">
                {fieldErrors.bukti?.[0] || fieldErrors.bukti_path?.[0]}
              </p>
            )}

            {isEdit && existingBukti && (
              <div className="mt-3 p-3 rounded-xl bg-white/10 border border-white/20">
                <img
                  src={`${API_BASE}/reports/${id}/bukti`}
                  alt="Bukti saat ini"
                  className="w-32 h-20 object-cover rounded-lg mb-2"
                />
                <label className="inline-flex items-center gap-2 text-xs text-rose-100 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={removeBukti}
                    onChange={(e) => setRemoveBukti(e.target.checked)}
                  />
                  Hapus foto bukti saat ini
                </label>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl font-semibold bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 hover:opacity-95 transition disabled:opacity-60 cursor-pointer"
          >
            {submitting ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Kirim Laporan'}
          </button>
        </form>
      </div>
    </div>
  );
}