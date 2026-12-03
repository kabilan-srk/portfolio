import { describe, it, expect } from 'vitest';
import { probeNetwork } from '../netProbe';

// Scripted clock: each call to now() returns the next timestamp in the list.
function clock(times) {
  let i = 0;
  return () => times[i++];
}

describe('probeNetwork', () => {
  it('reports the median latency of three pings and a download speed in Mbps', async () => {
    const calls = [];
    const fetchFn = async (url, opts) => {
      calls.push([url, opts?.method || 'GET']);
      return { ok: true, arrayBuffer: async () => new ArrayBuffer(1_000_000) };
    };
    // ping1 takes 10ms, ping2 30ms, ping3 20ms, the download 800ms
    const now = clock([0, 10, 100, 130, 200, 220, 300, 1100]);
    const r = await probeNetwork({ pingUrl: '/p', downloadUrl: '/d', fetchFn, now });
    expect(r.reachable).toBe(true);
    expect(r.latencyMs).toBe(20);
    expect(r.mbps).toBeCloseTo(10, 5); // 1 MB in 0.8 s = 10 Mbps
    expect(calls.filter(c => c[1] === 'HEAD')).toHaveLength(3);
    expect(calls.every(c => c[0].includes('?t='))).toBe(true); // cache-busted
  });

  it('reports unreachable when a request fails', async () => {
    const fetchFn = async () => { throw new TypeError('Failed to fetch'); };
    const r = await probeNetwork({ pingUrl: '/p', downloadUrl: '/d', fetchFn, now: () => 0 });
    expect(r).toEqual({ reachable: false, latencyMs: null, mbps: null });
  });

  it('reports unreachable on an error status', async () => {
    const fetchFn = async () => ({ ok: false, arrayBuffer: async () => new ArrayBuffer(0) });
    const r = await probeNetwork({ pingUrl: '/p', downloadUrl: '/d', fetchFn, now: () => 0 });
    expect(r.reachable).toBe(false);
  });
});
