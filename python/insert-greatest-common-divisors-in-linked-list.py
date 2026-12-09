def insert_greatest_common_divisors(head: "ListNode") -> "ListNode":  #@1,2
    cur = head  #@3
    while cur.next is not None:  #@4
        nxt = cur.next  #@5
        g = gcd(cur.val, nxt.val)  #@6
        cur.next = ListNode(g, nxt)  #@7
        cur = nxt  #@8
    return head  #@10


def gcd(a: int, b: int) -> int:  #@13
    while b != 0:  #@14
        rem = a % b  #@15
        a = b  #@16
        b = rem  #@17
    return a  #@19

# ---- tests (not shown in the app) ----
import math
import random


class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next


def _build(values):
    head = None
    for v in reversed(values):
        head = ListNode(v, head)
    return head


def _to_list(head):
    out = []
    while head is not None:
        out.append(head.val)
        head = head.next
    return out


def _run(values):
    return _to_list(insert_greatest_common_divisors(_build(values)))


assert _run([18, 6, 10, 3]) == [18, 6, 6, 2, 10, 1, 3]
assert _run([12, 18, 27]) == [12, 6, 18, 9, 27]
assert _run([7]) == [7]
assert _run([55, 34, 34, 21]) == [55, 1, 34, 34, 34, 1, 21]
assert _run([4, 4]) == [4, 4, 4]
random.seed(1)
for _ in range(200):
    vals = [random.randint(1, 60) for _ in range(random.randint(1, 8))]
    want = [vals[0]]
    for prev, v in zip(vals, vals[1:]):
        want += [math.gcd(prev, v), v]
    assert _run(vals) == want
