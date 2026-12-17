import { CircularDeque } from './circularDeque.js';

/**
 * Mengembalikan elemen lebih besar berikutnya di sebelah kanan untuk setiap indeks,
 * atau -1 jika tidak ada. Kompleksitas: Theta(n).
 */
export function nextGreaterElements(nums: readonly number[]): number[] {
  const result = new Array<number>(nums.length).fill(-1);
  const stack: number[] = [];

  for (let i = 0; i < nums.length; i++) {
    const current = nums[i]!;
    while (stack.length > 0 && nums[stack[stack.length - 1]!]! < current) {
      const idx = stack.pop()!;
      result[idx] = current;
    }
    stack.push(i);
  }
  return result;
}

/**
 * Mengembalikan nilai maksimum untuk setiap jendela berukuran k dengan Monotonic Deque.
 * Kompleksitas: Theta(n).
 */
export function slidingWindowMaximum(nums: readonly number[], k: number): number[] {
  if (!Number.isInteger(k) || k < 1 || k > nums.length) {
    if (nums.length === 0 && k === 0) {
      return [];
    }
    throw new RangeError(`Ukuran window k=${k} tidak valid untuk panjang=${nums.length}`);
  }

  const deque = new CircularDeque<number>(k);
  const out = new Array<number>(nums.length - k + 1);

  for (let i = 0; i < nums.length; i++) {
    const windowStart = i - k + 1;
    while (deque.length > 0 && deque.peekFront() < windowStart) {
      deque.popFront();
    }
    const val = nums[i]!;
    while (deque.length > 0 && nums[deque.peekBack()]! <= val) {
      deque.popBack();
    }
    deque.pushBack(i);
    if (windowStart >= 0) {
      out[windowStart] = nums[deque.peekFront()]!;
    }
  }
  return out;
}

/**
 * Menghitung luas persegi panjang terbesar pada histogram dalam Theta(n)
 * memakai Monotonic Increasing Stack.
 */
export function largestRectangleInHistogram(heights: readonly number[]): number {
  const stack: number[] = [];
  let maxArea = 0;

  for (let i = 0; i <= heights.length; i++) {
    const h = i === heights.length ? 0 : heights[i]!;
    while (stack.length > 0 && heights[stack[stack.length - 1]!]! > h) {
      const height = heights[stack.pop()!]!;
      const leftBound = stack.length === 0 ? -1 : stack[stack.length - 1]!;
      const width = i - leftBound - 1;
      const area = height * width;
      if (area > maxArea) {
        maxArea = area;
      }
    }
    stack.push(i);
  }
  return maxArea;
}
