// 超时覆盖响应体。带有独立取消信号的请求不共享 Promise，以免误取消其他调用者。
export const FETCH_TIMEOUT = 8000;
const fetchInFlight = new Map();

async function requestJson(url, options, timeout) {
  const controller = new AbortController();
  const signal = options.signal ? AbortSignal.any([options.signal, controller.signal]) : controller.signal;
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, { ...options, signal });
    if (response.ok === false) {
      throw Object.assign(new Error(`HTTP ${response.status}`), { status: response.status });
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchJsonWithTimeout(url, options = {}, timeout = FETCH_TIMEOUT) {
  if (Object.keys(options).length) return requestJson(url, options, timeout);
  const key = `${timeout}|${url}`;
  if (fetchInFlight.has(key)) return fetchInFlight.get(key);
  const task = requestJson(url, options, timeout);
  fetchInFlight.set(key, task);
  try {
    return await task;
  } finally {
    fetchInFlight.delete(key);
  }
}
