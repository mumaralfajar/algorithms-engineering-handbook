/**
 * Counting Sort stabil untuk kunci integer dalam [0, maxKey].
 * Kompleksitas: Theta(n + maxKey).
 */
export function countingSortStable<T>(
  items: readonly T[],
  keyFn: (item: T) => number,
  maxKey: number
): T[] {
  if (!Number.isInteger(maxKey) || maxKey < 0) {
    throw new RangeError('maxKey harus bilangan bulat non-negatif');
  }
  const counts = new Uint32Array(maxKey + 1);
  for (let i = 0; i < items.length; i++) {
    const k = keyFn(items[i]!);
    if (!Number.isInteger(k) || k < 0 || k > maxKey) {
      throw new RangeError(`Kunci ${k} di luar rentang [0, ${maxKey}]`);
    }
    counts[k] = counts[k]! + 1;
  }

  for (let k = 1; k <= maxKey; k++) {
    counts[k] = counts[k]! + counts[k - 1]!;
  }

  const out = new Array<T>(items.length);
  // Iterasi mundur agar sifat stabil (urutan relatif kunci sama) terjaga
  for (let i = items.length - 1; i >= 0; i--) {
    const item = items[i]!;
    const k = keyFn(item);
    const pos = counts[k]! - 1;
    counts[k] = pos;
    out[pos] = item;
  }
  return out;
}

/**
 * LSD Radix Sort basis 256 (4 pass byte) pada Uint32Array.
 * Kompleksitas: Theta(4 * (n + 256)) = Theta(n).
 */
export function radixSortUint32(input: Uint32Array): Uint32Array {
  const n = input.length;
  let src = new Uint32Array(n);
  src.set(input);
  if (n <= 1) {
    return src;
  }
  let dst = new Uint32Array(n);
  const counts = new Uint32Array(256);

  for (let shift = 0; shift < 32; shift += 8) {
    counts.fill(0);
    for (let i = 0; i < n; i++) {
      const bucket = (src[i]! >>> shift) & 0xff;
      counts[bucket] = counts[bucket]! + 1;
    }
    let acc = 0;
    for (let b = 0; b < 256; b++) {
      const c = counts[b]!;
      counts[b] = acc;
      acc += c;
    }
    for (let i = 0; i < n; i++) {
      const val = src[i]!;
      const bucket = (val >>> shift) & 0xff;
      const pos = counts[bucket]!;
      counts[bucket] = pos + 1;
      dst[pos] = val;
    }
    const tmp = src;
    src = dst;
    dst = tmp;
  }
  return src;
}

/**
 * LSD Radix Sort untuk Int32Array bertanda (termasuk nilai negatif dan INT32_MIN)
 * dengan membalik sign bit (val ^ 0x80000000) agar urutan unsigned sesuai urutan signed.
 */
export function radixSortInt32(input: Int32Array): Int32Array {
  const n = input.length;
  const unsigned = new Uint32Array(n);
  for (let i = 0; i < n; i++) {
    unsigned[i] = (input[i]! ^ 0x8000_0000) >>> 0;
  }
  const sortedUnsigned = radixSortUint32(unsigned);
  const out = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    out[i] = (sortedUnsigned[i]! ^ 0x8000_0000) | 0;
  }
  return out;
}
