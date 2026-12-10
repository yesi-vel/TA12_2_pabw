const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/$/, '');

export function getToken() {
  return localStorage.getItem('citaclean_token') || '';
}

export function setToken(token) {
  if (token) {
    localStorage.setItem('citaclean_token', token);
  } else {
    localStorage.removeItem('citaclean_token');
  }
}

export async function apiRequest(endpoint, options = {}) {
  const { method = 'GET', body = null, token = getToken(), headers = {} } = options;

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;

  const finalHeaders = {
    Accept: 'application/json',
    ...headers,
  };

  if (!isFormData && body !== null && body !== undefined && !finalHeaders['Content-Type']) {
    finalHeaders['Content-Type'] = 'application/json';
  }

  if (token) {
    finalHeaders.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`, {
      method,
      headers: finalHeaders,
      body: isFormData ? body : body !== null && body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    const networkError = new Error('Gagal terhubung ke server backend. Pastikan server Laravel sedang berjalan.');
    networkError.status = 0;
    networkError.isNetworkError = true;
    throw networkError;
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  } else {
    const text = await response.text();
    data = text ? { message: text } : null;
  }

  if (!response.ok) {
    const error = new Error(
      data?.message ||
        (response.status === 401
          ? 'Sesi tidak valid atau belum login.'
          : response.status === 403
          ? 'Anda tidak memiliki izin untuk melakukan aksi ini.'
          : response.status === 404
          ? 'Data tidak ditemukan.'
          : response.status === 409
          ? 'Terjadi konflik data.'
          : response.status === 422
          ? 'Validasi data gagal. Periksa kembali isian Anda.'
          : `Permintaan gagal (HTTP ${response.status}).`)
    );
    error.status = response.status;
    error.errors = data?.errors || null;
    error.data = data;
    throw error;
  }

  return data;
}