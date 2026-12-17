export interface SinglyNode<T> {
  readonly value: T;
  next: SinglyNode<T> | null;
}

/**
 * Floyd Cycle Detection (Tortoise and Hare).
 * Mengembalikan node awal siklus jika terdapat siklus, atau null jika list berakhir.
 */
export function findCycleStart<T>(head: SinglyNode<T> | null): SinglyNode<T> | null {
  let slow: SinglyNode<T> | null = head;
  let fast: SinglyNode<T> | null = head;

  while (fast !== null && fast.next !== null) {
    slow = slow!.next;
    fast = fast.next.next;
    if (slow === fast) {
      let entry = head;
      while (entry !== slow) {
        entry = entry!.next;
        slow = slow!.next;
      }
      return entry;
    }
  }
  return null;
}
