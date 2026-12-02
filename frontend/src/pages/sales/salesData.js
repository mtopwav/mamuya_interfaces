const TTL_MS = 20000;
const cache = new Map();

export function readSalesUser() {
  try {
    const raw = localStorage.getItem('user') || sessionStorage.getItem('user');
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function peekSalesData(key) {
  const entry = cache.get(key);
  if (!entry || entry.data === undefined) return undefined;
  return entry.data;
}

export function putSalesData(key, data) {
  cache.set(key, { data, at: Date.now() });
}

export function invalidateSalesData(...keys) {
  if (!keys.length) {
    cache.clear();
    return;
  }
  keys.forEach((key) => cache.delete(key));
}

export function loadSalesData(key, fetcher) {
  const now = Date.now();
  const entry = cache.get(key);
  if (entry?.data !== undefined && now - entry.at < TTL_MS) {
    return Promise.resolve(entry.data);
  }
  if (entry?.promise) return entry.promise;

  const promise = Promise.resolve()
    .then(fetcher)
    .then((data) => {
      cache.set(key, { data, at: Date.now() });
      return data;
    })
    .catch((error) => {
      const current = cache.get(key);
      if (current?.promise === promise) {
        if (current.data !== undefined) {
          cache.set(key, { data: current.data, at: current.at || 0 });
        } else {
          cache.delete(key);
        }
      }
      throw error;
    });

  cache.set(key, {
    data: entry?.data,
    at: entry?.at || 0,
    promise
  });
  return promise;
}
