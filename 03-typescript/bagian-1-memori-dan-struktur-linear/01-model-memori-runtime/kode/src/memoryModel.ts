export interface Point3D {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface PolymorphicPoint {
  x: number;
  y?: number;
  z?: number;
  tag?: string;
}

/**
 * Menjumlahkan komponen z dari array objek Point3D.
 * Setiap objek berpotensi berada di alamat heap yang tersebar (pointer chasing).
 */
export function sumZObjects(points: readonly Point3D[]): number {
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    sum += points[i]!.z;
  }
  return sum;
}

/**
 * Menjumlahkan komponen z dari Float64Array dengan tata letak interleaved [x0, y0, z0, x1, y1, z1, ...].
 * Seluruh data berada kontigu dalam satu ArrayBuffer tanpa pointer indirection.
 */
export function sumZFlatTypedArray(coords: Float64Array): number {
  if (coords.length % 3 !== 0) {
    throw new RangeError('Panjang Float64Array harus kelipatan 3 (x, y, z)');
  }
  let sum = 0;
  for (let i = 2; i < coords.length; i += 3) {
    sum += coords[i]!;
  }
  return sum;
}

/**
 * Mengonversi array Point3D menjadi Float64Array kontigu [x, y, z, ...].
 */
export function packPointsToTypedArray(points: readonly Point3D[]): Float64Array {
  const packed = new Float64Array(points.length * 3);
  for (let i = 0; i < points.length; i++) {
    const p = points[i]!;
    const base = i * 3;
    packed[base] = p.x;
    packed[base + 1] = p.y;
    packed[base + 2] = p.z;
  }
  return packed;
}

/**
 * Menghitung ukuran byte bersih payload untuk n titik 3D pada Float64Array (3 * 8 byte per titik).
 */
export function estimateFlatBytes(pointCount: number): number {
  if (pointCount < 0 || !Number.isInteger(pointCount)) {
    throw new RangeError('pointCount harus bilangan bulat non-negatif');
  }
  return pointCount * 3 * Float64Array.BYTES_PER_ELEMENT;
}

/**
 * Membentuk array objek dengan urutan properti identik (monomorphic shape di V8).
 */
export function createMonomorphicPoints(count: number): Point3D[] {
  const result: Point3D[] = new Array<Point3D>(count);
  for (let i = 0; i < count; i++) {
    result[i] = { x: i * 0.5, y: i * 1.5, z: i * 2.0 };
  }
  return result;
}

/**
 * Membentuk array objek dengan urutan atau himpunan properti berbeda (memicu transisi shape / megamorphic IC).
 */
export function createPolymorphicPoints(count: number): PolymorphicPoint[] {
  const result: PolymorphicPoint[] = new Array<PolymorphicPoint>(count);
  for (let i = 0; i < count; i++) {
    if (i % 3 === 0) {
      result[i] = { x: i, y: i + 1, z: i + 2 };
    } else if (i % 3 === 1) {
      result[i] = { z: i + 2, y: i + 1, x: i };
    } else {
      result[i] = { x: i, y: i + 1, z: i + 2, tag: 'extra' };
    }
  }
  return result;
}
