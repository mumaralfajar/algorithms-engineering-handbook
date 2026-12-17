package com.handbook.dsa.m03;

public final class FloydCycleDetector {
    public static final class SinglyNode {
        public final int value;
        public SinglyNode next;

        public SinglyNode(int value) { this.value = value; }
    }

    private FloydCycleDetector() {}

    public static SinglyNode findCycleStart(SinglyNode head) {
        SinglyNode slow = head;
        SinglyNode fast = head;
        while (fast != null && fast.next != null) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow == fast) {
                SinglyNode entry = head;
                while (entry != slow) {
                    entry = entry.next;
                    slow = slow.next;
                }
                return entry;
            }
        }
        return null;
    }
}
