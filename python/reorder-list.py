def reorder_list(head: "ListNode") -> None:  #@1
    slow, fast = head, head.next  #@2
    while fast is not None and fast.next is not None:  #@3
        slow = slow.next  #@4
        fast = fast.next.next  #@5
    second = slow.next  #@7
    slow.next = None  #@8
    prev = None  #@9
    while second is not None:  #@10
        nxt = second.next  #@11
        second.next = prev  #@12
        prev = second  #@13
        second = nxt  #@14
    first = head  #@16
    second = prev  #@17
    while second is not None:  #@18
        next1, next2 = first.next, second.next  #@19
        first.next = second  #@20
        second.next = next1  #@21
        first = next1  #@22
        second = next2  #@23

# ---- tests (not shown in the app) ----
class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next


def build(values):
    dummy = ListNode()
    tail = dummy
    for v in values:
        tail.next = ListNode(v)
        tail = tail.next
    return dummy.next


def to_list(node):
    out = []
    while node is not None:
        out.append(node.val)
        node = node.next
    return out


def build_cycle(values, pos):
    nodes = [ListNode(v) for v in values]
    for a, b in zip(nodes, nodes[1:]):
        a.next = b
    if pos >= 0:
        nodes[-1].next = nodes[pos]
    return nodes


def run(values):
    head = build(values)
    assert reorder_list(head) is None
    return to_list(head)


assert run([1, 2, 3, 4, 5]) == [1, 5, 2, 4, 3]
assert run([1, 2, 3, 4]) == [1, 4, 2, 3]
assert run([10, 20, 30, 40, 50, 60, 70, 80]) == [10, 80, 20, 70, 30, 60, 40, 50]
assert run([7]) == [7]
assert run([1, 2]) == [1, 2]
for n in range(1, 12):
    values = list(range(n))
    want, lo, hi = [], 0, n - 1
    while lo <= hi:
        want.append(values[lo])
        if lo != hi:
            want.append(values[hi])
        lo, hi = lo + 1, hi - 1
    assert run(values) == want
