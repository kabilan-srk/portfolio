// Real network measurement against this site: three timed HEAD pings (median) and one timed download.
const bust = (url) => `${url}${url.includes('?') ? '&' : '?'}t=${Math.random().toString(36).slice(2)}`;

export async function probeNetwork({ pingUrl, downloadUrl, fetchFn = fetch, now = () => performance.now() }) {
  try {
    const times = [];
    for (let i = 0; i < 3; i += 1) {
      const start = now();
      const res = await fetchFn(bust(pingUrl), { method: 'HEAD', cache: 'no-store' });
      if (!res.ok) throw new Error(`status ${res.status}`);
      times.push(now() - start);
    }
    times.sort((a, b) => a - b);

    const start = now();
    const res = await fetchFn(bust(downloadUrl), { cache: 'no-store' });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const bytes = (await res.arrayBuffer()).byteLength;
    const seconds = (now() - start) / 1000;

    return { reachable: true, latencyMs: Math.round(times[1]), mbps: seconds > 0 ? (bytes * 8) / seconds / 1e6 : null };
  } catch {
    return { reachable: false, latencyMs: null, mbps: null };
  }
}
