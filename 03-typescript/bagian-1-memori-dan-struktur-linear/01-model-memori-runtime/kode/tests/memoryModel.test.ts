import { describe, expect, it } from 'vitest';
import {
  createMonomorphicPoints,
  createPolymorphicPoints,
  estimateFlatBytes,
  packPointsToTypedArray,
  sumZFlatTypedArray,
  sumZObjects,
} from '../src/memoryModel.js';

describe('MemoryModel V8 & TypedArray', () => {
  it('menghasilkan jumlah z yang identik antara object array dan Float64Array', () => {
    const points = createMonomorphicPoints(1000);
    const packed = packPointsToTypedArray(points);

    const objSum = sumZObjects(points);
    const flatSum = sumZFlatTypedArray(packed);

    expect(flatSum).toBe(objSum);
    expect(packed.byteLength).toBe(estimateFlatBytes(1000));
    expect(packed.byteLength).toBe(24_000);
  });

  it('menangani kasus kosong dan satu elemen dengan benar', () => {
    expect(sumZObjects([])).toBe(0);
    expect(sumZFlatTypedArray(new Float64Array(0))).toBe(0);
    expect(estimateFlatBytes(0)).toBe(0);

    const single = [{ x: 1.5, y: -2.5, z: 42.25 }];
    const packed = packPointsToTypedArray(single);
    expect(sumZObjects(single)).toBe(42.25);
    expect(sumZFlatTypedArray(packed)).toBe(42.25);
  });

  it('melempar RangeError jika panjang Float64Array bukan kelipatan 3', () => {
    expect(() => sumZFlatTypedArray(new Float64Array([1, 2]))).toThrow(RangeError);
    expect(() => estimateFlatBytes(-1)).toThrow(RangeError);
  });

  it('membentuk titik polimorfik dengan himpunan kunci yang bervariasi', () => {
    const poly = createPolymorphicPoints(6);
    expect(Object.keys(poly[0]!)).toEqual(['x', 'y', 'z']);
    expect(Object.keys(poly[1]!)).toEqual(['z', 'y', 'x']);
    expect(Object.keys(poly[2]!)).toEqual(['x', 'y', 'z', 'tag']);
  });
});
