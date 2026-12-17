import { describe, expect, it } from 'vitest';
import { ChainingHashTable } from '../src/chainingHashTable.js';
import { RobinHoodHashTable } from '../src/robinHoodHashTable.js';
import { UniversalHasher } from '../src/universalHasher.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('HashTable: Chaining, Robin Hood & Universal Hashing', () => {
  it('UniversalHasher bebas overflow presisi 53-bit pada kunci besar', () => {
    const hasher = new UniversalHasher(2_147_483_646, 2_147_483_645);
    const h = hasher.hash(0x7fff_ffff, 1024);
    expect(h).toBeGreaterThanOrEqual(0);
    expect(h).toBeLessThan(1024);
  });

  it('ChainingHashTable & RobinHoodHashTable lolos fuzz oracle 4.000 operasi vs Map', () => {
    const rng = createRng(202605);
    const chain = new ChainingHashTable<number>();
    const robin = new RobinHoodHashTable<number>();
    const oracle = new Map<number, number>();

    for (let step = 0; step < 4000; step++) {
      const key = Math.floor(rng() * 800);
      const op = rng();
      if (op < 0.55) {
        const val = Math.floor(rng() * 100_000);
        chain.set(key, val);
        robin.set(key, val);
        oracle.set(key, val);
      } else if (op < 0.8) {
        const expected = oracle.delete(key);
        expect(chain.delete(key)).toBe(expected);
        expect(robin.delete(key)).toBe(expected);
      } else {
        const expected = oracle.get(key);
        expect(chain.get(key)).toBe(expected);
        expect(robin.get(key)).toBe(expected);
      }

      if (step % 400 === 0) {
        chain.assertInvariants();
        robin.assertInvariants();
        expect(chain.length).toBe(oracle.size);
        expect(robin.length).toBe(oracle.size);
      }
    }

    chain.assertInvariants();
    robin.assertInvariants();
    for (const [k, v] of oracle) {
      expect(chain.get(k)).toBe(v);
      expect(robin.get(k)).toBe(v);
    }
  });

  it('RobinHoodHashTable menjaga maxProbeDistance() < 32 pada n = 6.000', () => {
    const robin = new RobinHoodHashTable<number>();
    for (let i = 0; i < 6000; i++) {
      robin.set(i * 17 + 3, i);
    }
    robin.assertInvariants();
    expect(robin.length).toBe(6000);
    expect(robin.maxProbeDistance()).toBeLessThan(32);
  });
});
