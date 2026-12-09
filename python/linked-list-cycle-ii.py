def detect_cycle(head: "ListNode | None") -> "ListNode | None":  #@1
    slow = head  #@2
    fast = head  #@3
    while fast is not None and fast.next is not None:  #@4
        slow = slow.next  #@5
        fast = fast.next.next  #@6
        if slow is fast:  #@7
            p = head  #@8
            while p is not slow:  #@9
                p = p.next  #@10
                slow = slow.next  #@11
            return p  #@13
    return None  #@16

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


def check(values, pos):
    nodes = build_cycle(values, pos)
    assert detect_cycle(nodes[0]) is (nodes[pos] if pos >= 0 else None)


check([3, 2, 0, -4], 1)
check([1, 2, 3, 4, 5, 6, 7, 8], 5)
check([1, 2, 3], 0)
check([1, 2, 3, 4, 5], -1)
assert detect_cycle(None) is None
for n in range(1, 9):
    for pos in range(-1, n):
        check(list(range(n)), pos)
