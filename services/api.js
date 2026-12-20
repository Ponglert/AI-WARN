/**
 * services/api.js
 * ตัวกลางรับ-ส่งข้อมูลกับ backend PHP (aitripapp) แบบ JSON
 *
 *  - apiPost(endpoint, payload)          → ส่ง JSON  (Content-Type: application/json)
 *  - apiUpload(endpoint, payload, files) → multipart: ฟิลด์ "payload" (JSON) + ไฟล์รูป
 *  - fetchJson(url, options)             → GET/POST ไปยัง API ภายนอก (เช่น กรมอุตุฯ)
 *
 * ทุกฟังก์ชันมี timeout ที่ "ยกเลิก request จริง" ด้วย AbortController
 * (ของเดิมใช้ Promise.race ซึ่ง request ยังค้างอยู่เบื้องหลังจนหมดเวลาของระบบ)
 *
 * ผลลัพธ์ของ apiPost / apiUpload:
 *   { ok: boolean, code: 1|0|-1, message: string, data: any }
 *   - ok = true เมื่อ success_msg == 1
 *   - เครือข่ายล่ม / timeout / server ตอบไม่ใช่ JSON → throw ApiError
 */
import '../GBvalue';

export const DEFAULT_TIMEOUT = 12000; // 12 วินาที

export class ApiError extends Error {
  constructor(message, {status = 0, isTimeout = false, cause} = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.isTimeout = isTimeout;
    this.cause = cause;
  }
}

async function fetchWithAbort(url, options = {}, timeout = DEFAULT_TIMEOUT) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    return await fetch(url, {...options, signal: controller.signal});
  } catch (e) {
    if (e && e.name === 'AbortError') {
      throw new ApiError('Timeout', {isTimeout: true, cause: e});
    }
    throw new ApiError('Network request failed', {cause: e});
  } finally {
    clearTimeout(timer);
  }
}

async function parseJson(response) {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new ApiError('Invalid JSON response', {status: response.status, cause: e});
  }
}

function normalize(json) {
  const code = Number(json && json.success_msg);
  return {
    ok: code === 1,
    code: Number.isNaN(code) ? -1 : code,
    message: (json && json.message) || '',
    data: json ? json.data : undefined,
  };
}

/** POST JSON ไปยัง endpoint ของ aitripapp เช่น apiPost('gethealth.php', {Token_user}) */
export async function apiPost(endpoint, payload = {}, {timeout} = {}) {
  const res = await fetchWithAbort(
    Store.UrlAPI() + endpoint,
    {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    },
    timeout,
  );
  return normalize(await parseJson(res));
}

/**
 * อัปโหลดไฟล์พร้อมข้อมูล JSON
 * files = { img_user: {uri, type, name} | null }  (ไฟล์ที่เป็น null จะไม่ถูกส่ง)
 * ไม่กำหนด Content-Type เอง ให้ fetch ใส่ boundary ของ multipart ให้อัตโนมัติ
 */
export async function apiUpload(endpoint, payload = {}, files = {}, {timeout = 30000} = {}) {
  const form = new FormData();
  form.append('payload', JSON.stringify(payload));
  Object.keys(files).forEach(key => {
    if (files[key]) {
      form.append(key, files[key]);
    }
  });
  const res = await fetchWithAbort(
    Store.UrlAPI() + endpoint,
    {method: 'POST', headers: {Accept: 'application/json'}, body: form},
    timeout,
  );
  return normalize(await parseJson(res));
}

/** เรียก API ภายนอกที่ตอบ JSON (ไม่แปลงรูปแบบผลลัพธ์) */
export async function fetchJson(url, options = {}, timeout = DEFAULT_TIMEOUT) {
  const res = await fetchWithAbort(url, options, timeout);
  if (!res.ok) {
    throw new ApiError('HTTP ' + res.status, {status: res.status});
  }
  return parseJson(res);
}
