import { getToken } from './auth';
import { apiUrl } from './config';
import { readImageFile } from './avatar';

export { apiUrl } from './config';

export async function authFetch(input, init = {}) {
  const token = getToken();
  const headers = new Headers(init.headers || {});
  headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const res = await fetch(apiUrl(input), { ...init, headers });
  if (!res.ok) {
    let msg = 'Request failed';
    try {
      const j = await res.json();
      msg = j.error || msg;
    } catch {
      /* ignore */
    }
    throw new Error(msg);
  }
  return res.json();
}

async function uploadAvatarImage(path, file) {
  const image = await readImageFile(file);
  return authFetch(path, { method: 'POST', body: JSON.stringify({ image }) });
}

async function getPaginated(path, params) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== '' && value !== null && value !== undefined) {
      query.set(key, String(value));
    }
  }

  const result = await authFetch(`${path}?${query}`);
  if (Array.isArray(result)) {
    const search = String(params.search || '').trim().toLowerCase();
    const filters = ['class_grade', 'section', 'status', 'department'];
    const filtered = result.filter((row) => {
      if (search) {
        const searchableValues = [row.full_name, row.name, row.email, row.admission_no];
        if (!searchableValues.some(value => String(value || '').toLowerCase().includes(search))) {
          return false;
        }
      }

      return filters.every((key) => (
        !params[key] || String(row[key] ?? '') === String(params[key])
      ));
    });
    const start = (params.page - 1) * params.limit;
    return {
      data: filtered.slice(start, start + params.limit),
      total: filtered.length,
    };
  }

  const total = result?.total ?? result?.pagination?.total ?? result?.meta?.total;
  const normalizedTotal = total === undefined ? result?.data?.length : Number(total);
  if (!Array.isArray(result?.data) || !Number.isInteger(normalizedTotal) || normalizedTotal < 0) {
    throw new Error('Invalid paginated response from server');
  }
  return { ...result, total: normalizedTotal };
}

export const api = {
  get: (path) => authFetch(path),
  getPaginated,
  post: (path, body) => authFetch(path, { method: 'POST', body: JSON.stringify(body) }),
  patch: (path, body) => authFetch(path, { method: 'PATCH', body: JSON.stringify(body) }),
  put: (path, body) => authFetch(path, { method: 'PUT', body: JSON.stringify(body) }),
  del: (path, body = {}) => authFetch(path, { method: 'DELETE', body: JSON.stringify(body) }),
  uploadMyAvatar: (file) => uploadAvatarImage('/api/me/avatar', file),
  uploadProfileAvatar: (profileId, file) => uploadAvatarImage(`/api/profiles/${profileId}/avatar`, file),
  uploadProfileAvatarImage: (profileId, image) =>
    authFetch(`/api/profiles/${profileId}/avatar`, { method: 'POST', body: JSON.stringify({ image }) }),
};
