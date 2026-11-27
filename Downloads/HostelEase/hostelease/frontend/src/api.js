// Fetch API wrapper: attaches the access token and silently refreshes it on 401
const BASE = '/api';

export const tokenStore = {
  get access() { return localStorage.getItem('ha_access'); },
  get refresh() { return localStorage.getItem('ha_refresh'); },
  set(access, refresh) {
    localStorage.setItem('ha_access', access);
    localStorage.setItem('ha_refresh', refresh);
  },
  clear() {
    localStorage.removeItem('ha_access');
    localStorage.removeItem('ha_refresh');
  },
};

let refreshing = null; // shared promise so parallel 401s trigger only one refresh

function refreshTokens() {
  if (!refreshing) {
    refreshing = (async () => {
      const res = await fetch(`${BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: tokenStore.refresh }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Session expired');
      tokenStore.set(data.accessToken, data.refreshToken);
    })().finally(() => { refreshing = null; });
  }
  return refreshing;
}

async function request(path, method = 'GET', body, auth = true, retry = true) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth && tokenStore.access) headers.Authorization = `Bearer ${tokenStore.access}`;

  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && auth && retry && tokenStore.refresh) {
    try {
      await refreshTokens();
    } catch (e) {
      tokenStore.clear();
      window.dispatchEvent(new Event('ha-logout'));
      throw new Error('Session expired. Please login again.');
    }
    return request(path, method, body, auth, false);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

export const api = {
  get: (p) => request(p, 'GET'),
  post: (p, b, auth = true) => request(p, 'POST', b, auth),
  patch: (p, b) => request(p, 'PATCH', b),
  del: (p) => request(p, 'DELETE'),
};
