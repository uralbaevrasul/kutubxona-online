// * ✅ [TALAB 6] React backend bilan faqat shu fayl orqali (fetch) gaplashadi — SQLite'ga to'g'ridan-to'g'ri ulanish YO'Q
const TOKEN_KEY = "kutubxona_token";

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export async function api(path, { method = "GET", body, params } = {}) {
  let url = `/api${path}`;
  if (params) {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "" && v !== false) q.set(k, v);
    });
    const s = q.toString();
    if (s) url += `?${s}`;
  }

  const headers = { "Content-Type": "application/json" };
  const token = tokenStore.get();
  // * ✅ [TALAB 9] Har bir so'rovga JWT token qo'shiladi
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new Error("Serverga ulanib bo'lmadi. Backend (npm run dev) ishlayotganini tekshiring.");
  }

  let data = null;
  try { data = await res.json(); } catch { /* bo'sh javob */ }

  if (!res.ok) {
    // * ✅ [TALAB 7] Xatolarni aniqlash: token eskirsa — avtomatik chiqish
    if (res.status === 401 && token) window.dispatchEvent(new Event("auth:expired"));
    const err = new Error(data?.error || `Xatolik (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}
