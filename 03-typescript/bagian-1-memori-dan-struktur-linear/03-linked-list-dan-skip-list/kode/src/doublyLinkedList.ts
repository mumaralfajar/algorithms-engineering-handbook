export class ListNode<T> {
  public value: T;
  public prev: ListNode<T> | null = null;
  public next: ListNode<T> | null = null;

  public constructor(value: T) {
    this.value = value;
  }
}

/**
 * DoublyLinkedList<T> dengan sentinel head dan tail
 * sehingga seluruh penyisipan dan penghapusan berjalan O(1) tanpa cabang null khusus.
 */
export class DoublyLinkedList<T> {
  private readonly head: ListNode<T>;
  private readonly tail: ListNode<T>;
  private count = 0;

  public constructor() {
    this.head = new ListNode<T>(undefined as T);
    this.tail = new ListNode<T>(undefined as T);
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  public get length(): number {
    return this.count;
  }

  public pushFirst(value: T): ListNode<T> {
    return this.insertAfter(this.head, value);
  }

  public pushLast(value: T): ListNode<T> {
    return this.insertAfter(this.tail.prev!, value);
  }

  public popFirst(): T {
    if (this.count === 0) {
      throw new RangeError('DoublyLinkedList kosong');
    }
    return this.removeNode(this.head.next!);
  }

  public popLast(): T {
    if (this.count === 0) {
      throw new RangeError('DoublyLinkedList kosong');
    }
    return this.removeNode(this.tail.prev!);
  }

  public removeNode(node: ListNode<T>): T {
    if (node === this.head || node === this.tail || !node.prev || !node.next) {
      throw new Error('Node bukan anggota valid DoublyLinkedList');
    }
    node.prev.next = node.next;
    node.next.prev = node.prev;
    node.prev = null;
    node.next = null;
    this.count -= 1;
    return node.value;
  }

  public toArray(): T[] {
    const out: T[] = [];
    let curr = this.head.next;
    while (curr !== null && curr !== this.tail) {
      out.push(curr.value);
      curr = curr.next;
    }
    return out;
  }

  public assertInvariants(): void {
    if (this.head.prev !== null || this.tail.next !== null) {
      throw new Error('Invariant gagal: sentinel terhubung ke luar');
    }
    let forward = 0;
    let curr = this.head.next;
    let prev = this.head;
    while (curr !== null && curr !== this.tail) {
      if (curr.prev !== prev) {
        throw new Error('Invariant gagal: pointer prev tidak konsisten');
      }
      prev = curr;
      curr = curr.next;
      forward += 1;
      if (forward > this.count + 1) {
        throw new Error('Invariant gagal: terdeteksi siklus pada list');
      }
    }
    if (curr !== this.tail || this.tail.prev !== prev || forward !== this.count) {
      throw new Error(`Invariant gagal: panjang=${forward}, count=${this.count}`);
    }
  }

  private insertAfter(anchor: ListNode<T>, value: T): ListNode<T> {
    const node = new ListNode<T>(value);
    const nextNode = anchor.next!;
    node.prev = anchor;
    node.next = nextNode;
    anchor.next = node;
    nextNode.prev = node;
    this.count += 1;
    return node;
  }
}
