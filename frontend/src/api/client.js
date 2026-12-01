const TOKEN_KEY = 'casamento.token';

/** Guarda o JWT do casal. O token expira no servidor (JWT_EXPIRES_IN). */
export const tokenStore = {
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      /* navegador sem storage: a sessão dura só esta aba */
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* ignora */
    }
  },
};

export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request(path, { method = 'GET', body, auth = false, raw = false } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth) {
    const token = tokenStore.get();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'Sem conexão com o servidor. Verifique sua internet.');
  }

  if (response.status === 401 && auth) {
    tokenStore.clear();
    window.dispatchEvent(new Event('auth:expired'));
  }

  if (!response.ok) {
    let data = {};
    try {
      data = await response.json();
    } catch {
      /* resposta sem JSON */
    }
    const firstDetail = data.details?.[0]?.message;
    throw new ApiError(response.status, firstDetail ?? data.error ?? 'Algo deu errado. Tente novamente.', data.details);
  }

  if (raw) return response;
  if (response.status === 204) return null;
  return response.json();
}

export const PublicApi = {
  getConfig: () => request('/config'),
  getGifts: () => request('/gifts'),
  createPixCharge: (data) => request('/pix/charges', { method: 'POST', body: data }),
  registerContribution: (data) => request('/contributions', { method: 'POST', body: data }),
  submitRsvp: (data) => request('/rsvps', { method: 'POST', body: data }),
  submitMessage: (data) => request('/messages', { method: 'POST', body: data }),
};

export const AuthApi = {
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  me: () => request('/auth/me', { auth: true }),
  changePassword: (data) => request('/auth/password', { method: 'PUT', body: data, auth: true }),
};

export const AdminApi = {
  dashboard: () => request('/admin/dashboard', { auth: true }),
  contributions: (status) => request(`/admin/contributions${status ? `?status=${status}` : ''}`, { auth: true }),
  updateContribution: (id, status) =>
    request(`/admin/contributions/${id}`, { method: 'PATCH', body: { status }, auth: true }),
  gifts: () => request('/admin/gifts', { auth: true }),
  createGift: (data) => request('/admin/gifts', { method: 'POST', body: data, auth: true }),
  updateGift: (id, data) => request(`/admin/gifts/${id}`, { method: 'PATCH', body: data, auth: true }),
  deleteGift: (id) => request(`/admin/gifts/${id}`, { method: 'DELETE', auth: true }),
  rsvps: () => request('/admin/rsvps', { auth: true }),
  exportRsvps: async () => (await request('/admin/rsvps/export', { auth: true, raw: true })).blob(),
  messages: () => request('/admin/messages', { auth: true }),
  markMessage: (id, read) => request(`/admin/messages/${id}`, { method: 'PATCH', body: { read }, auth: true }),
  deleteMessage: (id) => request(`/admin/messages/${id}`, { method: 'DELETE', auth: true }),
};
