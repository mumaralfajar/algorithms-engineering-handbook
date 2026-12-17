import { describe, expect, it } from 'vitest';
import { ConsistentHashRing, MiniLsmWithBloom } from '../src/distributed.js';

describe('M35 Consistent Hashing & LSM-Tree', () => {
  it('ConsistentHashRing menyeimbangkan beban dan meminimalkan perpindahan kunci', () => {
    const ring = new ConsistentHashRing(128);
    ring.addNode('node-a');
    ring.addNode('node-b');
    ring.addNode('node-c');
    ring.addNode('node-d');

    const totalKeys = 10_000;
    const before: string[] = [];
    const counts = new Map<string, number>();
    for (let i = 0; i < totalKeys; i++) {
      const owner = ring.getNode(`key:${i}`);
      before.push(owner);
      counts.set(owner, (counts.get(owner) ?? 0) + 1);
    }
    for (const c of counts.values()) {
      expect(c).toBeGreaterThanOrEqual(1500);
      expect(c).toBeLessThanOrEqual(3500);
    }

    ring.addNode('node-e');
    let moved = 0;
    for (let i = 0; i < totalKeys; i++) {
      if (ring.getNode(`key:${i}`) !== before[i]) moved++;
    }
    expect(moved).toBeGreaterThanOrEqual(1000);
    expect(moved).toBeLessThanOrEqual(3200);
  });

  it('MiniLsmWithBloom menangani update, tombstone, dan Bloom skip pada negative lookup', () => {
    const lsm = new MiniLsmWithBloom(10);
    for (let i = 0; i < 45; i++) {
      lsm.put(`k:${String(i).padStart(3, '0')}`, `v1:${i}`);
    }
    lsm.put('k:005', 'v2:5');
    lsm.delete('k:010');
    lsm.flush();

    expect(lsm.runCount).toBeGreaterThanOrEqual(4);
    expect(lsm.get('k:005')).toBe('v2:5');
    expect(lsm.get('k:010')).toBeNull();

    for (let i = 0; i < 200; i++) {
      expect(lsm.get(`missing:${i}`)).toBeNull();
    }
    expect(lsm.bloomFilterSkips).toBeGreaterThan(lsm.sstScans * 5);
  });
});
