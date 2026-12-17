import { describe, expect, it } from 'vitest';
import { RadixTree } from '../src/radixTree.js';
import { StandardTrie } from '../src/standardTrie.js';

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('StandardTrie & RadixTree', () => {
  it('edge splitting, merging, dan startsWith cocok dengan StandardTrie', () => {
    const radix = new RadixTree<number>();
    const trie = new StandardTrie<number>();
    const words = ['', 'romane', 'romanus', 'romulus', 'rubens', 'ruber', 'rubicon', 'rubicundus'];

    for (let i = 0; i < words.length; i++) {
      radix.put(words[i]!, i + 1);
      trie.put(words[i]!, i + 1);
    }
    radix.assertInvariants();
    expect(radix.startsWith('rub')).toEqual(trie.startsWith('rub'));
    expect(radix.startsWith('rom')).toEqual(trie.startsWith('rom'));

    expect(radix.remove('romulus')).toBe(true);
    expect(radix.remove('romane')).toBe(true);
    radix.assertInvariants();
    expect(radix.startsWith('rom')).toEqual([{ key: 'romanus', value: 3 }]);
  });

  it('lolos fuzz oracle 2.000 operasi terhadap Map', () => {
    const rng = createRng(202618);
    const sut = new RadixTree<number>();
    const oracle = new Map<string, number>();
    const tokens = ['a', 'b', 'c', 'ab', 'ba', 'ca'];

    for (let step = 0; step < 2000; step++) {
      const len = Math.floor(rng() * 5);
      let key = '';
      for (let i = 0; i < len; i++) key += tokens[Math.floor(rng() * tokens.length)]!;

      const op = rng();
      if (op < 0.55) {
        const val = Math.floor(rng() * 10_000);
        sut.put(key, val);
        oracle.set(key, val);
      } else if (op < 0.8) {
        expect(sut.remove(key)).toBe(oracle.delete(key));
      } else {
        expect(sut.get(key)).toBe(oracle.get(key));
      }
      if (step % 200 === 0) {
        sut.assertInvariants();
        expect(sut.length).toBe(oracle.size);
      }
    }
    sut.assertInvariants();
  });
});
